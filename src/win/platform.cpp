#include "locale/text.hpp"
#include "desktop.hpp"
#include "ui/paint.hpp"
#include "ui/visibility.hpp"
#include <algorithm>
#include <cmath>
#include <chrono>
#include <dwmapi.h>
#include <shellscalingapi.h>

namespace aria {
namespace {
Display monitor(HMONITOR handle) {
    MONITORINFOEXW info{};
    info.cbSize = sizeof info;
    require(GetMonitorInfoW(handle, &info), "Display unavailable", Error::unavailable);
    UINT x = 96, y = 96;
    if (FAILED(GetDpiForMonitor(handle, MDT_EFFECTIVE_DPI, &x, &y)))
        x = 96;
    auto w = info.rcWork;
    return {utf8(info.szDevice),
            {int(w.left), int(w.top), int(w.right - w.left), int(w.bottom - w.top)},
            x / 96.0};
}
BOOL CALLBACK collect(HMONITOR handle, HDC, LPRECT, LPARAM arg) {
    auto& all = *reinterpret_cast<std::vector<Display>*>(arg);
    try {
        all.push_back(monitor(handle));
    } catch (...) {
    }
    return TRUE;
}
Display saved(const Anchor& anchor) {
    std::vector<Display> all;
    EnumDisplayMonitors(nullptr, nullptr, collect, reinterpret_cast<LPARAM>(&all));
    for (auto& m : all)
        if (m.id == anchor.monitor)
            return m;
    POINT cursor{};
    if (anchor.monitor.empty())
        GetCursorPos(&cursor);
    return monitor(MonitorFromPoint(cursor, MONITOR_DEFAULTTOPRIMARY));
}
Area normal(const Anchor& a, const Display& m) {
    double scale = std::min({m.scale, double(m.work.w) / ui::width, double(m.work.h) / ui::height});
    return place(a, m.work, int(std::lround(ui::width * scale)), int(std::lround(ui::height * scale)));
}
} // namespace
Display currentMonitor(HWND w) {
    return monitor(MonitorFromWindow(w, MONITOR_DEFAULTTONEAREST));
}
bool fullscreen() {
    QUERY_USER_NOTIFICATION_STATE mode{};
    if (SUCCEEDED(SHQueryUserNotificationState(&mode)) &&
        (mode == QUNS_RUNNING_D3D_FULL_SCREEN || mode == QUNS_PRESENTATION_MODE ||
         mode == QUNS_NOT_PRESENT))
        return true;
    HDESK desktop = OpenInputDesktop(0, FALSE, DESKTOP_READOBJECTS);
    if (!desktop)
        return true;
    wchar_t name[128]{};
    DWORD bytes{};
    bool active = GetUserObjectInformationW(desktop, UOI_NAME, name, sizeof name, &bytes) &&
                  !lstrcmpiW(name, L"Default");
    CloseDesktop(desktop);
    if (!active)
        return true;
    HWND other = GetForegroundWindow();
    if (!other)
        return true;
    if (other == GetDesktopWindow() || other == GetShellWindow() || IsIconic(other))
        return false;
    DWORD pid = 0;
    GetWindowThreadProcessId(other, &pid);
    if (pid == GetCurrentProcessId())
        return false;
    wchar_t className[64]{};
    GetClassNameW(other, className, int(std::size(className)));
    for (auto shell : {L"Progman", L"WorkerW", L"Shell_TrayWnd", L"Shell_SecondaryTrayWnd"})
        if (!lstrcmpW(className, shell))
            return false;
    MONITORINFO m{};
    m.cbSize = sizeof m;
    RECT r{};
    if (!GetMonitorInfoW(MonitorFromWindow(other, MONITOR_DEFAULTTONEAREST), &m))
        return true;
    if (FAILED(DwmGetWindowAttribute(other, DWMWA_EXTENDED_FRAME_BOUNDS, &r, sizeof r)) &&
        !GetWindowRect(other, &r))
        return true;
    auto area = [](RECT a) {
        return Area{int(a.left), int(a.top), int(a.right - a.left), int(a.bottom - a.top)};
    };
    return ui::coversDisplay(area(r), area(m.rcMonitor),
                             IsZoomed(other) &&
                                 (GetWindowLongPtrW(other, GWL_STYLE) & WS_CAPTION) == WS_CAPTION);
}
Desktop::Desktop(fs::path folder, fs::path resources)
    : today(dayAt(now())), day(today), base(std::move(resources)), store(std::move(folder)),
      themes(loadThemes(base / "themes")),
      surface(base / "assets", store.folder() / "packs" / "companions") {
    readSettings();
    readLanguage();
    accessibilitySettings();
}
void Desktop::readLanguage() {
    chinese = prefs.language == 2 ||
              (!prefs.language && PRIMARYLANGID(GetUserDefaultUILanguage()) == LANG_CHINESE);
    surface.trim();
}
void Desktop::readSettings() {
    prefs.theme = themes[0];
    auto file = store.folder() / "preferences.json";
    try {
        if (fs::exists(file))
            prefs = readPreferences(readJson(readText(file, 32768)));
    } catch (...) {
        settingsWritable = false;
        hint = "Unreadable preferences. Using defaults.";
    }
    try {
        editor.reload(store);
        prefs.theme = editor.current().global;
    } catch (...) {
        componentWritable = false;
        hint = "Unreadable component layout. Using defaults.";
    }
    auto root = store.folder() / "packs" / "companions";
    try {
        if (fs::exists(root / "pack.json"))
            pack = loadPack(root);
    } catch (...) {
        hint = "Companion pack invalid. Using originals.";
    }
}
void Desktop::saveSettings() {
    if (settingsWritable) {
        try {
            saveText(store.folder() / "preferences.json", preferencesJson(prefs).dump() + "\n");
        } catch (...) {
            message("Could not save preferences");
        }
    }
}
void Desktop::accessibilitySettings() {
    BOOL allowed = TRUE;
    HIGHCONTRASTW hc{};
    hc.cbSize = sizeof hc;
    SystemParametersInfoW(SPI_GETCLIENTAREAANIMATION, 0, &allowed, 0);
    SystemParametersInfoW(SPI_GETHIGHCONTRAST, sizeof hc, &hc, 0);
    systemMotion = allowed != FALSE;
    highContrast = (hc.dwFlags & HCF_HIGHCONTRASTON) != 0;
}
void Desktop::preferencesChanged() {
    endAnimation();
    surface.trim();
    saveSettings();
    refresh();
}
void Desktop::tray(bool add) {
    NOTIFYICONDATAW n{};
    n.cbSize = sizeof n;
    n.hWnd = window;
    n.uID = 1;
    n.uFlags = NIF_ICON | NIF_TIP | NIF_MESSAGE;
    n.hIcon = icon;
    n.uCallbackMessage = trayMessage;
    lstrcpynW(n.szTip, wide(tr("Aria  |  Schedule and focus")).c_str(), int(std::size(n.szTip)));
    if (!Shell_NotifyIconW(add ? NIM_ADD : NIM_DELETE, &n) && add)
        Shell_NotifyIconW(NIM_MODIFY, &n);
}
void Desktop::shape() {
    RECT r{};
    GetClientRect(window, &r);
    int radius = std::max(4, int(GetDpiForWindow(window) * 18 / 96));
    auto region = CreateRoundRectRgn(0, 0, r.right + 1, r.bottom + 1, 2 * radius, 2 * radius);
    if (!region)
        return;
    if (registered) {
        auto fill = CreateRectRgn(prefs.rightDock ? r.right / 2 : 0, 0,
                                  prefs.rightDock ? r.right : r.right / 2, r.bottom);
        CombineRgn(region, region, fill, RGN_OR);
        DeleteObject(fill);
    }
    if (!SetWindowRgn(window, region, TRUE))
        DeleteObject(region);
}
void Desktop::releaseBar() {
    if (!registered)
        return;
    registered = false;
    APPBARDATA b{};
    b.cbSize = sizeof b;
    b.hWnd = window;
    SHAppBarMessage(ABM_REMOVE, &b);
    shellUntil = 0;
}
void Desktop::arrangeBar() {
    if (positioning || prefs.mode != 2 || tucked() || guarded || blocked())
        return;
    auto display = saved(prefs.anchor);
    positioning = true;
    POINT center{display.work.x + display.work.w / 2, display.work.y + display.work.h / 2};
    MONITORINFO m{};
    m.cbSize = sizeof m;
    APPBARDATA b{};
    b.cbSize = sizeof b;
    b.hWnd = window;
    b.uCallbackMessage = barMessage;
    bool changed = !registered;
    auto reserve = [&]() {
        if (!GetMonitorInfoW(MonitorFromPoint(center, MONITOR_DEFAULTTONEAREST), &m))
            return false;
        if (!registered)
            registered = SHAppBarMessage(ABM_NEW, &b) != 0;
        if (!registered)
            return false;
        b.uEdge = prefs.rightDock ? ABE_RIGHT : ABE_LEFT;
        b.rc = m.rcMonitor;
        auto& r = b.rc;
        auto width = std::min<LONG>(std::lround(prefs.dockWidth * display.scale), (r.right - r.left) / 2);
        auto side = [&]() {
            if (prefs.rightDock)
                r.left = r.right - width;
            else
                r.right = r.left + width;
        };
        side();
        if (!SHAppBarMessage(ABM_QUERYPOS, &b))
            return false;
        side();
        RECT previous{};
        GetWindowRect(window, &previous);
        if (!changed && EqualRect(&previous, &r) &&
            (prefs.rightDock ? m.rcWork.right == r.left : m.rcWork.left == r.right))
            return true;
        changed = true;
        if (!SHAppBarMessage(ABM_SETPOS, &b) || r.right <= r.left || r.bottom <= r.top)
            return false;
        return EqualRect(&previous, &r) || SetWindowPos(window, nullptr, r.left, r.top, r.right - r.left,
                                                        r.bottom - r.top, SWP_NOACTIVATE | SWP_NOZORDER);
    };
    bool success = reserve();
    if (!success) {
        prefs.mode = 0;
        releaseBar();
        placeWindow(saved(prefs.anchor));
        message("Dock unavailable");
    }
    if (changed)
        shape();
    positioning = false;
}
void Desktop::mode(int value) {
    if (blocked())
        return;
    prefs.mode = value;
    prefs.anchor.edge = Edge::none;
    if (value != 2)
        releaseBar();
    restorePlacement();
    SetWindowPos(window, value == 1 ? HWND_TOPMOST : HWND_NOTOPMOST, 0, 0, 0, 0,
                 SWP_NOACTIVATE | SWP_NOMOVE | SWP_NOSIZE);
    shape();
    refresh();
    saveSettings();
}
void Desktop::restorePlacement() {
    if (positioning)
        return;
    if (initialized && prefs.mode == 2 && !tucked()) {
        arrangeBar();
        return;
    }
    auto display = saved(prefs.anchor);
    bool first = prefs.anchor.monitor.empty();
    if (first)
        prefs.anchor.monitor = display.id;
    placeWindow(display);
    if (first)
        saveSettings();
}
void Desktop::placeWindow(const Display& m) {
    auto a = normal(prefs.anchor, m);
    if (tucked()) {
        int w = int(std::lround(20 * m.scale)), h = int(std::lround(80 * m.scale));
        a = place(prefs.anchor, m.work, w, h);
        a.x = prefs.anchor.edge == Edge::left ? m.work.x : m.work.x + m.work.w - a.w;
    }
    SetWindowPos(window, nullptr, a.x, a.y, a.w, a.h, SWP_NOZORDER | SWP_NOACTIVATE);
    shape();
    repaint();
}
void Desktop::savePosition(bool allowTuck) {
    if (tucked() || registered)
        return;
    RECT r{};
    GetWindowRect(window, &r);
    auto m = currentMonitor(window);
    Area rect{int(r.left), int(r.top), int(r.right - r.left), int(r.bottom - r.top)};
    Edge edge = allowTuck ? tuckEdge(rect, m.work, int(22 * m.scale)) : Edge::none;
    prefs.anchor = remember(m.id, m.work, rect, Edge::none);
    if (edge != Edge::none)
        tuck(edge);
    else {
        placeWindow(m);
        saveSettings();
    }
}
void Desktop::tuck(Edge side) {
    if (tucked())
        return;
    lower();
    cancelGrab();
    weather.cancel();
    location.reset();
    KillTimer(window, locationTimer);
    endAnimation();
    auto m = currentMonitor(window);
    prefs.anchor.monitor = m.id;
    prefs.anchor.edge = side;
    releaseBar();
    m = currentMonitor(window);
    keyboardIndex = -1;
    refresh();
    surface.trim();
    placeWindow(m);
    saveSettings();
    armClock();
}
void Desktop::reveal() {
    if (blocked())
        return;
    if (IsIconic(window))
        ShowWindow(window, SW_SHOWNOACTIVATE);
    if (tucked()) {
        const auto date = dayAt(now());
        if (date != today) {
            today = date;
            if (following) {
                day = today;
                timedPage = poolPage = 0;
            }
        }
        keyboardIndex = -1;
        prefs.anchor.edge = Edge::none;
        restorePlacement();
        refresh();
        saveSettings();
        scheduleWeather();
    }
    SetWindowPos(window, prefs.mode == 1 ? HWND_TOPMOST : HWND_TOP, 0, 0, 0, 0,
                 SWP_NOACTIVATE | SWP_NOMOVE | SWP_NOSIZE | SWP_SHOWWINDOW);
    repaint();
    armClock();
}
void Desktop::refresh() {
    ui::Hit was;
    if (!editor.active() && keyboardIndex >= 0 && keyboardIndex < int(layout.hits.size()))
        was = layout.hits[keyboardIndex];
    layout = ui::arrange(plan.list(day), timedPage, poolPage, hasCompanion(),
                         !attention.empty() || !hint.empty());
    layout.components = editor.current();
    timedPage = layout.timedPage;
    poolPage = layout.poolPage;
    keyboardIndex = -1;
    if (was.kind != ui::Action::none && !tucked()) {
        for (int i = 0; i < int(layout.hits.size()); ++i)
            if (was.matches(layout.hits[i])) {
                keyboardIndex = i;
                break;
            }
    }
    ++layoutGeneration;
    if (accessTarget)
        NotifyWinEvent(EVENT_OBJECT_REORDER, window, OBJID_CLIENT, CHILDID_SELF);
    repaint();
}
void Desktop::showDay(const std::string& date) {
    day = date;
    following = day == today;
    timedPage = poolPage = 0;
    refresh();
}
void Desktop::showTask(const Task& task) {
    day = task.day;
    following = day == today;
    int n = 0;
    for (auto& t : plan.list(day)) {
        if (t.id == task.id)
            break;
        if (bool(t.minute) == bool(task.minute))
            ++n;
    }
    if (task.minute)
        timedPage = n / ui::timelineSize;
    else
        poolPage = n / ui::poolSize;
    refresh();
}
void Desktop::apply(Plan updated) {
    plan = std::move(updated);
    nextAlarm = {};
    deferred = false;
    auto instant = now();
    for (auto& item : plan.tasks)
        if (auto t = dueAt(item)) {
            if (item.notice == Notice::deferred && *t <= instant)
                deferred = true;
            else if (!nextAlarm || *t < *nextAlarm)
                nextAlarm = *t;
        }
    attention.erase(std::remove_if(attention.begin(), attention.end(),
                                   [&](Task& shown) {
                                       auto it = std::find_if(plan.tasks.begin(), plan.tasks.end(),
                                                              [&](auto& t) { return t.id == shown.id; });
                                       if (it == plan.tasks.end() || it->done || it->day != shown.day ||
                                           it->minute != shown.minute ||
                                           (verifying && shown.revision != it->revision))
                                           return true;
                                       shown = *it;
                                       return false;
                                   }),
                    attention.end());
    if (attention.empty() && raised)
        lower();
    refresh();
    armClock();
}
void Desktop::updateLayout(const std::function<void()>& action) {
    try {
        action();
        componentWritable = true;
    } catch (const Failure& e) {
        editor.cancel();
        // A rejected gesture or undo never replaces the saved state. Read the winner
        // immediately, even inside a modal menu whose watch notifications are deferred.
        try {
            editor.reload(store);
            componentWritable = true;
        } catch (...) {
            componentWritable = false;
        }
        prefs.theme = editor.current().global;
        endAnimation();
        hover = {};
        message(componentWritable && e.code == Error::conflict ? "Layout changed elsewhere. Latest loaded."
                                                               : "Could not save layout");
        return;
    }
    prefs.theme = editor.current().global;
    endAnimation();
    hover = {};
    refresh();
}
void Desktop::saveLayout(const Components& next) {
    updateLayout([&] { editor.apply(store, next); });
}
void Desktop::resumeLayoutReload() {
    if (pendingLayoutReload && !busy()) {
        pendingLayoutReload = false;
        SetTimer(window, reloadTimer, 1, nullptr);
    }
}
void Desktop::reloadLayout() {
    if (busy()) {
        pendingLayoutReload = true;
        return;
    }
    pendingLayoutReload = false;
    try {
        if (editor.reload(store) || !componentWritable) {
            prefs.theme = editor.current().global;
            endAnimation();
            hover = {};
            refresh();
        }
        componentWritable = true;
    } catch (...) {
        if (componentWritable)
            message("Unreadable layout. Last valid layout retained.");
        componentWritable = false;
    }
}
void Desktop::reload() {
    reloadLayout();
    auto changed = store.read();
    if (changed.serial != plan.serial)
        apply(std::move(changed));
}
bool Desktop::blocked() const {
    return ui::suppress(locked, fullscreen(), shellUntil, GetTickCount64());
}
bool Desktop::visibleBanner() {
    DWORD cloaked = 0;
    RECT r{};
    if (!painted || !raised || attention.empty() || guarded || blocked() || tucked() || IsIconic(window) ||
        !IsWindowVisible(window) || !GetWindowRect(window, &r) ||
        FAILED(DwmGetWindowAttribute(window, DWMWA_CLOAKED, &cloaked, sizeof cloaked)) || cloaked)
        return false;
    auto a = ui::mapBox(layout.region(ui::Action::alert), Component::notice, layout.components);
    if (a.w < 1)
        return false;
    for (float dx : {.08f, .5f, .92f})
        for (float dy : {.2f, .8f}) {
            POINT p{r.left + LONG((a.x + dx * a.w) * (r.right - r.left) / ui::width),
                    r.top + LONG((a.y + dy * a.h) * contentHeight(r.right - r.left, r.bottom - r.top) /
                                 ui::height)};
            if (!MonitorFromPoint(p, MONITOR_DEFAULTTONULL) || WindowFromPoint(p) != window)
                return false;
        }
    return true;
}
void Desktop::verify() {
    KillTimer(window, verifyTimer);
    if (!verifying)
        return;
    verifying = false;
    retryAfter = GetTickCount64() + 4000;
    if (!visibleBanner()) {
        lower();
        if (blocked())
            setGuarded(true);
        armClock();
        return;
    }
    if (!SetTimer(window, attentionTimer, 8000, nullptr)) {
        lower();
        armClock();
        return;
    }
    apply(store.update([&](Plan& p) { p.acknowledge(attention); }));
    retryAfter = 0;
    armClock();
}
void Desktop::lower() {
    verifying = false;
    KillTimer(window, verifyTimer);
    KillTimer(window, attentionTimer);
    if (raised && prefs.mode != 1)
        SetWindowPos(window, HWND_NOTOPMOST, 0, 0, 0, 0, SWP_NOACTIVATE | SWP_NOSIZE | SWP_NOMOVE);
    raised = false;
    attention.clear();
    refresh();
}
void Desktop::notify(std::vector<Task> batch) {
    if (batch.empty())
        return;
    attention = std::move(batch);
    hint.clear();
    showTask(attention.front());
    if (blocked()) {
        attention.clear();
        refresh();
        setGuarded(true);
        return;
    }
    reveal();
    if (blocked()) {
        lower();
        setGuarded(true);
        return;
    }
    if (!SetWindowPos(window, HWND_TOPMOST, 0, 0, 0, 0,
                      SWP_NOACTIVATE | SWP_NOSIZE | SWP_NOMOVE | SWP_SHOWWINDOW)) {
        retryAfter = GetTickCount64() + 4000;
        lower();
        if (blocked())
            setGuarded(true);
        return;
    }
    raised = true;
    painted = false;
    verifying = true;
    if (!RedrawWindow(window, nullptr, nullptr, RDW_INVALIDATE | RDW_UPDATENOW) || !visibleBanner() ||
        !SetTimer(window, verifyTimer, 1400, nullptr)) {
        retryAfter = GetTickCount64() + 4000;
        lower();
        if (blocked())
            setGuarded(true);
        return;
    }
    NotifyWinEvent(EVENT_SYSTEM_ALERT, window, OBJID_CLIENT, CHILDID_SELF);
}
void Desktop::message(std::string text) {
    hint = std::move(text);
    SetTimer(window, hintTimer, 5500, nullptr);
    refresh();
}
void Desktop::setGuarded(bool value) {
    if (!IsWindow(window))
        return;
    if (guarded == value && !(value && IsWindowVisible(window)))
        return;
    guarded = value;
    if (value) {
        if (drag || GetCapture() == window)
            cancelGrab();
        if (raised)
            lower();
        endAnimation();
        weather.cancel();
        location.reset();
        KillTimer(window, locationTimer);
        ShowOwnedPopups(window, FALSE);
        if (IsWindowVisible(window)) {
            SetWindowPos(window, nullptr, 0, 0, 0, 0,
                         SWP_NOZORDER | SWP_NOMOVE | SWP_NOSIZE | SWP_NOACTIVATE | SWP_HIDEWINDOW);
            surface.trim();
        }
        SetTimer(window, checkTimer, 2500, nullptr);
    } else {
        KillTimer(window, checkTimer);
        restorePlacement();
        if (!IsWindowVisible(window) &&
            !SetWindowPos(window, prefs.mode == 1 ? HWND_TOPMOST : HWND_TOP, 0, 0, 0, 0,
                          SWP_NOMOVE | SWP_NOSIZE | SWP_NOACTIVATE | SWP_SHOWWINDOW)) {
            guarded = true;
            SetTimer(window, checkTimer, 2500, nullptr);
        }
        if (!guarded)
            ShowOwnedPopups(window, TRUE);
        repaint();
    }
}
void Desktop::armClock() {
    KillTimer(window, clockTimer);
    using namespace std::chrono;
    const auto nowMs = duration_cast<milliseconds>(system_clock::now().time_since_epoch()).count();
    auto delay = wakeDelay(nowMs, nextAlarm, !resting(), bool(plan.since),
                           deferred && !guarded && !busy() && !verifying);
    auto stamp = GetTickCount64();
    if (deferred && !guarded && !busy() && !verifying && retryAfter > stamp)
        delay = unsigned(retryAfter - stamp);
    if (delay)
        SetTimer(window, clockTimer, delay, nullptr);
}
void Desktop::tick() {
    KillTimer(window, clockTimer);
    auto at = now();
    auto date = dayAt(at);
    if (today != date) {
        if (following && (drag || GetCapture() == window))
            cancelGrab();
        today = date;
        if (following)
            showDay(today);
        else
            refresh();
    }
    if ((nextAlarm && *nextAlarm <= at) ||
        (deferred && !guarded && !busy() && !verifying && retryAfter <= GetTickCount64())) {
        setGuarded(blocked());
        std::vector<Task> due;
        auto updated = store.update([&](Plan& p) { due = p.pending(at); });
        apply(std::move(updated));
        if (!due.empty()) {
            setGuarded(blocked());
            if (!guarded && !busy() && !verifying)
                notify(std::move(due));
        }
    }
    if (!resting()) {
        scheduleWeather();
        if (plan.since && local(at).tm_sec != 0)
            invalidateComponent(Component::focus, 5);
        else
            repaint();
    }
    armClock();
}
void Desktop::scheduleWeather(bool manual) {
    if (resting() || weather.active() || location || !prefs.weather.enabled())
        return;
    auto at = now();
    if (!prefs.weather.ready(at, manual)) {
        if (manual)
            message("Weather checked recently");
        return;
    }
    weather.start(window, prefs.weather, at);
    repaint();
}
void Desktop::pollLocation() {
    if (!location)
        return;
    try {
        if (auto place = location->poll()) {
            location.reset();
            KillTimer(window, locationTimer);
            prefs.weather = {};
            prefs.weather.place = *place;
            saveSettings();
            scheduleWeather();
        }
    } catch (...) {
        location.reset();
        KillTimer(window, locationTimer);
        message("Location unavailable. Enter a city instead.");
    }
}
void Desktop::animate(const std::string& id, bool completed) {
    if (reduced() || resting() || editor.active())
        return;
    auto module = Component::companion;
    if (id != "companion") {
        auto row = std::find_if(layout.rows.begin(), layout.rows.end(),
                                [&](const auto& r) { return r.task.id == id; });
        if (row == layout.rows.end())
            return;
        module = row->task.minute ? Component::timeline : Component::pool;
    }
    if (layout.components[module].resolve(Slot::motion, prefs.theme) == Style::silver)
        return;
    startedEffect = GetTickCount64();
    effect = {id, 0.f, completed};
    SetTimer(window, animationTimer, 16, nullptr);
}
void Desktop::endAnimation() {
    KillTimer(window, animationTimer);
    effect = {};
}
void Desktop::invalidateComponent(Component id, float padding) {
    RECT client{};
    if (!window || !GetClientRect(window, &client))
        return;
    auto b = layout.components[id].box;
    auto a = defaultGeometry(id);
    float sx = float(client.right) / ui::width;
    float sy = float(contentHeight(client.right, client.bottom)) / ui::height;
    // Include scaled card shadows and transient completion decorations.
    float dx = padding * b.w / a.w + 2, dy = padding * b.h / a.h + 2;
    RECT r{LONG(std::floor((b.x - dx) * sx)), LONG(std::floor((b.y - dy) * sy)),
           LONG(std::ceil((b.x + b.w + dx) * sx)), LONG(std::ceil((b.y + b.h + dy) * sy))};
    InvalidateRect(window, &r, FALSE);
}
void Desktop::repaintTasks() {
    invalidateComponent(Component::timeline, 10);
    invalidateComponent(Component::pool, 10);
}
void Desktop::repaint() {
    if (window)
        InvalidateRect(window, nullptr, FALSE);
}
std::optional<ui::Contrast> Desktop::contrastColors() const {
    if (!highContrast)
        return {};
    const auto system = [](int key) {
        auto c = GetSysColor(key);
        return ui::Color(GetRValue(c) << 16 | GetGValue(c) << 8 | GetBValue(c));
    };
    return ui::Contrast{system(COLOR_WINDOW), system(COLOR_WINDOWTEXT), system(COLOR_HIGHLIGHT),
                        system(COLOR_HIGHLIGHTTEXT)};
}
ui::View Desktop::view() const {
    auto at = now();
    auto time = local(at);
    ui::View v;
    v.editing = editor.active();
    if (v.editing) {
        v.selected = editor.selected;
        v.canUndo = editor.canUndo();
        v.canRedo = editor.canRedo();
        v.toolbarTop = editor.top;
        v.snapping = editor.snap;
        v.guides = editor.guides;
    }
    v.pinned = prefs.mode == 1;
    v.theme = prefs.theme;
    v.day = day;
    v.today = day == today;
    v.clock = hhmm(time.tm_hour * 60 + time.tm_min);
    v.weather = localWeather(prefs.weather.summary(at));
    v.busyWeather = bool(location) || (weather.active() && !prefs.weather.reading);
    v.focus = bool(plan.since);
    v.elapsed = elapsedText(plan.elapsed(at));
    v.hover = hover;
    v.pressed = press;
    v.drag = drag;
    v.effect = effect;
    v.reduced = reduced();
    if (!editor.active() && keyboardIndex >= 0 && keyboardIndex < int(layout.hits.size()))
        v.keyboard = layout.hits[keyboardIndex];
    v.alert = tr(hint);
    if (!attention.empty()) {
        auto& t = attention.front();
        v.alert = hhmm(*t.minute) + "  ";
        v.groupedAlert = attention.size() > 1;
        if (v.groupedAlert)
            v.alert += std::to_string(attention.size()) + tr(" tasks  |  View all  |  ");
        v.alert += t.title;
    }
    if (hasCompanion()) {
        v.companion = std::string(pack ? "pack" : "friend") + std::to_string(prefs.companion + 1);
        v.customCompanion = bool(pack);
    }

    v.contrast = contrastColors();
    v.showYear = day.compare(0, 4, today, 0, 4) != 0;
    return v;
}
void Desktop::paint() {
    PAINTSTRUCT ps{};
    HDC dc = BeginPaint(window, &ps);
    RECT client{};
    GetClientRect(window, &client);
    try {
        if (tucked())
            surface.draw(dc, client, ps.rcPaint,
                         ui::renderTab(prefs.theme, prefs.anchor.edge, contrastColors()), true);
        else {
            painted = false;
            auto v = view();
            auto patch = ps.rcPaint;
            LONG height = contentHeight(client.right, client.bottom);
            if (height < client.bottom) {
                RECT rest{0, height, client.right, client.bottom};
                auto color = v.contrast ? v.contrast->paper : ui::tokens(v.theme[Slot::palette]).paper;
                SetDCBrushColor(dc, RGB(color >> 16, color >> 8, color));
                FillRect(dc, &rest, HBRUSH(GetStockObject(DC_BRUSH)));
                client.bottom = height;
                patch.bottom = std::min(height, patch.bottom);
            }
            if (patch.bottom > patch.top)
                surface.draw(dc, client, patch, ui::render(layout, v), false);
            painted = !attention.empty();
        }
    } catch (...) {
        FillRect(dc, &client, GetSysColorBrush(COLOR_WINDOW));
        DrawTextW(dc, wide(tr("Aria could not draw. Check the assets folder.")).c_str(), -1, &client,
                  DT_CENTER | DT_WORDBREAK);
    }
    EndPaint(window, &ps);
}
} // namespace aria
