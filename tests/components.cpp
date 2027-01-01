#include "core/theme.hpp"
#include "ui/access.hpp"
#include <algorithm>
#include <cmath>
#include <iostream>

using namespace aria;
using namespace aria::ui;
namespace {
int checks = 0, groups = 0;
void expect(bool valid, const char* expression, int line) {
    ++checks;
    if (!valid)
        throw std::runtime_error("Components line " + std::to_string(line) + " failed: " + expression);
}
#define VERIFY(statement) expect(bool(statement), #statement, __LINE__)
template <class F> void rejects(F operation) {
    try {
        operation();
    } catch (const Failure&) {
        ++checks;
        return;
    }
    throw std::runtime_error("Unsafe input accepted");
}
void pass(const char* label) {
    ++groups;
    std::cout << "PASS " << label << std::endl;
}
struct TempFolder {
    fs::path root = fs::temp_directory_path() / ("aria-test-" + makeId());
    TempFolder() { fs::create_directory(root); }
    ~TempFolder() {
        std::error_code ec;
        fs::remove_all(root, ec);
    }
};
void reminders() {
    VERIFY(wakeDelay(12456, {}, false, false, false) == 0);
    VERIFY(wakeDelay(12456, {}, false, true, false) == 0);
    VERIFY(wakeDelay(12456, {}, true, false, false) == 47564);
    VERIFY(wakeDelay(12456, {}, true, true, false) == 564);
    VERIFY(wakeDelay(12456, 15, true, false, false) == 2584);
    VERIFY(wakeDelay(12456, 15, false, true, false) == 2584);
    VERIFY(wakeDelay(12456, 10, false, false, false) == 50);
    VERIFY(wakeDelay(12456, {}, false, false, true) == 50);
    VERIFY(wakeDelay(12456, 400000, false, false, false) == 86400000);
    VERIFY(wakeDelay(59999, {}, true, false, false) == 30);
    VERIFY(wakeDelay(12456, {}, false, false, true, 4000) == 4000);
    VERIFY(wakeDelay(12456, 15, false, false, true, 4000) == 2584);
    VERIFY(wakeDelay(12456, {}, true, true, true, 4000) == 564);
    VERIFY(wakeDelay(12456, {}, false, false, false, 4000) == 0);
    pass("Single wake timer, active focus, tucked clock suspension, overdue and deferred events");
    TempFolder temp;
    Store first(temp.root), second(temp.root);
    std::string day = "2031-11-05";
    const auto at = *resolve(day, 540);
    auto loaded = first.update([&](Plan& p) {
        p.add("Keep", day, 540, at - 2);
        p.add("Move", day, 540, at - 2);
        p.add("Finish", day, 540, at - 2);
        p.add("Remove", day, 540, at - 2);
    });
    std::vector<Task> due;
    first.update([&](Plan& p) { due = p.pending(at); });
    VERIFY(due.size() == 4);
    second.update([&](Plan& p) {
        Change c;
        c.minute = 545;
        p.edit(loaded.tasks[1].id, 1, c, at);
        c = {};
        c.done = true;
        p.edit(loaded.tasks[2].id, 1, c, at);
        p.erase(loaded.tasks[3].id, 1);
    });
    auto blocked = first.read();
    VERIFY(blocked.tasks[0].notice == Notice::deferred);
    VERIFY(blocked.tasks[1].notice == Notice::armed);
    VERIFY(blocked.tasks[2].notice == Notice::consumed);
    VERIFY(blocked.tasks.size() == 3);
    auto unblocked = second.read();
    auto batch = unblocked.pending(at + 30);
    VERIFY(batch.size() == 1 && batch.front().title == "Keep");
    second.update([&](Plan& p) { p.acknowledge(batch); });
    unblocked = first.read();
    VERIFY(unblocked.pending(at + 31).empty());
    VERIFY(unblocked.pending(at + 300).size() == 1);
    pass("Intervening edits, durable deferral and one acknowledged batch");
}
void packs() {
    TempFolder tmp;
    auto manifest = tmp.root / "pack.json";
    Object fields{
        {"format", 1}, {"name", "Example"}, {"companions", Array{"Lumen", "Pip", "Sorrel", "Nova"}}};
    saveText(manifest, Json(fields).dump());
    rejects([&] { loadPack(tmp.root); });
    for (int i = 1; i <= 4; i++)
        fs::copy_file("assets/friend" + std::to_string(i) + ".png",
                      tmp.root / (std::to_string(i) + ".png"));
    auto pack = loadPack(tmp.root);
    VERIFY(pack.name == "Example" && pack.companions[0] == "Lumen");
    rejects([&] { pack.sprite(-1); });
    rejects([&] { pack.sprite(4); });
    const auto bytes = readText(pack.sprite(0));
    for (const auto& text : {bytes.substr(0, 40), bytes + "after image", std::string(65537, 'z'),
                             readText("assets/academy.png"), std::string("not a PNG")}) {
        saveText(pack.sprite(0), text);
        rejects([&] { loadPack(tmp.root); });
    }
    auto broken = bytes;
    broken[broken.size() / 2] ^= 1;
    saveText(pack.sprite(0), broken);
    rejects([&] { loadPack(tmp.root); });
    saveText(pack.sprite(0), bytes);
    fields["file"] = "../unsafe";
    saveText(manifest, Json(fields).dump());
    rejects([&] { loadPack(tmp.root); });
    fields.erase("file");
    fields["companions"] = Array{"First", "Second", "Third", "bad\nlabel"};
    saveText(manifest, Json(fields).dump());
    rejects([&] { loadPack(tmp.root); });
    pass("Local portraits, required files, PNG structure, size cap, CRC, fixed paths and manifest "
         "rejection");
}
void accessibility() {
    View v;
    v.theme = preset(Style::clay);
    v.day = "2030-05-12";
    v.clock = "08:25";
    v.weather = "Set weather";
    v.focus = true;
    v.elapsed = "00:11:20";
    v.alert = "Study";
    std::vector<Task> data{{"one", 1, "Read novel", v.day, 480, true}, {"two", 1, "Walk", v.day, {}}};
    auto l = arrange(data, 0, 0, false, true);
    VERIFY(l.region(Action::focus).w == 0 && l.region(Action::history).w == 0);
    VERIFY(l.hit({42, 114}).kind == Action::alert);
    VERIFY(describe(l, l.hit({42, 114}), v).name.find("Study") != std::string::npos);
    v.alert.clear();
    l = arrange(data, 0, 0, false, false);
    for (auto& hit : l.hits) {
        auto spoken = describe(l, hit, v);
        VERIFY(!spoken.name.empty());
        if (hit.kind == Action::check && hit.id == "one")
            VERIFY(spoken.toggle && spoken.checked && spoken.name.find("08:00") != std::string::npos);
        if (hit.kind == Action::task && hit.id == "two")
            VERIFY(!spoken.toggle && spoken.name.find("task pool") != std::string::npos);
        if (hit.kind == Action::focus)
            VERIFY(spoken.toggle && spoken.checked && spoken.name.find("00:11:20") != std::string::npos);
    }
    v.contrast = Contrast{0, 0xffffff, 0xffff00, 0};
    v.showYear = true;
    auto scene = render(l, v);
    VERIFY(std::none_of(scene.items.begin(), scene.items.end(),
                        [](const auto& p) { return p.shape == Shape::image; }));
    VERIFY(std::any_of(scene.items.begin(), scene.items.end(),
                       [](const auto& p) { return p.value == "May 12, 2030"; }));
    VERIFY(std::all_of(scene.items.begin(), scene.items.end(), [](const auto& p) {
        return p.shape != Shape::text || p.color == 0 || p.color == 0xffffff;
    }));
    pass("Accessible actions, hidden controls, task status, date year and high contrast system colors");
}
void combinations() {
    View v;
    v.day = "2026-12-28";
    v.clock = "12:45";
    v.weather = "Set weather";
    const std::vector<Task> tasks{{"one", 1, "Read novel", v.day, 540, true},
                                  {"two", 1, "Walk", v.day, {}}};
    auto l = arrange(tasks, 0, 0, false, false);
    for (int bits = 0; bits < (1 << (2 * slotCount)); ++bits) {
        Theme theme;
        for (int j = 0; j < slotCount; ++j)
            theme.set(Slot(j), Style((bits >> (2 * j)) & 3));
        v.theme = decodeTheme(themeJson(theme));
        auto scene = render(l, v);
        bool label = false, scheduled = false, unscheduled = false, valid = true;
        for (const auto& op : scene.items) {
            if (op.shape == Shape::text) {
                label |= op.value == "09:00";
                scheduled |= op.value == "Read novel";
                unscheduled |= op.value == "Walk";
            }
            auto b = op.box;
            valid &= std::isfinite(b.x + b.w + b.y + b.h) && b.x >= 0 && b.y >= 0 &&
                     b.x + b.w <= width + .01f && b.y + b.h <= height + .01f &&
                     (op.shape == Shape::line || (b.w > 0 && b.h > 0));
        }
        VERIFY(label && scheduled && unscheduled && valid && v.theme.slots == theme.slots);
    }
    VERIFY(tasks.front().done && tasks.front().minute == 540 && !tasks.back().minute);
    pass("All 16,384 combinations preserve titles, time, task semantics and drawing bounds");
    v.theme = preset(Style::academy);
    v.companion = "pack1";
    v.customCompanion = true;
    v.effect = {"companion", .5f};
    auto portraitY = [](const Scene& scene) {
        for (auto& p : scene.items)
            if (p.shape == Shape::image && p.value != "academy")
                return p.box.y;
        return -1.f;
    };
    auto layout = arrange(tasks, 0, 0, true, false);
    VERIFY(portraitY(render(layout, v)) == layout.region(Action::companion).y);
    v.companion = "friend1";
    v.customCompanion = false;
    VERIFY(portraitY(render(layout, v)) < layout.region(Action::companion).y);
    v.reduced = true;
    VERIFY(portraitY(render(layout, v)) == layout.region(Action::companion).y);
    Effect effect{"two", .07f};
    VERIFY(effect.xScale(Style::clay) > 1 && effect.yScale(Style::clay) < 1);
    effect.dragging = true;
    VERIFY(effect.xScale(Style::clay) > 1 && effect.yScale(Style::clay) < 1);
    VERIFY(effect.xScale(Style::silver) == 1 && effect.yScale(Style::silver) == 1);
    pass("Static optional sprites, public selection motion, reduced motion and clay response");
}
void moduleLayout() {
    Components config;
    VERIFY(!config.customized());
    VERIFY(Components::decode(config.json()).json() == config.json());
    auto global = preset(Style::academy);
    config.place(Component::clock, {178, 162, 190, 58});
    config.style(Component::clock, 2);
    config.place(Component::timeline, {8, 300, 190, 374});
    config.place(Component::pool, {206, 300, 170, 150});
    VERIFY(config.customized());
    VERIFY(Components::decode(config.json()).json() == config.json());
    auto b = constrainGeometry(Component::weather, {-20, 900, 1, 1});
    VERIFY(b.x == 0 && b.y + b.h <= 684.001f && b.w >= 165*.45f);
    rejects([&] { config.style(Component::pool, 4); });
    rejects([&] { config.place(Component::pool, {0, 0, NAN, 10}); });
    rejects([&] { Components::decode(Object{{"format", 2}}); });
    auto view = View{};
    view.theme = global; view.clock = "08:25"; view.day = "2030-05-12"; view.weather = "Clear";
    Task a; a.id = "timed"; a.title = "Timed task"; a.day = view.day; a.minute = 750;
    Task p = a; p.id = "pool"; p.title = "Pool task"; p.minute.reset();
    auto layout = arrange({a,p},0,0,false,false);
    layout.components = config;
    for (const auto& hit : layout.hits) {
        if (hit.kind != Action::task && hit.kind != Action::check) continue;
        auto b = layout.physicalArea(hit);
        auto pointer = Point{b.x + b.w * (hit.kind == Action::check ? .5f : .8f), b.midY()};
        VERIFY(layout.hit(pointer).matches(hit));
        auto target = layout.taskPoint(pointer);
        VERIFY((Drag{a,{},target}.target()) == (hit.id == "timed" ? Target::timeline : Target::pool));
    }
    auto timeline = config[Component::timeline].box;
    auto bottom = layout.taskPoint({timeline.x + 20, timeline.y + timeline.h - 2});
    VERIFY((Drag{p,{},bottom}.minute()) == 1435);
    auto scene = render(layout, view);
    auto found = false;
    for (auto& primitive : scene.items) {
        if (primitive.value == "08:25" && primitive.shape == Shape::text) {
            VERIFY(primitive.box.x >= 178 && primitive.box.y >= 162);
            found = true;
        }
    }
    VERIFY(found);
    VERIFY(view.theme.slots == global.slots);
    view.editing = true; view.selected = Component::timeline;
    auto editor = render(layout, view);
    VERIFY(editor.items.size() > scene.items.size());
    VERIFY(std::any_of(editor.items.begin(),editor.items.end(),[](auto& p){return p.value == "Done";}));
    config.reset(Component::clock);
    VERIFY(!config[Component::clock].preset);
    TempFolder tmp;
    Store store(tmp.root);
    VERIFY(store.readLayout().revision == 0);
    auto first = store.updateLayout(0, config);
    VERIFY(first.revision == 1 && store.readLayout().components.json() == config.json());
    rejects([&] { store.updateLayout(0, Components{}); });
    VERIFY(store.updateLayout(1, config).revision == 1);
    VERIFY(store.updateLayout(1, Components{}).revision == 2);
    pass("Independent component geometry, appearance, mapped hit/drop targets, editor and revisioned storage");
}
} // namespace
int main() try {
    reminders();
    packs();
    accessibility();
    combinations();
    moduleLayout();
    std::cout << "PASS " << groups << " groups, " << checks << " assertions\n";
    return 0;
} catch (const std::exception& e) {
    std::cerr << e.what() << '\n';
    return 1;
}
