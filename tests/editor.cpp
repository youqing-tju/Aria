#include "ui/access.hpp"
#include "locale/text.hpp"
#include "../tools/fixture.hpp"
#include <algorithm>
#include <cmath>
#include <iostream>
#include <random>

using namespace aria;
using namespace aria::ui;
namespace {
int checks = 0;
void verify(bool ok, const char* expression, int line) {
    ++checks;
    if (!ok)
        throw std::runtime_error("Editor line " + std::to_string(line) + " failed: " + expression);
}
#define VERIFY(...) verify(bool((__VA_ARGS__)), #__VA_ARGS__, __LINE__)
template <class F> void rejected(Error code, F fn) {
    try {
        fn();
    } catch (const Failure& e) {
        VERIFY(e.code == code);
        return;
    }
    throw std::runtime_error("Expected rejection");
}
struct Profile {
    fs::path path = fs::temp_directory_path() / ("aria-editor-" + makeId());
    Store store{path};
    ~Profile() {
        std::error_code ec;
        fs::remove_all(path, ec);
    }
};
bool near(float a, float b) {
    return std::abs(a - b) < .001f;
}
void geometry() {
    auto layout = arrange({}, 0, 0, true, false);
    std::mt19937 rng(1765);
    std::uniform_real_distribution<float> offset(-850, 850);
    for (int i = 0; i < componentCount; ++i) {
        auto id = static_cast<Component>(i);
        auto base = defaultGeometry(id);
        VERIFY(componentByName(componentName(id)) == id);
        VERIFY(base == layout.components[id].box);
        for (auto handle : handles) {
            auto r = handleBox(base, handle);
            VERIFY(handleAt(base, {r.midX(), r.midY()}) == handle);
            bool left = handle == Handle::nw || handle == Handle::sw || handle == Handle::w;
            bool right = handle == Handle::ne || handle == Handle::se || handle == Handle::e;
            bool top = handle == Handle::nw || handle == Handle::ne || handle == Handle::n;
            bool bottom = handle == Handle::sw || handle == Handle::se || handle == Handle::s;
            for (int n = 0; n < 100; ++n) {
                auto a = constrainGeometry(id, {offset(rng), offset(rng), offset(rng), offset(rng)});
                Point delta{offset(rng), offset(rng)};
                auto b = transformBox(id, a, handle, delta, n % 2 ? &layout : nullptr);
                VERIFY(b == constrainGeometry(id, b));
                VERIFY((left || a.x == b.x) && (right || near(a.x + a.w, b.x + b.w)) &&
                       (top || a.y == b.y) && (bottom || near(a.y + a.h, b.y + b.h)));
                auto move = transformBox(id, a, Handle::move, delta, n % 2 ? &layout : nullptr);
                VERIFY(move == constrainGeometry(id, move) && move.w == a.w && move.h == a.h);
                if (handle == Handle::se) {
                    const Point beyond{500, 900};
                    auto corner = transformBox(id, a, handle, beyond);
                    VERIFY(corner.x == a.x && corner.y == a.y && corner.x + corner.w == width &&
                           corner.y + corner.h == height);
                    VERIFY(transformBox(id, corner, handle, beyond) == corner);
                    auto end = transformBox(id, a, Handle::move, beyond);
                    VERIFY(end.w == a.w && end.h == a.h && end.x + end.w == width &&
                           end.y + end.h == height && transformBox(id, end, Handle::move, beyond) == end);
                }
            }
        }
        for (int j = 0; j < 6; ++j) {
            auto box = alignBox(base, static_cast<Alignment>(j));
            VERIFY(box == constrainGeometry(id, box) && base.w == box.w && base.h == box.h);
        }
    }
    // At fractional DPI the persisted left or top can differ from an integer by a fraction
    // of a pixel. Expanding to a canvas edge must keep those exact saved origins.
    for (float dpi : {96.f, 120.f, 144.f, 168.f, 192.f}) {
        auto point = [dpi](float value) { return std::lround(value * dpi / 96.f) * 96.f / dpi; };
        auto start = transformBox(Component::clock, defaultGeometry(Component::clock), Handle::move,
                                  {point(122) - point(72), point(50) - point(30)});
        auto full = transformBox(Component::clock, start, Handle::se, {500, 900});
        VERIFY(full.x == start.x && full.y == start.y);
        VERIFY(full.x + full.w == width && full.y + full.h == height);
        VERIFY(transformBox(Component::clock, full, Handle::se, {100, 100}) == full);
        Components saved;
        saved.place(Component::clock, full);
        VERIFY(saved[Component::clock].box == full && Components::decode(saved.json()) == saved);
    }
    auto b = defaultGeometry(Component::clock);
    Guides guides;
    auto snapped = transformBox(Component::clock, b, Handle::move, {84.5f, 0}, &layout, &guides);
    VERIFY(snapped.x == 97 && guides.x == 192 && !guides.y);
    VERIFY(transformBox(Component::clock, b, Handle::move, {82, 0}).x == 94);
    auto edge = transformBox(Component::clock, b, Handle::se, {182, 3000}, &layout, &guides);
    VERIFY(edge.x == b.x && edge.y == b.y && edge.w == width - b.x && edge.h == height - b.y);
    VERIFY(guides.x == width && guides.y == height);
    auto peer = transformBox(Component::clock, b, Handle::move, {0, 57}, &layout, &guides);
    VERIFY(peer.y == 62 && guides.y == 62);
    auto anchor = transformBox(Component::clock, b, Handle::nw, {-900, -900});
    VERIFY(anchor == Geometry{0, 0, 202, 63});
    for (bool top : {true, false})
        for (int i = 0; i < int(Tool::none); ++i) {
            auto r = toolBox(static_cast<Tool>(i), top);
            VERIFY(toolAt({r.midX(), r.midY()}, top) == static_cast<Tool>(i));
            VERIFY(toolbar(top).contains({r.midX(), r.midY()}));
        }
    std::cout << "PASS 17 modules, eight anchored handles, movement, alignment, snapping and toolbar hit "
                 "targets\n";
}
void interaction() {
    Profile profile;
    auto& store = profile.store;
    auto layout = arrange({}, 0, 0, true, false);
    Editor editor;
    VERIFY(!editor.begin(layout, {40, 30}, false));
    editor.toggle();
    editor.cycle(true);
    VERIFY(editor.selected == Component::notice);
    editor.cycle(false);
    VERIFY(editor.selected == Component::clock);
    VERIFY(editor.begin(layout, {40, 30}, false));
    VERIFY(!editor.move(layout, {41, 30}, false));
    VERIFY(!editor.release(store) && !editor.canUndo() && !fs::exists(profile.path / "layout.json"));
    VERIFY(editor.begin(layout, {40, 30}, false));
    for (int step = 0; step < 16; ++step) {
        editor.move(layout, {40.f + 5 * step, 30}, true);
        layout.components = editor.current();
    }
    VERIFY(store.readLayout().revision == 0 && editor.current()[Component::clock].box.x == 87);
    editor.cancel();
    VERIFY(!editor.grabbed() && editor.current() == Components{} && !editor.canUndo());
    layout.components = editor.current();
    VERIFY(editor.begin(layout, {40, 30}, false));
    editor.move(layout, {124.5f, 30}, false);
    VERIFY(editor.guides.x == 192 && editor.current()[Component::clock].box.x == 97);
    VERIFY(editor.move(layout, {125, 30}, true));
    VERIFY(!editor.guides.x && editor.current()[Component::clock].box.x == 97);
    editor.move(layout, {122, 30}, true);
    VERIFY(!editor.guides.x && editor.current()[Component::clock].box.x == 94);
    VERIFY(editor.release(store) && editor.canUndo() && !editor.canRedo());
    auto saved = store.readLayout();
    VERIFY(saved.revision == 1 && editor.current() == saved.components);
    layout.components = editor.current();
    VERIFY(editor.begin(layout, {280, 60}, false) && editor.handle() == Handle::se);
    editor.move(layout, {490, 80}, true);
    VERIFY(editor.release(store));
    VERIFY(editor.current()[Component::clock].box == Geometry{94, 5, 290, 78});
    VERIFY(editor.history(store, Edit::undo) && editor.current() == saved.components && editor.canRedo());
    VERIFY(editor.history(store, Edit::redo) && editor.current()[Component::clock].box.w == 290);
    VERIFY(editor.history(store, Edit::undo));
    VERIFY(!editor.apply(store, saved.components) && editor.canRedo());
    layout.components = editor.current();
    VERIFY(editor.begin(layout, {130, 25}, true) && editor.handle() == Handle::se);
    editor.move(layout, {145, 35}, true);
    VERIFY(editor.release(store) && !editor.canRedo());
    editor.toggle();
    VERIFY(!editor.active() && !editor.selected && !editor.canUndo() && !editor.canRedo());
    Editor restart;
    VERIFY(restart.reload(store) && restart.current() == editor.current());
    restart.toggle();
    for (int i = 0; i < 32; ++i) {
        auto next = restart.current();
        next.style(Component::timeline, i % 4);
        VERIFY(restart.apply(store, next));
    }
    for (int i = 0; i < 30; ++i)
        VERIFY(restart.history(store, Edit::undo));
    VERIFY(!restart.canUndo() && restart.current()[Component::timeline].preset == 1);
    std::cout << "PASS Gesture cancel, no writes during motion, release, reopen, bounded undo and redo\n";
}
void revisions() {
    Profile p;
    Store cli(p.path);
    Editor ui;
    ui.toggle();
    auto layout = arrange({}, 0, 0, true, false);
    auto baseline = ui.current();
    VERIFY(ui.begin(layout, {48, 35}, false));
    ui.move(layout, {98, 40}, true);
    auto ai = baseline;
    ai.style(Component::menu, 2);
    cli.updateLayout(0, ai);
    VERIFY(!ui.reload(p.store) && ui.grabbed());
    rejected(Error::conflict, [&] { ui.release(p.store); });
    VERIFY(!ui.grabbed() && !ui.canUndo() && ui.current() == baseline);
    VERIFY(ui.reload(p.store) && ui.current() == ai && !ui.canUndo());
    auto next = ai;
    next.global = preset(Style::magic);
    next.overrideSlot(Component::pool, Slot::motion, Style::silver);
    VERIFY(ui.apply(p.store, next));
    rejected(Error::conflict, [&] { cli.updateLayout(1, baseline); });
    auto external = next;
    external.place(Component::date, {6, 22, 100, 40});
    cli.updateLayout(2, external);
    rejected(Error::conflict, [&] { ui.history(p.store, Edit::undo); });
    VERIFY(ui.reload(p.store) && ui.current() == external && !ui.canUndo() && !ui.canRedo());
    // Even a manually replaced document with the same revision cannot be clobbered by the UI.
    auto snapshot = p.path / "layout.json";
    saveText(snapshot, Json(Object{{"revision", 3}, {"layout", next.json()}}).dump());
    rejected(Error::conflict, [&] { ui.apply(p.store, baseline); });
    VERIFY(ui.reload(p.store) && ui.current() == next);
    saveText(snapshot, "{");
    rejected(Error::storage, [&] { ui.apply(p.store, baseline); });
    VERIFY(ui.current() == next && readText(snapshot) == "{");
    std::cout
        << "PASS UI and CLI stale drags, stale undo, equal revision content replacement and damaged file\n";
}
void migration() {
    Profile p;
    auto layout = p.path / "layout.json";
    Preferences preferences;
    preferences.theme = preset(Style::silver);
    auto prefs = preferencesJson(preferences).dump();
    saveText(p.path / "preferences.json", prefs);
    auto v1 = readJson(R"({"revision":7,"layout":{"format":1,"components":{
      "controls":{"box":[20,40,234,54],"preset":1},
      "focus":{"box":[15,112,140,42],"preset":2},
      "navigation":{"box":[10,210,305,40],"preset":3},
      "pool":{"box":[16,400,300,110],"preset":null}
    }}})");
    saveText(layout, v1.dump());
    auto migrated = p.store.readLayout();
    auto& c = migrated.components;
    VERIFY(migrated.revision == 7 && c.global.slots == preferences.theme.slots);
    for (auto id : {Component::pin, Component::tuck, Component::menu}) {
        auto b = c[id].box;
        VERIFY(b.x == 20 + 2 * (defaultGeometry(id).x - 256) && b.y == 40 && b.w == 78 && b.h == 54);
        VERIFY(c[id].preset == 1);
    }
    VERIFY(c[Component::history].preset == 2 && c[Component::history].box.y == 112);
    VERIFY(c[Component::add].preset == 3 && c[Component::date].preset == 3);
    VERIFY(c[Component::poolPage].box.y > 400 && c[Component::poolPage].box.y < 409);
    VERIFY(p.store.updateLayout(7, c).revision == 7 && readText(layout) == v1.dump());
    auto oldPage = c[Component::poolPage].box;
    c.place(Component::pool, {25, 411, 300, 110});
    VERIFY(near(c[Component::poolPage].box.x, oldPage.x + 9) &&
           near(c[Component::poolPage].box.y, oldPage.y + 11));
    c.place(Component::poolPage, {34, 42, 78, 34});
    c.place(Component::pool, {12, 513, 300, 110});
    VERIFY(c[Component::poolPage].box == Geometry{34, 42, 78, 34});
    VERIFY(p.store.updateLayout(7, c).revision == 8);
    VERIFY(readJson(readText(layout))["layout"]["format"] == Json(2));
    VERIFY(readText(p.path / "preferences.json") == prefs);
    auto file = p.path / "test.json";
    p.store.exportLayout(file);
    VERIFY(readPreset(file, {}) == c);
    rejected(Error::invalid, [&] { p.store.exportLayout(file); });
    rejected(Error::invalid, [&] { p.store.exportLayout(layout, true); });
    rejected(Error::invalid, [&] { p.store.exportLayout(p.path / "plan.json", true); });
    VERIFY(!fs::exists(p.path / "plan.json"));
    std::cout << "PASS Legacy group transforms, attached and detached pagers, non-writing migration and "
                 "safe export\n";
}
void accessibility() {
    Editor editor;
    editor.toggle();
    auto layout = arrange(sample::tasks(), 0, 0, true, false);
    for (bool top : {true, false}) {
        editor.top = top;
        for (int i = 0; i < editorChildCount; ++i) {
            auto area = editorArea(editor, i);
            Point center{area.midX(), area.midY()};
            auto english = describeEditor(editor, i);
            chinese = true;
            auto translated = describeEditor(editor, i);
            chinese = false;
            VERIFY(!english.name.empty() && !translated.name.empty() && english.name != translated.name);
            VERIFY(!english.shortcut.empty() && english.shortcut == translated.shortcut);
            if (i >= componentCount) {
                VERIFY(editorHit(editor, layout, center) == i);
                VERIFY(english.toggle == (i == componentCount + int(Tool::snap)));
            } else {
                auto id = static_cast<Component>(i);
                auto b = editor.current()[id].box;
                VERIFY(area.x == b.x && area.y == b.y && area.w == b.w && area.h == b.h);
                editor.selected = id;
                if (!toolbar(top).contains(center))
                    VERIFY(editorHit(editor, layout, center) == i);
            }
        }
    }
    editor.snap = false;
    VERIFY(!describeEditor(editor, componentCount + int(Tool::snap)).checked);
    rejected(Error::invalid, [&] { describeEditor(editor, editorChildCount); });
    rejected(Error::invalid, [&] { editorArea(editor, -1); });
    std::cout << "PASS Editor accessibility names, shortcuts, bounds and actions in both languages\n";
}
void renderAndHit() {
    auto data = sample::tasks();
    auto v = sample::view(preset(Style::academy));
    auto l = arrange(data, 0, 0, true, false);
    auto& c = l.components;
    c.place(Component::timeline, {8, 235, 186, 416});
    c.place(Component::pool, {201, 260, 181, 172});
    c.place(Component::pin, {221, 60, 49, 45});
    c.style(Component::pin, 1);
    c.style(Component::timeline, 2);
    c.overrideSlot(Component::timeline, Slot::completion, Style::silver);
    c.overrideSlot(Component::pool, Slot::motion, Style::magic);
    c.overrideSlot(Component::pool, Slot::tasks, Style::silver);
    VERIFY(Components::decode(readJson(c.json().dump())) == c);
    auto& line = c[Component::timeline];
    VERIFY(line.resolve(Slot::motion, v.theme) == Style::academy);
    VERIFY(line.resolve(Slot::tasks, v.theme) == Style::clay);
    VERIFY(line.resolve(Slot::completion, v.theme) == Style::silver);
    v.theme = preset(Style::magic);
    VERIFY(line.resolve(Slot::motion, v.theme) == Style::magic);
    VERIFY(line.resolve(Slot::tasks, v.theme) == Style::clay);
    VERIFY(c[Component::menu].resolve(Slot::buttons, v.theme) == Style::magic);
    VERIFY(c[Component::pool].resolve(Slot::palette, v.theme) == Style::magic);
    VERIFY(c[Component::pool].resolve(Slot::tasks, v.theme) == Style::silver);
    rejected(Error::invalid, [&] { c.overrideSlot(Component::clock, Slot::tasks, Style::magic); });
    c.style(Component::pool, {});
    VERIFY(c[Component::pool].slots[int(Slot::motion)] == Style::magic &&
           !c[Component::pool].visualOverride());
    for (auto& h : l.hits) {
        auto b = l.physicalArea(h);
        Point p{b.midX(), b.midY()};
        VERIFY(l.hit(p).matches(h));
        auto logical = unmapPoint(p, componentFor(h), c);
        VERIFY(near(logical.x, h.area.midX()) && near(logical.y, h.area.midY()));
        if (h.kind == Action::task || h.kind == Action::check)
            VERIFY((Drag{data.front(), {}, l.taskPoint(p)}.target()) ==
                   (h.area.y >= poolTop ? Target::pool : Target::timeline));
    }
    VERIFY(l.hit({275, 28}).kind == Action::none);
    for (int minute = 0; minute <= 1435; minute += 5) {
        auto point = mapBox({40, float(positionAt(minute, first, last)), 0, 0}, Component::timeline, c);
        Drag drag{data.back(), {}, l.taskPoint({point.x, point.y})};
        VERIFY(drag.minute() == minute);
        drag.magnify();
        VERIFY(drag.drop()->minute == minute);
    }
    auto normal = render(l, v);
    v.drag = Drag{data.back(), {}, {53, 333}};
    auto ghost = render(l, v);
    auto panelCount = [&](const Scene& scene) {
        return std::count_if(scene.items.begin(), scene.items.end(), [&](const Primitive& p) {
            return p.shape == Shape::box && !p.stroke && p.box.x == line.box.x && p.box.w == line.box.w &&
                   p.box.y == line.box.y && p.box.h == line.box.h;
        });
    };
    VERIFY(panelCount(normal) == 1 && panelCount(ghost) == 1);
    v.drag.reset();
    v.editing = true;
    chinese = true;
    auto choices = {Component::notice, Component::timedPage, Component::poolPage};
    for (auto id : choices) {
        v.selected = id;
        auto scene = render(l, v);
        VERIFY(!l.shown(id) && scene.items.size() > normal.items.size());
    }
    for (int i = 0; i < componentCount; ++i) {
        auto name = componentTitle(static_cast<Component>(i));
        VERIFY(tr(name) != name);
    }
    chinese = false;
    v.editing = false;
    v.selected.reset();
    auto after = render(l, v);
    VERIFY(after.items.size() == normal.items.size());
    auto notice = arrange(data, 0, 0, true, true);
    notice.components.place(Component::notice, {14, 290, 300, 57});
    VERIFY(notice.hit({160, 315}).kind == Action::alert);
    VERIFY(notice.hit({42, 114}).kind == Action::none);
    VERIFY(Drag{data.back(), {}, notice.taskPoint({160, 315})}.target() == Target::outside);
    std::cout << "PASS Style inheritance, slot isolation, mapped controls, 288 minute steps, ghost "
                 "painting and Chinese labels\n";
}
} // namespace
int main() try {
    geometry();
    interaction();
    revisions();
    migration();
    accessibility();
    renderAndHit();
    std::cout << "PASS 6 editor groups, " << checks << " assertions\n";
    return 0;
} catch (const std::exception& e) {
    std::cerr << e.what() << '\n';
    return 1;
}
