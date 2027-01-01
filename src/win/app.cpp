#include "locale/text.hpp"
#include "desktop.hpp"
#include <commctrl.h>
#include <wtsapi32.h>
#include <gdiplus.h>
#include <roapi.h>
#include <windowsx.h>
#include <algorithm>
#include <ctime>
#include <memory>

namespace aria {
namespace {
constexpr UINT_PTR geometryTimer = 100, fallbackTimer = 101;
HWND observer = nullptr, watched = nullptr;
HWINEVENTHOOK foregroundHook = nullptr, geometryHook = nullptr;
void CALLBACK observe(HWINEVENTHOOK, DWORD event, HWND changed, LONG object, LONG, DWORD, DWORD) {
    if (!observer)
        return;
    if (event == EVENT_SYSTEM_FOREGROUND)
        PostMessageW(observer, foregroundMessage, 0, 0);
    if (event == EVENT_OBJECT_LOCATIONCHANGE && changed == watched && object == OBJID_WINDOW)
        SetTimer(observer, geometryTimer, 120, nullptr);
}
void watchBounds() {
    auto current = GetForegroundWindow();
    if (watched == current)
        return;
    if (geometryHook)
        UnhookWinEvent(geometryHook);
    geometryHook = nullptr;
    watched = current;
    if (!current)
        return;
    DWORD pid = 0;
    auto thread = GetWindowThreadProcessId(current, &pid);
    if (pid && thread && pid != GetCurrentProcessId()) {
        auto hook = [&](DWORD targetThread) {
            return SetWinEventHook(EVENT_OBJECT_LOCATIONCHANGE, EVENT_OBJECT_LOCATIONCHANGE, nullptr,
                                   observe, pid, targetThread, WINEVENT_OUTOFCONTEXT);
        };
        geometryHook = hook(thread);
        // Some hosts reject a foreign thread filter. Keep the fallback scoped to
        // the foreground process. The callback still filters by HWND and object.
        if (!geometryHook)
            geometryHook = hook(0);
    }
}
struct Runtime {
    ULONG_PTR gdiplus = 0;
    HRESULT apartment = RoInitialize(RO_INIT_SINGLETHREADED);
    Runtime() {
        INITCOMMONCONTROLSEX controls{sizeof(INITCOMMONCONTROLSEX), ICC_STANDARD_CLASSES};
        InitCommonControlsEx(&controls);
        Gdiplus::GdiplusStartupInput input;
        require(Gdiplus::GdiplusStartup(&gdiplus, &input, nullptr) == Gdiplus::Ok,
                "Windows graphics initialization failed", Error::unavailable);
    }
    ~Runtime() {
        if (gdiplus)
            Gdiplus::GdiplusShutdown(gdiplus);
        if (SUCCEEDED(apartment))
            RoUninitialize();
    }
};
fs::path projectRoot() {
    std::wstring file(32768, 0);
    auto n = GetModuleFileNameW(nullptr, file.data(), DWORD(file.size()));
    require(n && n < file.size(), "Cannot find Aria's resources", Error::unavailable);
    file.resize(n);
    return fs::path(file).parent_path();
}
struct Instance {
    HANDLE lock = nullptr;
    ~Instance() {
        if (lock)
            CloseHandle(lock);
    }
};
int launch() {
    int count = 0;
    wchar_t** args = CommandLineToArgvW(GetCommandLineW(), &count);
    require(args != nullptr, "Unable to read startup arguments");
    std::vector<std::wstring> options(args + 1, args + count);
    LocalFree(args);
    require(options.empty() || (options.size() == 2 && options[0] == L"--data-dir" && !options[1].empty()),
            "Usage: Aria.exe [--data-dir PATH]");
    auto root = options.empty() ? home() : fs::absolute(fs::path(options[1])).lexically_normal();
    Store ensureFolder(root);
    auto canonical = fs::weakly_canonical(root).wstring();
    CharLowerBuffW(canonical.data(), DWORD(canonical.size()));
    auto windowClass = L"Aria.Widget." + std::to_wstring(std::hash<std::wstring>{}(canonical));
    Instance instance;
    instance.lock = CreateMutexW(nullptr, FALSE, (L"Local\\" + windowClass).c_str());
    bool existing = GetLastError() == ERROR_ALREADY_EXISTS;
    require(instance.lock != nullptr, "Cannot start the window", Error::unavailable);
    if (existing) {
        HWND previous = FindWindowW(windowClass.c_str(), nullptr);
        if (previous)
            PostMessageW(previous, revealMessage, 0, 0);
        return 0;
    }
    Runtime runtime;
    auto assets = projectRoot();
    for (auto name : {"academy", "magic", "clay", "silver", "friend1", "friend2", "friend3", "friend4"})
        require(fs::is_regular_file(assets / "assets" / (std::string(name) + ".png")),
                "Missing artwork. Extract the complete Aria folder before launching.", Error::unavailable);
    Desktop desktop(root, assets);
    return desktop.run(windowClass);
}
} // namespace

int Desktop::run(const std::wstring& className) {
    HINSTANCE instance = GetModuleHandleW(nullptr);
    icon = LoadIconW(instance, MAKEINTRESOURCEW(ARIA_ICON));
    taskbarCreated = RegisterWindowMessageW(L"TaskbarCreated");
    WNDCLASSEXW cls{};
    cls.cbSize = sizeof cls;
    cls.lpfnWndProc = callback;
    cls.hCursor = LoadCursorW(nullptr, IDC_ARROW);
    cls.hInstance = instance;
    cls.hIcon = icon;
    cls.hIconSm = icon;
    cls.lpszClassName = className.c_str();
    require(RegisterClassExW(&cls) != 0, "Cannot register the Aria window", Error::unavailable);
    window = CreateWindowExW(WS_EX_TOOLWINDOW, className.c_str(), L"Aria", WS_POPUP | WS_CLIPCHILDREN, 0, 0,
                             ui::width, ui::height, nullptr, nullptr, instance, this);
    require(window != nullptr, "Cannot open Aria", Error::unavailable);
    HANDLE watch = FindFirstChangeNotificationW(
        store.folder().c_str(), FALSE, FILE_NOTIFY_CHANGE_FILE_NAME | FILE_NOTIFY_CHANGE_LAST_WRITE);
    if (watch == INVALID_HANDLE_VALUE)
        SetTimer(window, fallbackTimer, 15000, nullptr);
    apply(store.read());
    restorePlacement();
    initialized = true;
    WTSRegisterSessionNotification(window, NOTIFY_FOR_THIS_SESSION);
    observer = window;
    foregroundHook = SetWinEventHook(EVENT_SYSTEM_FOREGROUND, EVENT_SYSTEM_FOREGROUND, nullptr, observe, 0,
                                     0, WINEVENT_OUTOFCONTEXT);
    watchBounds();
    tray(true);
    setGuarded(blocked());
    if (!guarded) {
        arrangeBar();
        SetWindowPos(window, prefs.mode == 1 ? HWND_TOPMOST : HWND_TOP, 0, 0, 0, 0,
                     SWP_NOMOVE | SWP_NOSIZE | SWP_NOACTIVATE | SWP_SHOWWINDOW);
        UpdateWindow(window);
    }
    if (!hint.empty())
        SetTimer(window, hintTimer, 7000, nullptr);
    PostMessageW(window, foregroundMessage, 0, 0);
    MSG msg{};
    bool running = true;
    while (running) {
        DWORD handles = watch != INVALID_HANDLE_VALUE ? 1 : 0;
        auto status = MsgWaitForMultipleObjectsEx(handles, handles ? &watch : nullptr, INFINITE,
                                                  QS_ALLINPUT, MWMO_INPUTAVAILABLE);
        if (status == WAIT_FAILED)
            break;
        if (handles && status == WAIT_OBJECT_0) {
            if (!FindNextChangeNotification(watch)) {
                FindCloseChangeNotification(watch);
                watch = INVALID_HANDLE_VALUE;
                SetTimer(window, fallbackTimer, 15000, nullptr);
            }
            SetTimer(window, reloadTimer, 65, nullptr);
        }
        while (PeekMessageW(&msg, nullptr, 0, 0, PM_REMOVE)) {
            if (msg.message == WM_QUIT) {
                running = false;
                break;
            }
            TranslateMessage(&msg);
            DispatchMessageW(&msg);
        }
    }
    observer = nullptr;
    if (foregroundHook)
        UnhookWinEvent(foregroundHook);
    if (geometryHook)
        UnhookWinEvent(geometryHook);
    if (watch != INVALID_HANDLE_VALUE)
        FindCloseChangeNotification(watch);
    if (IsWindow(window))
        DestroyWindow(window);
    UnregisterClassW(className.c_str(), instance);
    return int(msg.wParam);
}
LRESULT CALLBACK Desktop::callback(HWND hwnd, UINT msg, WPARAM wp, LPARAM lp) {
    auto* app = reinterpret_cast<Desktop*>(GetWindowLongPtrW(hwnd, GWLP_USERDATA));
    if (msg == WM_NCCREATE) {
        app = static_cast<Desktop*>(reinterpret_cast<CREATESTRUCTW*>(lp)->lpCreateParams);
        app->window = hwnd;
        SetWindowLongPtrW(hwnd, GWLP_USERDATA, reinterpret_cast<LONG_PTR>(app));
    }
    if (!app)
        return DefWindowProcW(hwnd, msg, wp, lp);
    try {
        return app->messageProc(msg, wp, lp);
    } catch (const std::exception& e) {
        // An external I/O failure must never steal focus over another app.
        if (msg == WM_TIMER || msg == foregroundMessage || msg == weatherMessage || msg == WM_TIMECHANGE ||
            msg == WM_POWERBROADCAST) {
            app->message("Local update failed. Retrying shortly.");
            SetTimer(hwnd, clockTimer, 15000, nullptr);
        } else {
            Interaction guard(*app);
            userError(hwnd, e.what());
            SetTimer(hwnd, reloadTimer, 65, nullptr);
        }
        return 0;
    }
}
LRESULT Desktop::messageProc(UINT msg, WPARAM wp, LPARAM lp) {
    if (!initialized)
        return DefWindowProcW(window, msg, wp, lp);
    if (msg == taskbarCreated && taskbarCreated) {
        tray(true);
        registered = false;
        shellUntil = 0;
        SetTimer(window, dockTimer, 200, nullptr);
        return 0;
    }
    switch (msg) {
    case barMessage:
        if (!registered)
            return 0;
        if (wp == ABN_POSCHANGED && !positioning)
            SetTimer(window, dockTimer, 150, nullptr);
        if (wp == ABN_FULLSCREENAPP) {
            shellUntil = lp ? GetTickCount64() + 1200 : 0;
            PostMessageW(window, foregroundMessage, 0, 0);
        }
        return 0;
    case WM_WINDOWPOSCHANGED:
    case WM_ACTIVATE: {
        if (msg == WM_WINDOWPOSCHANGED) {
            auto flags = reinterpret_cast<WINDOWPOS*>(lp)->flags;
            if ((flags & (SWP_NOSIZE | SWP_NOMOVE)) == (SWP_NOSIZE | SWP_NOMOVE))
                break;
        }
        if (registered && !positioning) {
            APPBARDATA b{};
            b.cbSize = sizeof b;
            b.hWnd = window;
            b.lParam = LOWORD(wp) != WA_INACTIVE;
            SHAppBarMessage(msg == WM_ACTIVATE ? ABM_ACTIVATE : ABM_WINDOWPOSCHANGED, &b);
        }
        break;
    }
    case WM_GETOBJECT:
        if (static_cast<LONG>(lp) == OBJID_CLIENT)
            return accessible(wp);
        break;
    case accessMessage: {
        if (busy() || guarded || static_cast<unsigned>(lp) != layoutGeneration)
            return 0;
        const bool takeFocus = (wp & 0x10000u) != 0;
        const int index = int(LOWORD(wp)) - 1;
        if (index < 0 || index >= accessibleCount())
            return 0;
        if (takeFocus) {
            if (GetForegroundWindow() != window)
                return 0;
            SetFocus(window);
            if (editor.active() && !tucked()) {
                if (index < componentCount) {
                    selectComponent(static_cast<Component>(index));
                    return 0;
                }
                editor.selected.reset();
            }
            keyboardIndex = index;
            NotifyWinEvent(EVENT_OBJECT_FOCUS, window, OBJID_CLIENT, index + 1);
            repaint();
        } else if (tucked())
            reveal();
        else if (editor.active()) {
            if (index < componentCount) {
                selectComponent(static_cast<Component>(index));
                inspectComponent();
            } else
                editorTool(static_cast<ui::Tool>(index - componentCount));
        } else {
            const auto selected = layout.hits[index];
            activate(selected);
        }
        return 0;
    }
    case WM_PAINT:
        paint();
        return 0;
    case WM_ERASEBKGND:
        return 1;
    case WM_NCHITTEST: {
        if (tucked() || editor.active() || drag || GetCapture() == window)
            return HTCLIENT;
        POINT client{GET_X_LPARAM(lp), GET_Y_LPARAM(lp)};
        ScreenToClient(window, &client);
        auto p = point(MAKELPARAM(client.x, client.y));
        if (layout.hit(p).kind == ui::Action::none &&
            (p.y < ui::banner || layout.componentAt(p) == Component::clock))
            return registered ? HTCLIENT : HTCAPTION;
        return HTCLIENT;
    }
    case WM_SETCURSOR:
        if (tucked() || drag || hover.kind != ui::Action::none) {
            SetCursor(LoadCursorW(nullptr, drag ? IDC_SIZEALL : IDC_HAND));
            return TRUE;
        }
        break;
    case WM_ENTERSIZEMOVE:
        dragWindow = true;
        return 0;
    case WM_EXITSIZEMOVE:
        dragWindow = false;
        resumeLayoutReload();
        savePosition(true);
        PostMessageW(window, foregroundMessage, 0, 0);
        return 0;
    case WM_DPICHANGED: {
        auto r = reinterpret_cast<RECT*>(lp);
        if (dragWindow)
            SetWindowPos(window, nullptr, r->left, r->top, r->right - r->left, r->bottom - r->top,
                         SWP_NOZORDER | SWP_NOACTIVATE);
        else
            restorePlacement();
        repaint();
        return 0;
    }
    case WM_DISPLAYCHANGE:
        restorePlacement();
        return 0;
    case WM_SYSCOLORCHANGE:
    case WM_SETTINGCHANGE:
        accessibilitySettings();
        if (wp == SPI_SETWORKAREA && !positioning) {
            if (registered)
                SetTimer(window, dockTimer, 160, nullptr);
            else
                restorePlacement();
        }
        if (reduced())
            endAnimation();
        refresh();
        break;
    case WM_POWERBROADCAST:
        if (wp == PBT_APMSUSPEND) {
            setGuarded(true);
            weather.cancel();
            endAnimation();
            if (raised)
                lower();
        }
        if (wp != PBT_APMRESUMEAUTOMATIC && wp != PBT_APMRESUMESUSPEND)
            return TRUE;
        [[fallthrough]];
    case WM_TIMECHANGE:
        _tzset();
        setGuarded(blocked());
        apply(store.read());
        tick();
        repaint();
        return TRUE;
    case WM_LBUTTONDOWN:
        pointerDown(point(lp));
        return 0;
    case WM_LBUTTONUP:
        pointerUp(point(lp));
        return 0;
    case WM_MOUSEMOVE:
        pointerMove(point(lp));
        return 0;
    case WM_MOUSELEAVE:
        hover = {};
        listening = false;
        repaint();
        return 0;
    case WM_CAPTURECHANGED:
        if (editor.grabbed() || press.kind != ui::Action::none || drag)
            cancelGrab();
        return 0;
    case WM_CANCELMODE:
        cancelGrab();
        break;
    case WM_MOUSEWHEEL: {
        POINT p{GET_X_LPARAM(lp), GET_Y_LPARAM(lp)};
        ScreenToClient(window, &p);
        wheel(GET_WHEEL_DELTA_WPARAM(wp) > 0 ? -1 : 1, point(MAKELPARAM(p.x, p.y)));
        return 0;
    }
    case WM_KEYDOWN:
    case WM_SYSKEYDOWN:
        if (msg == WM_SYSKEYDOWN && wp != VK_F10)
            break;
        if (!(lp & (1L << 30)) || wp == VK_LEFT || wp == VK_RIGHT || wp == VK_UP || wp == VK_DOWN ||
            wp == VK_TAB)
            key(wp);
        return 0;
    case WM_KILLFOCUS:
        if (editor.grabbed())
            cancelGrab();
        keyboardIndex = -1;
        repaint();
        break;
    case WM_CONTEXTMENU: {
        POINT screen{GET_X_LPARAM(lp), GET_Y_LPARAM(lp)};
        if (lp == -1)
            GetCursorPos(&screen);
        auto c = screen;
        ScreenToClient(window, &c);
        if (editor.active() && !tucked()) {
            if (editor.grabbed())
                cancelGrab();
            auto p = point(MAKELPARAM(c.x, c.y));
            if (lp != -1)
                editor.selected =
                    ui::toolbar(editor.top).contains(p) ? std::nullopt : editor.pick(layout, p);
            repaint();
            if (editor.selected)
                editComponentMenu(screen);
            else
                popup(ui::Action::menu, "", screen);
            return 0;
        }
        auto h = layout.hit(point(MAKELPARAM(c.x, c.y)));
        popup(tucked() ? ui::Action::menu : h.kind, h.id, screen);
        return 0;
    }
    case trayMessage: {
        if (lp == WM_LBUTTONUP)
            reveal();
        else if (lp == WM_RBUTTONUP) {
            POINT cursor{};
            GetCursorPos(&cursor);
            popup(ui::Action::menu, "", cursor);
        }
        return 0;
    }
    case revealMessage:
        if (!blocked())
            reveal();
        return 0;
    case foregroundMessage: {
        watchBounds();
        bool was = guarded;
        setGuarded(blocked());
        if (was != guarded || deferred || !wp)
            tick();
        return 0;
    }
    case weatherMessage:
        if (auto w = weather.take()) {
            prefs.weather = std::move(*w);
            saveSettings();
            repaint();
        }
        return 0;
    case WM_TIMER:
        switch (wp) {
        case animationTimer: {
            const bool portrait = effect.id == "companion";
            effect.progress =
                std::min(1.f, (GetTickCount64() - startedEffect) / (effect.complete ? 360.f : 260.f));
            if (effect.progress >= 1 || resting() || reduced())
                endAnimation();
            if (portrait)
                invalidateComponent(Component::companion, 9);
            else
                repaintTasks();
            break;
        }
        case geometryTimer:
            KillTimer(window, geometryTimer);
            PostMessageW(window, foregroundMessage, 1, 0);
            break;
        case clockTimer:
            tick();
            break;
        case dockTimer:
            KillTimer(window, dockTimer);
            arrangeBar();
            break;
        case lensTimer:
            KillTimer(window, lensTimer);
            if (drag) {
                drag->magnify();
                repaintTasks();
            }
            break;
        case verifyTimer:
            verify();
            break;
        case attentionTimer:
            lower();
            break;
        case hintTimer:
            KillTimer(window, hintTimer);
            hint.clear();
            refresh();
            break;
        case checkTimer:
            if (blocked())
                setGuarded(true);
            else {
                setGuarded(false);
                tick();
            }
            break;
        case reloadTimer:
            KillTimer(window, reloadTimer);
            [[fallthrough]];
        case fallbackTimer:
            reload();
            break;
        case locationTimer:
            pollLocation();
            break;
        }
        return 0;
    case WM_WTSSESSION_CHANGE:
        if (wp == WTS_SESSION_LOCK || wp == WTS_CONSOLE_DISCONNECT || wp == WTS_REMOTE_DISCONNECT) {
            locked = true;
            setGuarded(true);
        } else if (wp == WTS_SESSION_UNLOCK || wp == WTS_CONSOLE_CONNECT || wp == WTS_REMOTE_CONNECT) {
            locked = false;
            PostMessageW(window, foregroundMessage, 0, 0);
        }
        return 0;
    case WM_QUERYENDSESSION:
        return TRUE;
    case WM_CLOSE:
        DestroyWindow(window);
        return 0;
    case WM_DESTROY:
        WTSUnRegisterSessionNotification(window);
        releaseBar();
        accessTarget.reset();
        weather.cancel();
        location.reset();
        tray(false);
        initialized = false;
        PostQuitMessage(0);
        return 0;
    }
    return DefWindowProcW(window, msg, wp, lp);
}
} // namespace aria

int WINAPI wWinMain(HINSTANCE, HINSTANCE, PWSTR, int) {
    try {
        aria::chinese = PRIMARYLANGID(GetUserDefaultUILanguage()) == LANG_CHINESE;
        return aria::launch();
    } catch (const std::exception& e) {
        aria::userError(nullptr, e.what());
        return 1;
    }
}
