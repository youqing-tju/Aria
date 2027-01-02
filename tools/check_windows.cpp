// Optional, foreground-only check of the actual extracted executables.
// No global input hooks, user profile reads, time changes or network requests.
#include <windows.h>
#include <shellapi.h>
#include <shellscalingapi.h>
#include "core/store.hpp"
#include "win/instance.hpp"
#include "fixture.hpp"
#include "locale/text.hpp"
static std::wstring loc(const std::string& key) {
    return aria::wide(aria::tr(key));
}
#include <oleacc.h>
#include <psapi.h>
#include <wrl/client.h>
#include <algorithm>
#include <chrono>
#include <cmath>
#include <filesystem>
#include <iomanip>
#include <iostream>
#include <stdexcept>
#include <string>
#include <utility>

namespace {
namespace fs = std::filesystem;
using Clock = std::chrono::steady_clock;
using Microsoft::WRL::ComPtr;
void check(bool good, const char* reason) {
    if (!good)
        throw std::runtime_error(reason);
}
double elapsed(Clock::time_point from) {
    return std::chrono::duration<double>(Clock::now() - from).count();
}
struct Apartment {
    Apartment() { check(SUCCEEDED(CoInitializeEx(nullptr, COINIT_APARTMENTTHREADED)), "COM unavailable"); }
    ~Apartment() { CoUninitialize(); }
};
struct Folder {
    fs::path bin, profile;
    Folder() {
        std::wstring buf(32768, 0);
        DWORD n = GetModuleFileNameW(nullptr, buf.data(), DWORD(buf.size()));
        check(n && n < buf.size(), "Could not locate diagnostics folder");
        bin = fs::path(buf.substr(0, n)).parent_path().parent_path();
        check(fs::is_regular_file(bin / L"Aria.exe") && fs::is_regular_file(bin / L"ariactl.exe"),
              "Keep the Diagnostics folder next to Aria.exe and ariactl.exe");
        GUID id{};
        wchar_t guid[40]{};
        check(SUCCEEDED(CoCreateGuid(&id)) && StringFromGUID2(id, guid, 40) > 0,
              "Could not allocate test ID");
        profile = fs::temp_directory_path() / (std::wstring(L"AriaCheck-") + guid);
        check(fs::create_directory(profile), "Could not create a fresh test folder");
    }
    ~Folder() {
        for (auto file : {L"preferences.json", L"plan.json", L"plan.lock", L"layout.json", L"layout.lock",
                          L"example.json"})
            DeleteFileW((profile / file).c_str());
        if (!RemoveDirectoryW(profile.c_str()))
            std::cerr << "NOTE An isolated AriaCheck folder remains in the temporary directory.\n";
    }
};
struct Child {
    HANDLE process = nullptr;
    DWORD pid = 0;
    HWND window = nullptr;
    Child(const Folder& f, const wchar_t* exe, const std::wstring& args) {
        const auto app = f.bin / exe;
        std::wstring cmd =
            L"\"" + app.wstring() + L"\" --data-dir \"" + f.profile.wstring() + L"\" " + args;
        STARTUPINFOW si{};
        si.cb = sizeof(si);
        PROCESS_INFORMATION pi{};
        check(CreateProcessW(app.c_str(), cmd.data(), nullptr, nullptr, FALSE, CREATE_NO_WINDOW, nullptr,
                             f.bin.c_str(), &si, &pi),
              "Windows could not launch the extracted executable");
        CloseHandle(pi.hThread);
        process = pi.hProcess;
        pid = pi.dwProcessId;
    }
    Child(const Child&) = delete;
    bool alive() const { return WaitForSingleObject(process, 0) == WAIT_TIMEOUT; }
    bool owns() const {
        DWORD id = 0;
        return window && alive() && GetWindowThreadProcessId(window, &id) && id == pid;
    }
    void close() {
        if (owns()) {
            PostMessageW(window, WM_CLOSE, 0, 0);
            WaitForSingleObject(process, 4000);
        }
    }
    ~Child() {
        close();
        if (alive())
            std::cerr << "NOTE A temporary test process is still active. Close only the test widget.\n";
        CloseHandle(process);
    }
    void exited() const {
        DWORD status = 1;
        check(WaitForSingleObject(process, 10000) == WAIT_OBJECT_0 &&
                  GetExitCodeProcess(process, &status) && status == 0,
              "The isolated command failed or timed out");
    }
    static BOOL CALLBACK find(HWND candidate, LPARAM argument) {
        auto& child = *reinterpret_cast<Child*>(argument);
        DWORD id = 0;
        GetWindowThreadProcessId(candidate, &id);
        if (id != child.pid)
            return TRUE;
        wchar_t name[128]{};
        GetClassNameW(candidate, name, 128);
        if (wcsncmp(name, L"Aria.Widget.", 12))
            return TRUE;
        child.window = candidate;
        return FALSE;
    }
    void visible() {
        const auto start = Clock::now();
        while (alive() && elapsed(start) < 10.) {
            EnumWindows(find, reinterpret_cast<LPARAM>(this));
            if (owns() && IsWindowVisible(window)) {
                DWORD_PTR result = 0;
                if (SendMessageTimeoutW(window, WM_NULL, 0, 0, SMTO_ABORTIFHUNG, 500, &result))
                    return;
            }
            Sleep(10);
        }
        throw std::runtime_error("No responsive visible Aria window. Retry on an unlocked desktop.");
    }
    void key(WPARAM key) const {
        DWORD_PTR result = 0;
        check(owns() && SendMessageTimeoutW(window, WM_KEYDOWN, key, 1, SMTO_ABORTIFHUNG | SMTO_BLOCK, 3000,
                                            &result),
              "Test widget did not handle the key");
    }
    void pointer(UINT msg, double x, double y) const {
        check(owns() && IsWindowVisible(window), "Test window disappeared");
        RECT r{};
        GetClientRect(window, &r);
        auto point = MAKELPARAM(std::lround(r.right * x / 384.), std::lround(r.bottom * y / 684.));
        DWORD_PTR result = 0;
        check(SendMessageTimeoutW(window, msg, msg == WM_LBUTTONUP ? 0 : MK_LBUTTON, point,
                                  SMTO_ABORTIFHUNG | SMTO_BLOCK, 3000, &result),
              "Test widget stopped responding");
    }
};
struct Interface {
    ComPtr<IAccessible> root;
    explicit Interface(Child& app) {
        check(app.owns() &&
                  SUCCEEDED(AccessibleObjectFromWindow(app.window, OBJID_CLIENT, IID_IAccessible,
                                                       reinterpret_cast<void**>(root.GetAddressOf()))) &&
                  root,
              "Aria accessibility provider unavailable");
    }
    VARIANT waitFor(const std::wstring& text, const std::wstring& second = L"") {
        auto start = Clock::now();
        while (elapsed(start) < 6.0) {
            LONG count = 0;
            check(SUCCEEDED(root->get_accChildCount(&count)), "Could not enumerate Aria controls");
            for (LONG i = 1; i <= count; ++i) {
                VARIANT id{};
                id.vt = VT_I4;
                id.lVal = i;
                BSTR value = nullptr;
                auto hr = root->get_accName(id, &value);
                std::wstring name = value ? std::wstring(value, SysStringLen(value)) : L"";
                SysFreeString(value);
                if (SUCCEEDED(hr) && name.find(text) != std::wstring::npos &&
                    name.find(second) != std::wstring::npos)
                    return id;
            }
            Sleep(40);
        }
        throw std::runtime_error("Expected live control did not appear in the isolated widget");
    }
    void press(const std::wstring& name) {
        auto id = waitFor(name);
        check(root->accDoDefaultAction(id) == S_OK, "Control could not be activated");
    }
};
uint64_t ticks(FILETIME t) {
    return (uint64_t(t.dwHighDateTime) << 32) | t.dwLowDateTime;
}
uint64_t cpu(HANDLE h) {
    FILETIME create{}, end{}, kernel{}, user{};
    check(GetProcessTimes(h, &create, &end, &kernel, &user), "CPU counters unavailable");
    return ticks(kernel) + ticks(user);
}
template <class F> void sample(const Child& app, const char* label, F action) {
    check(app.owns() && IsWindowVisible(app.window), "Test widget is hidden");
    auto start = Clock::now();
    auto before = cpu(app.process);
    action();
    auto after = cpu(app.process);
    const auto seconds = elapsed(start);
    check(app.owns() && IsWindowVisible(app.window), "Test widget is no longer visible");
    PROCESS_MEMORY_COUNTERS_EX mem{};
    mem.cb = sizeof(mem);
    check(GetProcessMemoryInfo(app.process, reinterpret_cast<PROCESS_MEMORY_COUNTERS*>(&mem), sizeof(mem)),
          "Memory counters unavailable");
    DWORD handles = 0;
    GetProcessHandleCount(app.process, &handles);
    std::cout << "SAMPLE " << label << " wall_seconds=" << seconds
              << " one_core_cpu_percent=" << (after - before) / 100000.0 / seconds
              << " working_set_MiB=" << mem.WorkingSetSize / 1048576.
              << " private_commit_MiB=" << mem.PrivateUsage / 1048576. << " handles=" << handles
              << " gdi_objects=" << GetGuiResources(app.process, GR_GDIOBJECTS) << std::endl;
}
void available() {
    HDESK desktop = OpenInputDesktop(0, FALSE, DESKTOP_READOBJECTS);
    check(desktop != nullptr, "Run on an unlocked interactive desktop");
    wchar_t name[128]{};
    DWORD bytes{};
    const bool active = GetUserObjectInformationW(desktop, UOI_NAME, name, sizeof name, &bytes) &&
                        !lstrcmpiW(name, L"Default");
    CloseDesktop(desktop);
    check(active, "Run on the default interactive desktop");
}

bool raised(const Child& app) {
    check(app.owns(), "The test widget closed");
    return (GetWindowLongPtrW(app.window, GWL_EXSTYLE) & WS_EX_TOPMOST) != 0;
}
RECT windowRect(HWND window) {
    RECT r{};
    check(GetWindowRect(window, &r), "Cannot measure a test window");
    return r;
}
bool isTab(const Child& app) {
    const auto r = windowRect(app.window);
    return r.bottom > r.top && (r.right - r.left) * 3 < r.bottom - r.top;
}

// Use the same two user-facing actions as a manual test. No global mouse movement.
void reschedule(const Child& app, Interface& ui, const Folder& folder) {
    const aria::Store store(folder.profile);
    const auto before = store.read();
    check(before.tasks.size() == 1 && before.tasks.front().done && before.tasks.front().minute &&
              *before.tasks.front().minute < 1435,
          "First drop did not commit");
    app.pointer(WM_LBUTTONDOWN, 214, 370);
    app.pointer(WM_MOUSEMOVE, 146, 470);
    app.pointer(WM_LBUTTONUP, 106, 536);
    ui.waitFor(loc("Edit ") + L"Cloud rehearsal", L"23:55");
    const auto after = store.read();
    check(after.tasks.size() == 1 && after.tasks.front().done && after.tasks.front().minute == 1435 &&
              after.tasks.front().id == before.tasks.front().id &&
              after.tasks.front().revision == before.tasks.front().revision + 1,
          "Reschedule changed task identity or completion");
    std::cout << "PASS Re-dragged the completed task from " << aria::hhmm(*before.tasks.front().minute)
              << " to 23:55 in place.\n";
}

struct Foreground {
    HWND window = nullptr;
    HWND focus = nullptr, capture = nullptr;
    explicit Foreground(const Child& app) {
        window = GetForegroundWindow();
        GUITHREADINFO info{};
        info.cbSize = sizeof(info);
        check(window && window != app.window && GetGUIThreadInfo(0, &info) && info.hwndActive == window &&
                  info.hwndFocus,
              "Keep another window with keyboard focus in front of the test widget");
        focus = info.hwndFocus;
        capture = info.hwndCapture;
    }
    void verify() const {
        GUITHREADINFO info{};
        info.cbSize = sizeof(info);
        check(GetForegroundWindow() == window && GetGUIThreadInfo(0, &info) && info.hwndActive == window &&
                  info.hwndFocus == focus && info.hwndCapture == capture,
              "Foreground, keyboard focus or capture changed. Repeat without switching apps.");
    }
};

// Only the explicit fullscreen diagnostic can create this window. It stays small
// and inactive until clicked. It never requests foreground activation.
struct TestPanel {
    HWND window = nullptr;
    RECT small{};
    bool armed = false, full = false, cancelled = false;
    static LRESULT CALLBACK proc(HWND w, UINT msg, WPARAM wp, LPARAM lp) {
        if (msg == WM_NCCREATE)
            SetWindowLongPtrW(
                w, GWLP_USERDATA,
                reinterpret_cast<LONG_PTR>(reinterpret_cast<CREATESTRUCTW*>(lp)->lpCreateParams));
        auto self = reinterpret_cast<TestPanel*>(GetWindowLongPtrW(w, GWLP_USERDATA));
        if (!self)
            return DefWindowProcW(w, msg, wp, lp);
        if (msg == WM_CLOSE || (msg == WM_KEYDOWN && wp == VK_ESCAPE) ||
            (msg == WM_LBUTTONUP && self->full) || (msg == WM_ACTIVATE && self->armed && !LOWORD(wp))) {
            self->cancelled = true;
            return 0;
        }
        if (msg == WM_LBUTTONUP && GetForegroundWindow() == w) {
            self->armed = true;
            InvalidateRect(w, nullptr, TRUE);
            return 0;
        }
        if (msg == WM_PAINT) {
            PAINTSTRUCT ps{};
            HDC dc = BeginPaint(w, &ps);
            RECT r{};
            GetClientRect(w, &r);
            const auto label = self->full ? L"Aria fullscreen check | Esc or click to cancel"
                               : self->armed
                                   ? L"Aria test active | Keep this window focused | Esc to cancel"
                                   : L"Click here to allow a brief fullscreen test | Esc to cancel";
            SetBkMode(dc, TRANSPARENT);
            SetTextColor(dc, GetSysColor(COLOR_WINDOWTEXT));
            DrawTextW(dc, label, -1, &r, DT_CENTER | DT_VCENTER | DT_SINGLELINE | DT_NOPREFIX);
            EndPaint(w, &ps);
            return 0;
        }
        return DefWindowProcW(w, msg, wp, lp);
    }
    void open(HWND widget) {
        WNDCLASSW cls{};
        cls.hInstance = GetModuleHandleW(nullptr);
        cls.lpszClassName = L"Aria.DisposableFullscreenTest";
        cls.lpfnWndProc = proc;
        cls.hbrBackground = GetSysColorBrush(COLOR_WINDOW);
        cls.hCursor = LoadCursorW(nullptr, IDC_ARROW);
        check(RegisterClassW(&cls) != 0, "Could not register the fullscreen test");
        MONITORINFO m{};
        m.cbSize = sizeof(m);
        check(GetMonitorInfoW(MonitorFromWindow(widget, MONITOR_DEFAULTTONEAREST), &m),
              "Display unavailable");
        window = CreateWindowExW(WS_EX_TOOLWINDOW, cls.lpszClassName, L"Aria fullscreen check", WS_POPUP,
                                 m.rcWork.left + 34, m.rcWork.top + 48, 620, 100, nullptr, nullptr,
                                 cls.hInstance, this);
        check(window != nullptr, "Cannot create the test panel");
        small = windowRect(window);
        ShowWindow(window, SW_SHOWNOACTIVATE);
        std::cout << "Click the small test panel once to arm it. Esc cancels. Keep it focused."
                  << std::endl;
    }
    void pump() const {
        MSG msg{};
        while (PeekMessageW(&msg, nullptr, 0, 0, PM_REMOVE)) {
            TranslateMessage(&msg);
            DispatchMessageW(&msg);
        }
        check(!cancelled && (!armed || GetForegroundWindow() == window),
              "Test panel cancelled or lost focus");
    }
    void resize(bool expand) {
        check(armed && GetForegroundWindow() == window, "The test panel must be clicked and focused");
        MONITORINFO m{};
        m.cbSize = sizeof(m);
        check(GetMonitorInfoW(MonitorFromWindow(window, MONITOR_DEFAULTTONEAREST), &m),
              "Display unavailable");
        const auto& r = expand ? m.rcMonitor : small;
        full = expand;
        check(SetWindowPos(window, nullptr, r.left, r.top, r.right - r.left, r.bottom - r.top,
                           SWP_NOACTIVATE | SWP_NOZORDER),
              "Test panel resize failed");
        const auto bounds = windowRect(window);
        check(EqualRect(&r, &bounds), "Test panel did not reach its expected bounds");
        InvalidateRect(window, nullptr, TRUE);
        pump();
    }
    ~TestPanel() {
        if (window)
            DestroyWindow(window);
    }
};
RECT bannerBounds(const Child& app, const Interface& ui, VARIANT id) {
    LONG x{}, y{}, w{}, h{};
    check(ui.root->accLocation(&x, &y, &w, &h, id) == S_OK && w > 0 && h > 0,
          "Cannot locate the exposed banner");
    check(WindowFromPoint({x + w / 2, y + h / 2}) == app.window, "The banner center is obscured");
    return {x, y, x + w, y + h};
}
// Cover only the synthetic banner during the second visibility check. No clock changes.
void occluded(const Folder& folder) {
    Child app(folder, L"Aria.exe", L"");
    app.visible();
    Interface ui(app);
    ui.waitFor(loc("New task"));
    const Foreground observer(app);
    const aria::Store store(folder.profile);
    const auto at = aria::now();
    const auto time = aria::appTime(at);
    const int minute = time.tm_hour * 60 + time.tm_min / 5 * 5;
    const auto day = aria::dayAt(at);
    const auto due = aria::resolve(day, minute);
    check(due <= at, "Current Beijing minute resolved into the future");
    store.update([&](aria::Plan& p) {
        p.add("VisibilityTrial", day, minute, due - 1);
        check(p.pending(at).size() == 1, "Cannot prepare a pending start");
    });
    auto state = [&] {
        auto p = store.read();
        check(p.tasks.size() == 1 && !p.tasks[0].done, "Synthetic task missing or completed");
        return p.tasks.front().notice;
    };
    auto waitRaised = [&](bool expected, double timeout) {
        const auto start = Clock::now();
        while (raised(app) != expected) {
            observer.verify();
            check(elapsed(start) < timeout, "Timed out waiting for the banner to change visibility");
            Sleep(25);
        }
        observer.verify();
    };
    waitRaised(true, 6.);
    const auto id = ui.waitFor(loc("Dismiss, "), L"VisibilityTrial");
    const auto rect = bannerBounds(app, ui, id);
    check(state() == aria::Notice::deferred, "Pending start was acknowledged too early");
    {
        struct Cover {
            HWND window;
            ~Cover() {
                if (window)
                    DestroyWindow(window);
            }
        } cover{CreateWindowExW(WS_EX_TOOLWINDOW | WS_EX_NOACTIVATE, L"STATIC", L"Aria visibility test",
                                WS_POPUP | SS_CENTER | SS_CENTERIMAGE | SS_NOTIFY, rect.left, rect.top,
                                rect.right - rect.left, rect.bottom - rect.top, nullptr, nullptr,
                                GetModuleHandleW(nullptr), nullptr)};
        check(cover.window && SetWindowPos(cover.window, HWND_TOPMOST, 0, 0, 0, 0,
                                           SWP_NOACTIVATE | SWP_SHOWWINDOW | SWP_NOMOVE | SWP_NOSIZE),
              "Could not obscure the synthetic banner");
        UpdateWindow(cover.window);
        const POINT center{(rect.left + rect.right) / 2, (rect.top + rect.bottom) / 2};
        check(WindowFromPoint(center) == cover.window, "Cover did not obscure the banner");
        waitRaised(false, 3.);
        check(state() == aria::Notice::deferred, "An obscured banner was acknowledged");
        std::cout << "PASS Covered banner stayed pending at the second visibility check." << std::endl;
    }
    waitRaised(true, 7.);
    bannerBounds(app, ui, ui.waitFor(loc("Dismiss, "), L"VisibilityTrial"));
    const auto retry = Clock::now();
    while (state() == aria::Notice::deferred) {
        observer.verify();
        check(raised(app) && elapsed(retry) < 4., "The visible retry did not confirm");
        Sleep(50);
    }
    check(state() == aria::Notice::consumed, "Expected a confirmed retry");
    observer.verify();
    app.close();
    app.exited();
    std::cout << "PASS Uncovered retry confirmed with stable foreground, focus and capture.\n";
}
void timed(const Folder& folder, bool fullscreen) {
    if (fullscreen)
        Child(folder, L"ariactl.exe", L"layout set notice --box 20,254,320,38 --rev 0").exited();
    Child app(folder, L"Aria.exe", L"");
    app.visible();
    Interface ui(app);
    ui.waitFor(loc("New task"));
    const auto deadline = ((aria::now() + 30 + 299) / 300) * 300;
    const auto local = aria::appTime(deadline);
    const auto day = aria::dayAt(deadline);
    const int minute = local.tm_hour * 60 + local.tm_min;
    check(aria::resolve(day, minute) == deadline, "Beijing deadline did not round-trip");
    const auto at = aria::hhmm(minute);
    const auto args = L" --day " + aria::wide(day) + L" --at " + aria::wide(at);
    for (auto title : {L"Orchid", L"Marigold"})
        Child(folder, L"ariactl.exe", std::wstring(L"add --title ") + title + args).exited();
    const aria::Store store(folder.profile);
    auto verify = [&](aria::Notice state) {
        const auto plan = store.read();
        check(plan.tasks.size() == 2, "Synthetic pair missing");
        for (const auto& task : plan.tasks)
            check(!task.done && task.minute == minute && task.day == day && task.notice == state,
                  "Expected two open tasks in the same reminder state");
    };
    verify(aria::Notice::armed);
    if (day == aria::dayAt(aria::now())) {
        ui.waitFor(loc("Edit ") + L"Orchid", aria::wide(at));
        ui.waitFor(loc("Edit ") + L"Marigold", aria::wide(at));
    }
    ui.press(loc("Tuck to the nearest side"));
    ui.waitFor(loc("Show Aria"));
    check(isTab(app) && !raised(app), "Widget did not start tucked");
    std::cout << "ARMED two open tasks at " << day << " " << at << " local. No relaunch before delivery."
              << std::endl;
    TestPanel panel;
    if (fullscreen)
        panel.open(app.window);
    else
        std::cout << "Leave a normal window with keyboard focus in front. Do not switch at the deadline."
                  << std::endl;
    const auto start = Clock::now();
    while (aria::now() < deadline - 8) {
        panel.pump();
        check(elapsed(start) < 350 && isTab(app) && !raised(app) && IsWindowVisible(app.window),
              "Clock changed, or widget did not stay tucked on the ordinary desktop");
        Sleep(80);
    }
    available();
    check(aria::now() < deadline - 4, "Insufficient time to verify the starting state");
    const Foreground observer(app);
    if (fullscreen)
        panel.resize(true);
    auto observe = [&] {
        panel.pump();
        observer.verify();
        check(elapsed(start) < 390, "Timed check exceeded its clock budget");
    };
    while (aria::now() < deadline) {
        observe();
        if (raised(app) || !isTab(app))
            check(aria::now() >= deadline, "Widget revealed early");
        Sleep(20);
    }
    while (!raised(app)) {
        observe();
        check(aria::now() < deadline + 5, "Timed reveal was not observed at the deadline");
        Sleep(20);
    }
    observe();
    check(IsWindowVisible(app.window) && !isTab(app), "Timed raise did not restore the widget");
    const auto raisedAt = Clock::now();
    const auto wall = std::chrono::system_clock::now().time_since_epoch();
    const auto ms = std::chrono::duration_cast<std::chrono::milliseconds>(wall).count() - deadline * 1000;
    std::cout << "SAMPLE observed_raise_after_deadline_ms=" << ms << std::endl;
    auto id = ui.waitFor(loc("View scheduled starts, "), L"2" + loc(" tasks  |  View all  |  "));
    const auto bounds = bannerBounds(app, ui, id);
    if (fullscreen) {
        const auto r = windowRect(app.window);
        check(std::abs(bounds.top - r.top - 254. * (r.bottom - r.top) / 684.) <= 2.,
              "The moved banner is outside its configured location");
        std::cout << "PASS Moved grouped banner above the focused borderless panel at the deadline."
                  << std::endl;
    }
    verify(aria::Notice::deferred);
    while (elapsed(raisedAt) < 2.1) {
        observe();
        check(raised(app), "Lost banner while confirming");
        Sleep(25);
    }
    verify(aria::Notice::consumed);
    bannerBounds(app, ui, id);
    if (fullscreen)
        panel.resize(false);
    while (raised(app)) {
        observe();
        check(elapsed(raisedAt) < 12., "Temporary raise did not end");
        Sleep(20);
    }
    check(elapsed(raisedAt) > 6., "Temporary raise ended unexpectedly early");
    observe();
    std::cout
        << "PASS One grouped banner and temporary raise. Foreground, focus and capture stable at samples."
        << std::endl;
    ui.press(loc("Tuck to the nearest side"));
    ui.waitFor(loc("Show Aria"));
    app.close();
    app.exited();
    Child again(folder, L"Aria.exe", L"");
    again.visible();
    Interface restored(again);
    restored.waitFor(loc("Show Aria"));
    const auto restart = Clock::now();
    while (elapsed(restart) < 2.) {
        observe();
        check(again.owns() && IsWindowVisible(again.window) && isTab(again) && !raised(again),
              "Unexpected replay during restart");
        Sleep(30);
    }
    verify(aria::Notice::consumed);
    again.close();
    again.exited();
    std::cout << "PASS Consumed pair stayed tucked for two seconds after a separate restart.\n";
}
BOOL CALLBACK collectDisplays(HMONITOR monitor, HDC, LPRECT, LPARAM param) {
    auto& targets = *reinterpret_cast<std::vector<HMONITOR>*>(param);
    if (targets.size() < targets.capacity())
        targets.push_back(monitor);
    return TRUE;
}
void displays(const Folder& folder) {
    std::vector<HMONITOR> targets;
    targets.reserve(128);
    check(EnumDisplayMonitors(nullptr, nullptr, collectDisplays, reinterpret_cast<LPARAM>(&targets)) &&
              !targets.empty(),
          "Display enumeration failed");
    Child app(folder, L"Aria.exe", L"");
    app.visible();
    Interface ui(app);
    ui.waitFor(loc("New task"));
    RECT last{};
    for (const auto monitor : targets) {
        available();
        MONITORINFO info{};
        info.cbSize = sizeof(info);
        UINT dx = 0, dy = 0;
        check(GetMonitorInfoW(monitor, &info) &&
                  SUCCEEDED(GetDpiForMonitor(monitor, MDT_EFFECTIVE_DPI, &dx, &dy)),
              "DPI query failed");
        auto r = info.rcWork;
        const double scale = std::min({dx / 96., (r.right - r.left) / 384., (r.bottom - r.top) / 684.});
        const LONG w = std::lround(384 * scale), h = std::lround(684 * scale);
        auto send = [&](UINT msg) {
            DWORD_PTR result = 0;
            check(app.owns() && IsWindowVisible(app.window) &&
                      SendMessageTimeoutW(app.window, msg, 0, 0, SMTO_ABORTIFHUNG | SMTO_BLOCK, 3000,
                                          &result),
                  "Test widget not responding on this display");
        };
        send(WM_ENTERSIZEMOVE);
        check(app.owns() && SetWindowPos(app.window, nullptr, (r.left + r.right - w) / 2,
                                         (r.top + r.bottom - h) / 2, w, h, SWP_NOACTIVATE | SWP_NOZORDER),
              "Cannot reposition the test widget");
        send(WM_EXITSIZEMOVE);
        Sleep(250);
        last = windowRect(app.window);
        check(MonitorFromWindow(app.window, MONITOR_DEFAULTTONULL) == monitor &&
                  GetDpiForWindow(app.window) == dx && last.left >= r.left && last.right <= r.right &&
                  last.top >= r.top && last.bottom <= r.bottom && last.right - last.left == w &&
                  last.bottom - last.top == h,
              "Widget did not settle at the expected work-area size and DPI");
        ui.press(loc("Tuck to the nearest side"));
        ui.waitFor(loc("Show Aria"));
        const auto tab = windowRect(app.window);
        check(isTab(app) && (tab.left == r.left || tab.right == r.right), "Edge tab missed its work area");
        ui.press(loc("Show Aria"));
        ui.waitFor(loc("New task"));
        const auto restored = windowRect(app.window);
        check(EqualRect(&last, &restored), "Edge reveal changed placement");
        std::cout << "PASS Work area, edge tab and reveal at DPI " << dx << " size " << w << "x" << h
                  << std::endl;
    }
    app.close();
    app.exited();
    Child again(folder, L"Aria.exe", L"");
    again.visible();
    const auto restored = windowRect(again.window);
    check(EqualRect(&last, &restored), "Position did not survive restart");
    again.close();
    again.exited();
    std::cout << "PASS Final placement survived restart across " << targets.size()
              << " tested display(s).\n";
    if (targets.size() < 2)
        std::cout << "SKIP Cross-display transition needs a second monitor.\n";
}

void docking(const Folder& folder) {
    HMONITOR target{};
    {
        Child app(folder, L"Aria.exe", L"");
        app.visible();
        target = MonitorFromWindow(app.window, MONITOR_DEFAULTTONULL);
        auto region = CreateRectRgn(0, 0, 0, 0);
        bool rounded = region && GetWindowRgn(app.window, region) != ERROR && !PtInRegion(region, 0, 0) &&
                       PtInRegion(region, 40, 40);
        DeleteObject(region);
        check(rounded, "Floating outline does not clip its outer corner");
        app.close();
        app.exited();
    }
    auto work = [&]() {
        MONITORINFO m{};
        m.cbSize = sizeof m;
        check(GetMonitorInfoW(target, &m), "Cannot read work area");
        return m.rcWork;
    };
    auto before = work();
    auto path = folder.profile / L"preferences.json";
    for (bool right : {true, false}) {
        available();
        auto settings = aria::readJson(aria::readText(path)).object_items();
        settings["mode"] = 2;
        settings["rightDock"] = right;
        settings["dockWidth"] = right ? 384 : 352;
        aria::saveText(path, aria::Json(settings).dump());
        Child app(folder, L"Aria.exe", L"");
        app.visible();
        Interface ui(app);
        ui.waitFor(loc("New task"));
        Sleep(850);
        auto dock = windowRect(app.window), during = work();
        check(MonitorFromWindow(app.window, MONITOR_DEFAULTTONULL) == target &&
                  (right ? during.right == dock.left && during.right < before.right &&
                               during.left == before.left
                         : during.left == dock.right && during.left > before.left &&
                               during.right == before.right),
              "Work area did not meet the dock edge");
        auto region = CreateRectRgn(0, 0, 0, 0);
        auto width = dock.right - dock.left;
        bool clipped = region && GetWindowRgn(app.window, region) != ERROR &&
                       !PtInRegion(region, right ? 0 : width - 1, 0) &&
                       PtInRegion(region, right ? width - 1 : 0, 0);
        DeleteObject(region);
        check(clipped, "Dock edge and inward corners are incorrect");
        std::cout << "SAMPLE " << (right ? "right" : "left") << " dock width_px=" << width
                  << " dpi=" << GetDpiForWindow(app.window)
                  << " work_width_before=" << (before.right - before.left)
                  << " during=" << (during.right - during.left) << std::endl;
        if (right) {
            ui.press(loc("Always on top"));
            Sleep(800);
            auto restored = work();
            check(raised(app) && EqualRect(&before, &restored), "Pin failed to release AppBar");
            ui.press(loc("Always on top"));
            Sleep(400);
            check(!raised(app), "Pin did not return to floating");
        }
        app.close();
        app.exited();
        Sleep(500);
        auto after = work();
        check(EqualRect(&before, &after), "Work area not restored after exit");
    }
    std::cout << "PASS Both docks, clipping regions, pin, float and work-area recovery\n";
}
// Optional attended test. No process enumeration, titles, global inputs or game control.
void returnTrial(const Folder& folder) {
    auto work = [](HMONITOR screen) {
        MONITORINFO m{};
        m.cbSize = sizeof m;
        check(GetMonitorInfoW(screen, &m), "Display no longer available");
        return m.rcWork;
    };
    HMONITOR target{};
    {
        Child normal(folder, L"Aria.exe", L"");
        normal.visible();
        target = MonitorFromWindow(normal.window, MONITOR_DEFAULTTONULL);
        normal.close();
        normal.exited();
    }
    auto original = work(target);
    auto path = folder.profile / L"preferences.json";
    auto settings = aria::readJson(aria::readText(path)).object_items();
    settings["mode"] = 2;
    settings["rightDock"] = true;
    aria::saveText(path, aria::Json(settings).dump());
    Child app(folder, L"Aria.exe", L"");
    app.visible();
    Interface ui(app);
    ui.waitFor(loc("New task"));
    Sleep(500);
    auto reserved = work(target);
    check(reserved.right < original.right && windowRect(app.window).left == reserved.right,
          "No right reservation");
    auto due = ((aria::now() + 60 + 299) / 300) * 300;
    auto t = aria::appTime(due);
    int minute = t.tm_hour * 60 + t.tm_min;
    auto day = aria::dayAt(due);
    check(aria::resolve(day, minute) == due, "Beijing deadline did not round-trip");
    auto at = aria::hhmm(minute);
    Child(folder, L"ariactl.exe",
          L"add --title ReturnTrial --day " + aria::wide(day) + L" --at " + aria::wide(at))
        .exited();
    aria::Store store(folder.profile);
    auto state = [&]() {
        auto p = store.read();
        check(p.tasks.size() == 1 && !p.tasks[0].done, "Synthetic task missing or completed");
        return p.tasks.front().notice;
    };
    check(state() == aria::Notice::armed, "Not armed");
    std::cout << "Right work edge " << original.right << " -> " << reserved.right << ". Armed at " << day
              << " " << at
              << ". Focus the test application at least 10 seconds before the deadline. "
                 "Stay there for 20 seconds after it, then switch to an ordinary editor."
              << std::endl;
    const auto start = Clock::now();
    while (aria::now() < due - 5) {
        check(app.alive() && elapsed(start) < 380, "Clock or app changed");
        Sleep(200);
    }
    const Foreground trial(app);
    bool seen = false, finished = false;
    while (aria::now() < due + 15) {
        trial.verify();
        check(elapsed(start) < 395 && IsWindowVisible(app.window), "Clock changed or widget disappeared");
        if (raised(app)) {
            check(aria::now() >= due && !finished, "Early or repeated raise");
            if (!seen) {
                check(aria::now() < due + 5, "Banner appeared late");
                bannerBounds(app, ui, ui.waitFor(loc("Dismiss, "), L"ReturnTrial"));
                seen = true;
            }
        } else if (seen)
            finished = true;
        Sleep(20);
    }
    check(finished && state() == aria::Notice::consumed, "No complete delivery during the trial");
    std::cout << "PASS One on-time raise. Foreground, keyboard focus and capture stable at samples."
              << std::endl;
    while (GetForegroundWindow() == trial.window || !GetForegroundWindow()) {
        check(aria::now() < due + 90 && elapsed(start) < 480,
              "Return to an ordinary editor within 90 seconds");
        Sleep(20);
    }
    const Foreground editor(app);
    for (int i = 0; i < 100; ++i) {
        editor.verify();
        check(!raised(app), "Duplicate raise after switching applications");
        Sleep(30);
    }
    ui.press(loc("Always on top"));
    Sleep(700);
    auto restored = work(target);
    check(EqualRect(&restored, &original), "Undocking left a reservation");
    app.close();
    app.exited();
    std::cout << "PASS Quiet return, work edge restored to " << restored.right
              << ". Confirm the visible banner by eye.\n";
}
void editorTrial(const Folder& folder) {
    using aria::Component;
    using aria::Geometry;
    aria::Store store(folder.profile);
    auto cli = [&](const std::wstring& args) { Child(folder, L"ariactl.exe", args).exited(); };
    auto revision = [&](int n) {
        auto start = Clock::now();
        auto state = store.readLayout();
        while (state.revision < n && elapsed(start) < 5.) {
            Sleep(20);
            state = store.readLayout();
        }
        check(state.revision == n, "Unexpected layout revision");
        return state.components;
    };
    auto open = [&](Child& app, Interface& ui) {
        app.key(VK_F2);
        ui.waitFor(loc("Finish layout editing"));
        LONG count = 0;
        check(SUCCEEDED(ui.root->get_accChildCount(&count)) && count == aria::ui::editorChildCount,
              "The editor should expose all components and its toolbar");
    };
    cli(L"add --title \"Editor rehearsal\"");
    Child app(folder, L"Aria.exe", L"");
    app.visible();
    Interface ui(app);
    ui.press(loc("Completed, ") + L"Editor rehearsal");
    ui.waitFor(loc("Edit ") + L"Editor rehearsal", loc(", completed"));
    const auto before = store.read();
    open(app, ui);
    ui.waitFor(loc("Clock"), loc("Global style"));
    app.key('G');
    const auto initial = revision(0);
    sample(app, "editor_move", [&] {
        app.pointer(WM_LBUTTONDOWN, 72, 30);
        for (int i = 0; i <= 50; ++i) {
            app.pointer(WM_MOUSEMOVE, 72 + i, 30 + .4 * i);
            Sleep(16);
        }
        check(revision(0) == initial, "A drag wrote to disk before release");
        app.pointer(WM_LBUTTONUP, 122, 50);
    });
    auto moved = revision(1);
    Geometry b = moved[Component::clock].box;
    check(std::abs(b.x - 62) < 2 && std::abs(b.y - 25) < 2 && b.w == 190 && b.h == 58,
          "Move did not preserve the clock size");
    app.pointer(WM_LBUTTONDOWN, b.x + b.w - 4, b.y + b.h - 4);
    app.pointer(WM_MOUSEMOVE, 440, b.y + b.h + 22);
    app.pointer(WM_LBUTTONUP, 440, b.y + b.h + 22);
    auto resized = revision(2);
    auto r = resized[Component::clock].box;
    check(r.x == b.x && r.y == b.y && std::abs(r.x + r.w - 384) < .01 && r.h > b.h,
          "Resizing past the window moved the anchored corner");
    app.pointer(WM_LBUTTONDOWN, r.x + r.w - 4, r.y + r.h / 2);
    app.pointer(WM_MOUSEMOVE, 440, r.y + r.h / 2);
    app.pointer(WM_LBUTTONUP, 440, r.y + r.h / 2);
    check(revision(2) == resized, "A second drag beyond the same edge wrote another revision");
    std::cout << "PASS Fixed origin and repeated edge release at DPI " << GetDpiForWindow(app.window)
              << ", revision 2." << std::endl;
    ui.press(loc("Undo layout change"));
    check(revision(3) == moved, "Undo did not restore the move");
    ui.press(loc("Redo layout change"));
    check(revision(4) == resized, "Redo did not restore the resize");
    app.pointer(WM_LBUTTONDOWN, 110, 56);
    app.pointer(WM_MOUSEMOVE, 85, 120);
    app.key(VK_ESCAPE);
    app.pointer(WM_LBUTTONUP, 85, 120);
    check(revision(4) == resized, "Escape during capture changed the layout");
    std::cout << "PASS Editor accessibility, drag, anchored resize, undo, redo and cancel.\n";

    app.pointer(WM_LBUTTONDOWN, 110, 56);
    app.pointer(WM_MOUSEMOVE, 85, 120);
    cli(L"layout set focus --box 20,99,151,42 --preset clay --rev 4");
    auto winner = revision(5);
    app.pointer(WM_LBUTTONUP, 85, 120);
    ui.waitFor(loc("Focus"), loc("Local style"));
    check(revision(5) == winner && winner[Component::clock].box == r &&
              winner[Component::focus].preset == 2,
          "The stale drag overwrote an external patch");
    VARIANT state{};
    check(SUCCEEDED(ui.root->get_accState(ui.waitFor(loc("Undo layout change")), &state)) &&
              state.vt == VT_I4 && (state.lVal & STATE_SYSTEM_UNAVAILABLE),
          "Undo can overwrite an external change");
    std::cout << "PASS Windows CLI won during capture and stale history was cleared.\n";

    auto example = aria::sample::editorLayout();
    auto path = folder.profile / L"example.json";
    aria::saveText(path, example.json().dump());
    cli(L"layout import --file \"" + path.wstring() + L"\" --rev 5");
    ui.waitFor(loc("Task pool"), loc("Local style"));
    check(revision(6) == example && before.serial == store.read().serial,
          "Layout import changed the synthetic plan");
    ui.press(loc("Finish layout editing"));
    ui.waitFor(loc("Edit ") + L"Editor rehearsal", loc("in the task pool"));
    app.pointer(WM_LBUTTONDOWN, 100, 266);
    app.pointer(WM_MOUSEMOVE, 105, 480);
    app.pointer(WM_LBUTTONUP, 105, 480);
    ui.waitFor(loc("Edit ") + L"Editor rehearsal", L":");
    auto scheduled = store.read();
    check(scheduled.tasks.size() == 1 && scheduled.tasks.front().minute && scheduled.tasks.front().done &&
              scheduled.tasks.front().id == before.tasks.front().id,
          "Normal drag failed after moving the task pool above the timeline");
    app.close();
    app.exited();
    Child again(folder, L"Aria.exe", L"");
    again.visible();
    Interface restored(again);
    restored.waitFor(loc("Edit ") + L"Editor rehearsal", loc(", completed"));
    open(again, restored);
    restored.waitFor(loc("Task pool"), loc("Local style"));
    check(revision(6) == example && store.read().serial == scheduled.serial,
          "Layout or schedule changed after restart");
    again.key(VK_F2);
    restored.waitFor(loc("New task"));
    again.close();
    again.exited();
    std::cout << "PASS Imported layout, restored normal drops, styles and restart persistence.\n";
}
void run(const std::wstring& mode) {
    SetProcessDpiAwarenessContext(DPI_AWARENESS_CONTEXT_PER_MONITOR_AWARE_V2);
    Apartment apartment;
    aria::chinese = PRIMARYLANGID(GetUserDefaultUILanguage()) == LANG_CHINESE;
    available();
    check(!aria::runningWidget(), "Close the existing Aria window before running isolated checks");
    const bool quick = mode == L"--quick";
    Folder folder;
    if (mode == L"--editor")
        return editorTrial(folder);
    if (mode == L"--occluded")
        return occluded(folder);
    if (mode == L"--return")
        return returnTrial(folder);
    if (mode == L"--dock")
        return docking(folder);
    if (mode == L"--timed" || mode == L"--fullscreen")
        return timed(folder, mode == L"--fullscreen");
    if (mode == L"--displays")
        return displays(folder);
    auto cli = [&](const wchar_t* command) { Child(folder, L"ariactl.exe", command).exited(); };
    std::cout << std::fixed << std::setprecision(3)
              << "Aria Windows check with a temporary profile and synthetic tasks only.\n"
              << "Leave the pointer still, outside the widget. Keep the desktop out of fullscreen.\n";
    const auto start = Clock::now();
    Child app(folder, L"Aria.exe", L"");
    app.visible();
    std::cout << "SAMPLE startup_to_responsive_ms=" << elapsed(start) * 1000
              << " window_dpi=" << GetDpiForWindow(app.window) << std::endl;
    Interface ui(app);
    ui.waitFor(loc("New task"));
    cli(L"add --title \"Cloud rehearsal\"");
    ui.waitFor(loc("Edit ") + L"Cloud rehearsal", loc("in the task pool"));
    std::cout << "PASS CLI write reached the running widget through its accessibility tree.\n";
    // Mark complete before dragging so the synthetic time can never raise a reminder.
    ui.press(loc("Completed, ") + L"Cloud rehearsal");
    ui.waitFor(loc("Edit ") + L"Cloud rehearsal", loc(", completed"));
    Sleep(600);
    const DWORD seconds = quick ? 2 : 30;
    sample(app, "idle", [&] { Sleep(seconds * 1000); });
    cli(L"focus start");
    ui.waitFor(loc("Stop focus"));
    sample(app, "focus", [&] { Sleep(seconds * 1000); });
    cli(L"focus stop");
    ui.waitFor(loc("Start focus"));
    sample(app, "drag_and_drop", [&] {
        app.pointer(WM_LBUTTONDOWN, 100, 603);
        int steps = quick ? 36 : 240;
        for (int i = 0; i < steps; ++i) {
            app.pointer(WM_MOUSEMOVE, 105, 370 + 90 * std::sin(i * .045));
            Sleep(16);
        }
        app.pointer(WM_LBUTTONUP, 105, 370);
        Sleep(500);
    });
    // y=370 maps to 11:20 at 96 DPI. Account for pointer rounding at other scales.
    ui.waitFor(loc("Edit ") + L"Cloud rehearsal", L":");
    reschedule(app, ui, folder);
    ui.press(loc("Tuck to the nearest side"));
    ui.waitFor(loc("Show Aria"));
    sample(app, "tucked", [&] { Sleep(seconds * 1000); });
    ui.press(loc("Show Aria"));
    ui.waitFor(loc("Edit ") + L"Cloud rehearsal", L"23:55");
    ui.press(loc("Tuck to the nearest side"));
    ui.waitFor(loc("Show Aria"));
    Child(folder, L"Aria.exe", L"").exited();
    ui.waitFor(loc("Edit ") + L"Cloud rehearsal", loc(", completed"));
    ui.press(loc("Tuck to the nearest side"));
    ui.waitFor(loc("Show Aria"));
    Folder other;
    Child(other, L"Aria.exe", L"").exited();
    ui.waitFor(loc("Edit ") + L"Cloud rehearsal", loc(", completed"));
    check(app.owns() && aria::runningWidget() == app.window && fs::is_empty(other.profile),
          "A second profile changed the running window or created files");
    std::cout << "PASS Another profile revealed the original window and stayed empty.\n";
    std::cout
        << "PASS Focus, drag, edge action and second-launch reveal. No deadline tested in this mode.\n";
    app.close();
    app.exited();
    Child again(folder, L"Aria.exe", L"");
    again.visible();
    Interface restored(again);
    restored.waitFor(loc("Edit ") + L"Cloud rehearsal", L"23:55");
    restored.waitFor(loc("Edit ") + L"Cloud rehearsal", loc(", completed"));
    again.close();
    again.exited();
    std::cout << "PASS Schedule and completion survived restart.\n";
}
} // namespace
int wmain(int argc, wchar_t** argv) try {
    const std::wstring mode = argc == 2 ? argv[1] : L"";
    if (mode != L"--quick" && mode != L"--editor" && mode != L"--measure" && mode != L"--timed" &&
        mode != L"--fullscreen" && mode != L"--occluded" && mode != L"--displays" && mode != L"--dock" &&
        mode != L"--return") {
        std::cout
            << "Use Diagnostics\\AriaCheck.exe with --quick, --editor, --measure, --timed, --fullscreen, "
               "--occluded, --displays, --return or --dock on an idle Windows desktop.\n";
        return 2;
    }
    run(mode);
    return 0;
} catch (const std::exception& e) {
    std::cerr << "FAIL " << e.what() << '\n';
    return 1;
}
