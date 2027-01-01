#include "locale/text.hpp"
#include "desktop.hpp"
#include <windowsx.h>
#include <algorithm>
#include <cmath>

namespace aria {
using ui::Action;
namespace {
enum Command {
    addTask = 1,
    editTask,
    deleteTask,
    toggleDone,
    toPool,
    todayCommand,
    chooseDate,
    toggleFocus,
    showHistory,
    tuckLeft,
    tuckRight,
    revealCommand,
    motionCommand,
    readTheme,
    queryCity,
    queryLocation,
    locationPrivacy,
    refreshWeather,
    disableWeather,
    weatherLink,
    controls,
    quit,
    floatingMode,
    pinMode,
    dockMode,
    leftMode,
    rightMode,
    narrower,
    wider,
    systemLang,
    enLang,
    zhLang,
    editLayout,
    undoLayout,
    resetLayout,
    resetSelected,
    inheritAll,
    styleInherit = 300,
    styleStart = 301,
    presetStart = 100,
    friendStart = 120,
    slotStart = 200
};
std::string titleCase(std::string text) {
    if (!text.empty() && text[0] >= 'a' && text[0] <= 'z')
        text[0] = char(text[0] - 'a' + 'A');
    return text;
}
std::wstring label(const std::string& text) {
    auto s = wide(tr(text));
    size_t pos = 0;
    while ((pos = s.find(L'&', pos)) != std::wstring::npos) {
        s.insert(pos, 1, L'&');
        pos += 2;
    }
    return s;
}
} // namespace
struct Menu {
    HMENU root = CreatePopupMenu();
    ~Menu() { DestroyMenu(root); }
    static HMENU sub(HMENU parent, const std::string& text) {
        auto child = CreatePopupMenu();
        AppendMenuW(parent, MF_POPUP, reinterpret_cast<UINT_PTR>(child), label(text).c_str());
        return child;
    }
    static void item(HMENU menu, UINT id, const std::string& text, bool checked = false,
                     bool enabled = true) {
        AppendMenuW(menu, MF_STRING | (checked ? MF_CHECKED : 0) | (enabled ? MF_ENABLED : MF_GRAYED), id,
                    label(text).c_str());
    }
    static void rule(HMENU menu) { AppendMenuW(menu, MF_SEPARATOR, 0, nullptr); }
};
void Desktop::popup(Action type, const std::string& id, POINT point) {
    Interaction guard(*this);
    Menu menu;
    HMENU main = menu.root;
    Task task;
    auto item = Menu::item;
    auto add = [&](HMENU parent, int n, const std::string& s, bool selected = false) {
        item(parent, n, s, selected, true);
    };
    auto weatherMenu = [&](HMENU parent) {
        if (prefs.weather.enabled()) {
            item(parent, 0, localWeather(prefs.weather.detail(now())), false, false);
            Menu::rule(parent);
        }
        add(parent, queryCity, "Enter city...");
        add(parent, queryLocation, "Use Windows location once...");
        add(parent, locationPrivacy, "Location privacy settings");
        if (prefs.weather.enabled() || location) {
            add(parent, refreshWeather, "Refresh weather");
            add(parent, disableWeather, "Turn off and forget location");
        }
        Menu::rule(parent);
        add(parent, weatherLink, "Weather by Open-Meteo");
    };
    auto friends = [&](HMENU parent) {
        constexpr const char* originals[] = {"Lumen", "Pip", "Sorrel", "Nova"};
        item(parent, 0, pack ? pack->name : "Academy companions", false, false);
        Menu::rule(parent);
        for (int i = 0; i < 4; ++i)
            add(parent, friendStart + i, pack ? pack->companions[i] : originals[i], prefs.companion == i);
    };
    if (type == Action::task || type == Action::check) {
        task = plan.get(id);
        add(main, editTask, "Edit task...");
        add(main, toggleDone, task.done ? "Mark open" : "Mark complete");
        if (task.minute)
            add(main, toPool, "Return to pool");
        Menu::rule(main);
        add(main, deleteTask, "Delete task...");
    } else if (type == Action::weather)
        weatherMenu(main);
    else if (type == Action::companion)
        friends(main);
    else {
        if (tucked())
            add(main, revealCommand, "Show Aria");
        add(main, addTask, "New task...\tCtrl+N");
        add(main, todayCommand, "Today\tHome");
        add(main, chooseDate, "Go to day...");
        Menu::rule(main);
        add(main, toggleFocus, plan.since ? "Stop focus\tCtrl+F" : "Start focus\tCtrl+F");
        add(main, showHistory, "Focus history\tCtrl+H");
        weatherMenu(Menu::sub(main, "Weather"));
        Menu::rule(main);
        auto modes = Menu::sub(main, "Window");
        add(modes, floatingMode, "Floating", prefs.mode == 0);
        add(modes, pinMode, "Always on top", prefs.mode == 1);
        add(modes, dockMode, "Docked", prefs.mode == 2);
        Menu::rule(modes);
        add(modes, leftMode, "Dock left", prefs.mode == 2 && !prefs.rightDock);
        add(modes, rightMode, "Dock right", prefs.mode == 2 && prefs.rightDock);
        if (prefs.mode == 2) {
            add(modes, narrower, "Narrower");
            item(modes, 0, std::to_string(prefs.dockWidth) + " DIP", false, false);
            add(modes, wider, "Wider");
        }
        auto lang = Menu::sub(main, "Language");
        add(lang, systemLang, "System", prefs.language == 0);
        add(lang, enLang, "English", prefs.language == 1);
        add(lang, zhLang, "Simplified Chinese", prefs.language == 2);
        Menu::rule(main);
        add(main, editLayout, editingLayout ? "Finish layout editing" : "Edit layout");
        if (editingLayout) {
            item(main, undoLayout, "Undo layout change", false, !layoutUndo.empty());
            add(main, resetLayout, "Reset layout");
            add(main, inheritAll, "Use global style for all components");
        }
        auto themeMenu = Menu::sub(main, "Theme");
        for (int i = 0; i < 4; ++i)
            add(themeMenu, presetStart + i, themes[i].name, prefs.theme.slots == themes[i].slots);
        Menu::rule(themeMenu);
        auto mix = Menu::sub(themeMenu, "Mix components");
        for (int i = 0; i < slotCount; ++i) {
            Slot slot = static_cast<Slot>(i);
            auto components = Menu::sub(mix, titleCase(slotName(slot)));
            for (int j = 0; j < 4; ++j) {
                auto style = static_cast<Style>(j);
                add(components, slotStart + i * styleCount + j, titleCase(variant(slot, style)),
                    prefs.theme[slot] == style);
            }
        }
        add(themeMenu, readTheme, "Load local theme.json");
        if (hasCompanion())
            friends(Menu::sub(main, "Companion"));
        add(main, motionCommand, "Reduce motion", prefs.reduceMotion);
        Menu::rule(main);
        if (!tucked()) {
            auto edge = Menu::sub(main, "Tuck to edge");
            add(edge, tuckLeft, "Left");
            add(edge, tuckRight, "Right");
        }
        add(main, controls, "How to use Aria");
        add(main, quit, "Quit Aria\tAlt+F4");
    }
    if (blocked())
        return;
    SetForegroundWindow(window);
    auto chosen = TrackPopupMenuEx(main, TPM_RETURNCMD | TPM_NONOTIFY | TPM_RIGHTBUTTON, point.x, point.y,
                                   window, nullptr);
    PostMessageW(window, WM_NULL, 0, 0);
    if (chosen)
        command(chosen, task);
}
void Desktop::chooseTheme(const Theme& theme) {
    prefs.theme = theme;
    preferencesChanged();
}
void Desktop::selectCompanion(int index) {
    prefs.companion = index;
    preferencesChanged();
    if (!pack)
        animate("companion");
}
void Desktop::rememberLayout() {
    if (layoutUndo.size() >= 30) layoutUndo.erase(layoutUndo.begin());
    layoutUndo.push_back(prefs.components);
}
void Desktop::toggleLayoutEditor() {
    if (tucked()) reveal();
    if (editingGrab) cancelGrab();
    editingLayout = !editingLayout;
    selectedComponent.reset();
    hover = {};
    keyboardIndex = -1;
    layoutUndo.clear();
    endAnimation();
    refresh();
}
void Desktop::editComponentMenu(POINT pt) {
    if (!selectedComponent) return;
    Interaction guard(*this);
    Menu menu;
    auto id = *selectedComponent;
    auto current = prefs.components[id].preset;
    Menu::item(menu.root, styleInherit, "Inherit global theme", !current);
    for (int i = 0; i < 4; ++i)
        Menu::item(menu.root, styleStart + i, themes[i].name, current == i);
    Menu::rule(menu.root);
    Menu::item(menu.root, resetSelected, "Reset selected component");
    Menu::item(menu.root, undoLayout, "Undo layout change", false, !layoutUndo.empty());
    Menu::item(menu.root, editLayout, "Finish layout editing");
    auto choice = TrackPopupMenuEx(menu.root, TPM_RETURNCMD | TPM_NONOTIFY | TPM_RIGHTBUTTON, pt.x, pt.y, window, nullptr);
    if (choice == styleInherit || (choice >= styleStart && choice < styleStart + 4)) {
        rememberLayout();
        prefs.components.style(id, choice == styleInherit ? std::optional<int>{} : std::optional<int>(int(choice)-styleStart));
        saveLayout();
        refresh();
    } else if (choice) command(choice, {});
}
void Desktop::command(int cmd, const Task& task) {
    if (cmd >= presetStart && cmd < presetStart + 4)
        return chooseTheme(themes[cmd - presetStart]);
    if (cmd >= friendStart && cmd < friendStart + 4)
        return selectCompanion(cmd - friendStart);
    if (cmd >= slotStart && cmd < slotStart + slotCount * styleCount) {
        int k = cmd - slotStart;
        prefs.theme.set(static_cast<Slot>(k / styleCount), static_cast<Style>(k % styleCount));
        prefs.theme.name = "Custom";
        return preferencesChanged();
    }
    switch (cmd) {
    case editLayout: return toggleLayoutEditor();
    case undoLayout:
        if (!layoutUndo.empty()) {
            prefs.components = layoutUndo.back();
            layoutUndo.pop_back();
            saveLayout();
            refresh();
        }
        return;
    case resetLayout:
    case resetSelected:
    case inheritAll:
        rememberLayout();
        if (cmd == inheritAll) {
            for (int i = 0; i < componentCount; ++i) prefs.components.style(static_cast<Component>(i), {});
        } else if (cmd == resetSelected && selectedComponent) prefs.components.reset(*selectedComponent);
        else if (cmd == resetLayout) prefs.components = Components{};
        saveLayout();
        return refresh();
    case floatingMode:
    case pinMode:
    case dockMode:
        return mode(cmd - floatingMode);
    case leftMode:
    case rightMode:
        prefs.rightDock = cmd == rightMode;
        return mode(2);
    case narrower:
    case wider:
        prefs.dockWidth = std::clamp(prefs.dockWidth + (cmd == wider ? 32 : -32), 320, 512);
        return mode(2);
    case systemLang:
    case enLang:
    case zhLang:
        prefs.language = cmd - systemLang;
        readLanguage();
        tray(true);
        return preferencesChanged();
    case addTask:
        edit({});
        break;
    case editTask:
        edit(task);
        break;
    case deleteTask:
        remove(task);
        break;
    case toggleDone: {
        Change c;
        c.done = !task.done;
        change(task, c);
        break;
    }
    case toPool: {
        Change c;
        c.minute = -1;
        change(task, c);
        break;
    }
    case todayCommand:
        showDay(dayAt(now()));
        break;
    case chooseDate: {
        Interaction dialog(*this);
        if (auto result = inputDialog(window, false, day))
            showDay(*result);
        break;
    }
    case toggleFocus: {
        bool stop = bool(plan.since);
        auto since = plan.since;
        apply(store.update([&](Plan& current) {
            require(current.since == since, "Focus changed. Check its current state.", Error::conflict);
            if (stop)
                current.stop(now());
            else
                current.start(now());
        }));
        break;
    }
    case showHistory: {
        Interaction dialog(*this);
        focusDialog(window, plan);
        break;
    }
    case tuckLeft:
        tuck(Edge::left);
        break;
    case tuckRight:
        tuck(Edge::right);
        break;
    case revealCommand:
        reveal();
        break;
    case motionCommand:
        prefs.reduceMotion = !prefs.reduceMotion;
        preferencesChanged();
        break;
    case readTheme: {
        auto file = store.folder() / "theme.json";
        require(fs::exists(file), "Place theme.json in your Aria data folder first. See docs/themes.md.");
        chooseTheme(decodeTheme(readJson(readText(file, 4096))));
        break;
    }
    case queryCity: {
        Interaction dialog(*this);
        if (auto result = inputDialog(window, true, prefs.weather.city)) {
            location.reset();
            KillTimer(window, locationTimer);
            if (*result != prefs.weather.city) {
                weather.cancel();
                prefs.weather = manualWeather(*result);
                saveSettings();
            }
            if (tucked())
                reveal();
            scheduleWeather(true);
        }
        break;
    }
    case queryLocation:
        if (MessageBoxW(
                window,
                chinese
                    ? wide(tr("Location consent")).c_str()
                    : L"Use Windows location once for weather?\n\nAria rounds the result to 0.1 degrees "
                      L"before saving it and requesting a forecast from Open-Meteo. It never tracks "
                      L"movement. "
                      L"You can clear the location in Weather.",
                wide(tr("Approximate location")).c_str(),
                MB_YESNO | MB_DEFBUTTON2 | MB_ICONQUESTION) == IDYES) {
            weather.cancel();
            location = std::make_unique<LocationRequest>();
            if (tucked())
                reveal();
            SetTimer(window, locationTimer, 250, nullptr);
            repaint();
        }
        break;
    case locationPrivacy:
        ShellExecuteW(window, L"open", L"ms-settings:privacy-location", nullptr, nullptr, SW_SHOWNORMAL);
        break;
    case refreshWeather:
        if (tucked())
            reveal();
        scheduleWeather(true);
        break;
    case disableWeather:
        weather.cancel();
        location.reset();
        KillTimer(window, locationTimer);
        prefs.weather = {};
        saveSettings();
        repaint();
        break;
    case weatherLink:
        ShellExecuteW(window, L"open", L"https://open-meteo.com/", nullptr, nullptr, SW_SHOWNORMAL);
        break;
    case controls:
        MessageBoxW(window,
                    chinese
                        ? wide(tr("Help")).c_str()
                        : L"Drag the sky or clock to move. Pull beyond a side edge to tuck. Click the tab "
                          L"to return.\n\n"
                          L"Drag a task to the line or back to the pool. Click its name to edit, or the "
                          L"left mark to "
                          L"complete. "
                          L"Use the wheel for five-minute adjustments while dragging or to page through a "
                          L"long list.\n\n"
                          L"Tab / Shift+Tab: move between controls\nEnter or Space: activate\nLeft / "
                          L"Right: change day\n"
                          L"Home: today\nCtrl+N: new task\nCtrl+F: toggle focus\nCtrl+H: focus history\n"
                          L"Ctrl+T: tuck\nEscape: cancel drag\nF10: menu\n\nClosing Aria stops reminders "
                          L"until the next "
                          L"launch.",
                    wide(tr("Using Aria")).c_str(), MB_OK);
        break;
    case quit:
        PostMessageW(window, WM_CLOSE, 0, 0);
        break;
    }
}
void Desktop::change(const Task& task, const Change& patch) {
    Task updated;
    auto current = store.update([&](Plan& p) { updated = p.edit(task.id, task.revision, patch, now()); });
    apply(std::move(current));
    showTask(updated);
    animate(updated.id, patch.done.value_or(false));
}
void Desktop::edit(Task task) {
    Interaction modal(*this);
    if (task.id.empty())
        task.day = day;
    if (tucked())
        reveal();
    editDialog(window, task, [&](const Task& draft, bool erased) {
        Task changed;
        auto result = store.update([&](Plan& p) {
            if (erased)
                p.erase(draft.id, draft.revision);
            else if (draft.id.empty()) {
                changed = p.add(draft.title, draft.day, draft.minute, now());
                if (draft.done) {
                    Change c;
                    c.done = true;
                    changed = p.edit(changed.id, changed.revision, c, now());
                }
            } else {
                Change c;
                c.day = draft.day;
                c.minute = draft.minute.value_or(-1);
                c.title = draft.title;
                c.done = draft.done;
                changed = p.edit(draft.id, draft.revision, c, now());
            }
        });
        apply(std::move(result));
        if (!erased) {
            showTask(changed);
            animate(changed.id, changed.done);
        }
    });
}
void Desktop::remove(const Task& task) {
    Interaction dialog(*this);
    if (!confirmRemoval(window))
        return;
    apply(store.update([&](Plan& p) { p.erase(task.id, task.revision); }));
}
void Desktop::activate(const ui::Hit& hit) {
    if (editingLayout && hit.kind != Action::menu) return;
    switch (hit.kind) {
    case Action::menu:
    case Action::weather:
    case Action::companion: {
        RECT rect{};
        GetClientRect(window, &rect);
        auto area = layout.physicalArea(hit);
        POINT p{static_cast<LONG>(area.midX() * rect.right / ui::width),
                static_cast<LONG>(area.midY() * contentHeight(rect.right, rect.bottom) / ui::height)};
        ClientToScreen(window, &p);
        popup(hit.kind, hit.id, p);
        break;
    }
    case Action::pin:
        return mode(prefs.mode == 1 ? 0 : 1);
    case Action::tuck:
        tuck(prefs.anchor.x < .5 ? Edge::left : Edge::right);
        break;
    case Action::previous:
        showDay(nextDay(day, -1));
        break;
    case Action::next:
        showDay(nextDay(day, 1));
        break;
    case Action::day:
        command(chooseDate, {});
        break;
    case Action::add:
        command(addTask, {});
        break;
    case Action::task:
        edit(plan.get(hit.id));
        break;
    case Action::check:
        command(toggleDone, plan.get(hit.id));
        break;
    case Action::focus:
        command(toggleFocus, {});
        break;
    case Action::history:
        command(showHistory, {});
        break;
    case Action::timedPage:
        timedPage = (timedPage + 1) % std::max(1, layout.timedPages());
        refresh();
        break;
    case Action::poolPage:
        poolPage = (poolPage + 1) % std::max(1, layout.poolPages());
        refresh();
        break;
    case Action::alert: {
        if (verifying)
            verify();
        auto batch = std::move(attention);
        hint.clear();
        lower();
        if (batch.size() > 1) {
            Interaction dialog(*this);
            if (auto selected = startsDialog(window, batch)) {
                reload();
                auto it = std::find_if(plan.tasks.begin(), plan.tasks.end(),
                                       [&](const Task& t) { return t.id == *selected; });
                if (it != plan.tasks.end())
                    showTask(*it);
                else
                    message("That task has been removed");
            }
        } else if (!batch.empty())
            showTask(batch.front());
        break;
    }
    default:
        break;
    }
}
ui::Point Desktop::point(LPARAM lp) const {
    RECT r{};
    GetClientRect(window, &r);
    return {GET_X_LPARAM(lp) * float(ui::width) / std::max<LONG>(1, r.right),
            GET_Y_LPARAM(lp) * float(ui::height) / std::max<LONG>(1, contentHeight(r.right, r.bottom))};
}
void Desktop::pointerDown(ui::Point p) {
    if (tucked()) {
        reveal();
        return;
    }
    keyboardIndex = -1;
    down = p;
    if (editingLayout) {
        if (ui::editorDone.contains(p)) { toggleLayoutEditor(); return; }
        if (ui::editorUndo.contains(p)) { command(undoLayout, {}); return; }
        selectedComponent = ui::componentAt(p, prefs.components);
        if (selectedComponent) {
            originalComponent = prefs.components[*selectedComponent].box;
            editorBefore = prefs.components;
            resizingComponent = (GetKeyState(VK_MENU) & 0x8000) ||
                                (p.x >= originalComponent.x + originalComponent.w - 12 &&
                                 p.y >= originalComponent.y + originalComponent.h - 12);
            editingGrab = true;
            SetCapture(window);
        }
        repaint();
        return;
    }
    press = layout.hit(p);
    if (!press.id.empty())
        heldTask = plan.get(press.id);
    if (press.kind != Action::none)
        SetCapture(window);
    repaint();
}
void Desktop::pointerMove(ui::Point p) {
    if (tucked())
        return;
    if (!listening) {
        TRACKMOUSEEVENT request{sizeof(TRACKMOUSEEVENT), TME_LEAVE, window, 0};
        listening = TrackMouseEvent(&request);
    }
    if (editingLayout) {
        if (editingGrab && selectedComponent) {
            Geometry b = originalComponent;
            auto dx = p.x - down.x, dy = p.y - down.y;
            if (resizingComponent) { b.w += dx; b.h += dy; }
            else { b.x += dx; b.y += dy; }
            prefs.components.place(*selectedComponent, b);
            layout.components = prefs.components;
            repaint();
            SetCursor(LoadCursorW(nullptr, resizingComponent ? IDC_SIZENWSE : IDC_SIZEALL));
        }
        return;
    }
    if (press.kind == Action::task && !drag && std::hypot(p.x - down.x, p.y - down.y) >= 4)
        drag = ui::Drag{heldTask, ui::unmapPoint(down, ui::componentFor(press), prefs.components), layout.taskPoint(p)};
    if (drag) {
        if (!hover.id.empty())
            hover = {};
        drag->point = layout.taskPoint(p);
        if (drag->target() == ui::Target::timeline && drag->anchorY < 0)
            SetTimer(window, lensTimer, 135, nullptr);
        repaintTasks();
        SetCursor(LoadCursorW(nullptr, IDC_SIZEALL));
        return;
    }
    auto hit = layout.hit(p);
    if (!hit.matches(hover)) {
        hover = hit;
        repaint();
    }
    SetCursor(LoadCursorW(nullptr, drag ? IDC_SIZEALL : hit.kind == Action::none ? IDC_ARROW : IDC_HAND));
}
void Desktop::cancelGrab() {
    if (editingGrab) {
        editingGrab = false;
        prefs.components = editorBefore;
        layout.components = prefs.components;
    }
    KillTimer(window, lensTimer);
    drag.reset();
    press = {};
    if (GetCapture() == window)
        ReleaseCapture();
    repaint();
    if (deferred)
        PostMessageW(window, foregroundMessage, 0, 0);
}
void Desktop::pointerUp(ui::Point p) {
    if (editingLayout) {
        if (editingGrab) {
            pointerMove(p);
            editingGrab = false;
            if (GetCapture() == window) ReleaseCapture();
            if (prefs.components.json() != editorBefore.json()) {
                if (layoutUndo.size() >= 30) layoutUndo.erase(layoutUndo.begin());
                layoutUndo.push_back(editorBefore);
                saveLayout();
            }
            refresh();
            if (deferred) PostMessageW(window, foregroundMessage, 0, 0);
        }
        return;
    }
    auto snapshot = drag;
    auto was = press;
    cancelGrab();
    if (snapshot) {
        snapshot->point = layout.taskPoint(p);
        if (auto patch = snapshot->drop())
            change(snapshot->task, *patch);
    } else if (was.kind != Action::none && was.matches(layout.hit(p))) {
        if (was.kind == Action::check)
            command(toggleDone, heldTask);
        else
            activate(was);
    }
}
void Desktop::wheel(int direction, ui::Point p) {
    if (editingLayout) return;
    if (drag) {
        const int wanted = std::clamp(drag->minute() + 5 * direction, 0, 1435);
        drag->adjustment += wanted - drag->minute();
        repaintTasks();
        return;
    }
    if (layout.taskPoint(p).y >= ui::poolTop)
        poolPage += direction;
    else
        timedPage += direction;
    refresh();
}
void Desktop::key(WPARAM k) {
    if (tucked()) {
        if (k == VK_RETURN || k == VK_SPACE || k == VK_ESCAPE)
            reveal();
        return;
    }
    if (editingLayout && k != VK_F10) {
        if (k == VK_ESCAPE) {
            if (editingGrab) cancelGrab();
            else toggleLayoutEditor();
        } else if ((GetKeyState(VK_CONTROL) & 0x8000) && k == 'Z') {
            if (editingGrab) cancelGrab();
            else command(undoLayout, {});
        } else if (k == VK_TAB) {
            int i = selectedComponent ? static_cast<int>(*selectedComponent) : -1;
            int delta = GetKeyState(VK_SHIFT) & 0x8000 ? -1 : 1;
            if (i < 0 && delta < 0) i = 0;
            selectedComponent = static_cast<Component>((i + delta + componentCount) % componentCount);
            repaint();
        } else if (selectedComponent && k == VK_RETURN) {
            RECT r{}; GetClientRect(window,&r);
            auto b = prefs.components[*selectedComponent].box;
            POINT pt{LONG(b.x * r.right / ui::width), LONG(b.y * contentHeight(r.right,r.bottom) / ui::height)};
            ClientToScreen(window,&pt);
            editComponentMenu(pt);
        } else if (selectedComponent && (k == VK_LEFT || k == VK_RIGHT || k == VK_UP || k == VK_DOWN)) {
            rememberLayout();
            auto b = prefs.components[*selectedComponent].box;
            float dx = k == VK_LEFT ? -2.f : k == VK_RIGHT ? 2.f : 0.f;
            float dy = k == VK_UP ? -2.f : k == VK_DOWN ? 2.f : 0.f;
            if (GetKeyState(VK_SHIFT) & 0x8000) { b.w += dx; b.h += dy; }
            else { b.x += dx; b.y += dy; }
            prefs.components.place(*selectedComponent, b);
            saveLayout();
            refresh();
        }
        return;
    }
    if (k == VK_ESCAPE) {
        cancelGrab();
        keyboardIndex = -1;
        if (verifying)
            verify();
        if (!attention.empty())
            lower();
        hint.clear();
        refresh();
        return;
    }
    if (drag) {
        if (k == VK_UP || k == VK_DOWN)
            wheel(k == VK_UP ? -1 : 1, drag->point);
        return;
    }
    if (GetKeyState(VK_CONTROL) & 0x8000) {
        if (k == 'N')
            command(addTask, {});
        else if (k == 'F')
            command(toggleFocus, {});
        else if (k == 'H')
            command(showHistory, {});
        else if (k == 'T')
            tuck(prefs.anchor.x < .5 ? Edge::left : Edge::right);
        return;
    }
    if (k == VK_TAB && !layout.hits.empty()) {
        int count = int(layout.hits.size());
        bool back = (GetKeyState(VK_SHIFT) & 0x8000) != 0;
        if (keyboardIndex < 0)
            keyboardIndex = back ? count - 1 : 0;
        else
            keyboardIndex = (keyboardIndex + (back ? -1 : 1) + count) % count;
        NotifyWinEvent(EVENT_OBJECT_FOCUS, window, OBJID_CLIENT, keyboardIndex + 1);
        repaint();
    } else if (k == VK_LEFT || k == VK_RIGHT)
        showDay(nextDay(day, k == VK_LEFT ? -1 : 1));
    else if (k == VK_HOME)
        command(todayCommand, {});
    else if (k == VK_F10 || k == VK_APPS)
        activate({Action::menu, layout.region(Action::menu), {}});
    else if (keyboardIndex >= 0 && keyboardIndex < int(layout.hits.size())) {
        auto hit = layout.hits[keyboardIndex];
        if (k == VK_RETURN || k == VK_SPACE)
            activate(hit);
        else if (k == VK_DELETE && !hit.id.empty()) {
            Task selected = plan.get(hit.id);
            remove(selected);
        }
    }
}
} // namespace aria
