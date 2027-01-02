#include "locale/text.hpp"
#include "core/store.hpp"
#include "core/theme.hpp"
#include "ui/scene.hpp"
#include <algorithm>
#include <cmath>
#include <cstdlib>
#include <iostream>
#include <set>

using namespace aria;
using namespace aria::ui;
namespace {
// Simulate the host's successful presentation only when allowed.
std::vector<Task> deliver(Plan& p, Seconds at, bool blocked) {
    auto pending = p.pending(at);
    if (blocked)
        return {};
    p.acknowledge(pending);
    return pending;
}
int checks = 0, groups = 0;
void expect(bool good, const char* expr, int line) {
    ++checks;
    if (!good)
        throw std::runtime_error("Line " + std::to_string(line) + " failed: " + expr);
}
#define VERIFY(x) expect(static_cast<bool>(x), #x, __LINE__)
template <class F> void fails(F fn, Error code = Error::invalid) {
    try {
        fn();
    } catch (const Failure& e) {
        VERIFY(e.code == code);
        return;
    }
    throw std::runtime_error("Operation unexpectedly succeeded");
}
void pass(const char* name) {
    ++groups;
    std::cout << "PASS " << name << std::endl;
}
void zone(const char* name) {
#ifdef _WIN32
    _putenv_s("TZ", name);
    _tzset();
#else
    setenv("TZ", name, 1);
    tzset();
#endif
}
std::string day = "2030-06-15";
void calendar() {
    zone("UTC0");
    VERIFY(validDay("2024-02-29"));
    VERIFY(!validDay("2100-02-29"));
    VERIFY(!validDay("2024-0x-30"));
    VERIFY(!validDay("2024-04-31"));
    VERIFY(nextDay("2024-02-29", 1) == "2024-03-01");
    VERIFY(nextDay("2026-01-01", -1) == "2025-12-31");
    VERIFY(weekDate("2026-12-28") == "Mon, Dec 28");
    VERIFY(hhmm(0) == "00:00" && parseTime("23:55") == 1435);
    for (auto s : {"24:00", "-1:00", "13:59", "08:01", "8:00", "12:00x", "12:60", "09 00"})
        fails([&] { parseTime(s); });
    pass("Calendar boundaries and strict five-minute input");
    for (auto host : {"UTC0", "America/New_York", "Asia/Tokyo", "Pacific/Honolulu"}) {
        zone(host);
        VERIFY(dayAt(1704038399) == "2023-12-31");
        VERIFY(dayAt(1704038400) == "2024-01-01");
        VERIFY(resolve("2024-01-01", 0) == 1704038400);
        VERIFY(appTime(1704038400).tm_hour == 0 && appTime(1704038400).tm_min == 0);
        VERIFY(resolve("2026-03-09", 0) - resolve("2026-03-08", 0) == 86400);
        VERIFY(resolve("2026-11-02", 0) - resolve("2026-11-01", 0) == 86400);
        for (auto date : {"1971-01-01", "2000-02-29", "2026-03-08", "2026-11-01", "2100-03-01",
                          "2400-02-29", "2999-12-31"}) {
            for (int m = 0; m < 1440; m += 5) {
                auto t = resolve(date, m);
                auto local = appTime(t);
                VERIFY(dayAt(t) == date && local.tm_hour * 60 + local.tm_min == m);
            }
        }
        for (auto date : {"2026-03-08", "2026-11-01"}) {
            const int minute = 150;
            auto start = resolve(date, minute);
            Plan p;
            p.add("Civil time", date, minute, start - 70);
            VERIFY(p.nextDue() == start && deliver(p, start - 1, false).empty());
            VERIFY(deliver(p, start, false).size() == 1);
            VERIFY(deliver(p, start + 3600, false).empty());
        }
    }
    zone("UTC0");
    fails([] { appTime(INT64_MAX); });
    fails([] { resolve("2026-02-29", 0); });
    pass("Fixed Beijing days, leap centuries, host DST and single delivery across four host zones");
}
void model() {
    const auto at = resolve(day, 480);
    Plan p;
    auto t = p.add("  Sketch  ", day, {}, at);
    VERIFY(validId(t.id) && t.title == "Sketch" && !t.minute && !t.done);
    Change c;
    c.minute = 540;
    t = p.edit(t.id, t.revision, c, at);
    VERIFY(t.minute == 540 && t.revision == 2 && p.nextDue() == at + 3600);
    c.minute = 600;
    fails([&] { p.edit(t.id, 1, c, at); }, Error::conflict);
    t = p.edit(t.id, 2, c, at);
    VERIFY(p.nextDue() == at + 7200);
    c.done = true;
    t = p.edit(t.id, t.revision, c, at);
    VERIFY(t.done && t.minute == 600 && !p.nextDue());
    c.minute = -1;
    t = p.edit(t.id, t.revision, c, at);
    VERIFY(t.done && !t.minute);
    c.done = false;
    t = p.edit(t.id, t.revision, c, at);
    VERIFY(!t.done && !t.minute);
    auto raw = planJson(p).dump();
    auto q = decodePlan(readJson(raw));
    VERIFY(planJson(q).dump() == raw);
    q.erase(t.id, t.revision);
    fails([&] { q.get(t.id); }, Error::missing);
    VERIFY(q.tasks.empty());
    pass("Create, edit, reschedule, complete, return to pool, round-trip and delete");
    fails([&] { p.add(" ", "2026-03-01", {}, at); });
    fails([&] { p.add(std::string(161, 'x'), day, {}, at); });
    fails([&] { p.add("Broken\xC0\x80", day, {}, at); });
    fails([&] { p.add("\xED\xA0\x80", day, {}, at); });
    fails([&] { p.add("Broken", day, 1440, at); });
    fails([] { readJson(R"({"a":1,"a":2})"); }, Error::storage);
    fails([] { readJson(std::string(51, '[') + std::string(51, ']')); }, Error::storage);
    fails([] { decodePlan(readJson("{}")); }, Error::storage);
    p.tasks.push_back(t);
    fails([&] { check(p); });
    pass("Malformed text, dates, ranges, IDs, duplicate JSON keys and nesting bounds");
    Plan f;
    f.start(at);
    VERIFY(f.elapsed(at - 3600) == 0 && f.elapsed(at + 3601) == 3601);
    fails([&] { f.start(at); }, Error::conflict);
    f = decodePlan(planJson(f));
    auto session = f.stop(at + 90061);
    VERIFY(session.end - session.start == 90061 && elapsedText(90061) == "25:01:01");
    VERIFY(!f.since && f.history.size() == 1 && f.elapsed(at + 100000) == 0);
    f.start(at + 10);
    VERIFY(f.stop(at).end == at + 10);
    fails([&] { f.stop(at); }, Error::conflict);
    VERIFY(decodePlan(planJson(f)).history.size() == 2);
    pass("Opt-in focus, restart, midnight, elapsed records and wall-clock rollback");
}
void reminders() {
    const auto at = resolve(day, 600);
    Plan p;
    auto firstTask = p.add("One", day, 600, at - 60);
    p.add("Two", day, 600, at - 60);
    VERIFY(deliver(p, at - 1, false).empty());
    VERIFY(deliver(p, at, true).empty());
    VERIFY(p.tasks[0].notice == Notice::deferred);
    auto waiting = planJson(p);
    VERIFY(deliver(p, at + 10, true).empty() && planJson(p) == waiting);
    p = decodePlan(waiting);
    VERIFY(deliver(p, at + 16 * 3600, false).size() == 2);
    VERIFY(deliver(p, at + 16 * 3600 + 2, false).empty());
    VERIFY(p.get(firstTask.id).revision == 1);
    p = decodePlan(planJson(p));
    VERIFY(deliver(p, at, false).empty());
    pass("On-time batch, durable pending starts, dedup after restart and clock rollback");
    Plan q;
    for (int n = 0; n < 4; ++n)
        q.add("Study", day, 600, at - 2);
    deliver(q, at, true);
    auto ids = q.tasks;
    Change c;
    c.done = true;
    q.edit(ids[0].id, 1, c, at);
    q.erase(ids[1].id, 1);
    c = {};
    c.minute = -1;
    q.edit(ids[2].id, 1, c, at);
    c.minute = 605;
    auto next = q.edit(ids[3].id, 1, c, at);
    VERIFY(deliver(q, at + 1, false).empty());
    VERIFY(q.nextDue() == at + 300);
    VERIFY(deliver(q, at + 300, false).size() == 1);
    c = {};
    c.title = "New title";
    q.edit(next.id, 2, c, at + 300);
    VERIFY(deliver(q, at + 300, false).empty());
    c = {};
    c.done = false;
    q.edit(ids[0].id, 2, c, at + 10);
    VERIFY(deliver(q, at + 11, false).empty());
    pass("Delete, complete, reopen, unschedule, retitle and move while deferred");
    Plan night;
    auto midnight = resolve(day, 0);
    night.add("Yesterday", nextDay(day, -1), 1435, midnight - 3600);
    night.add("Today", day, 0, midnight - 3600);
    VERIFY(deliver(night, midnight + 60, false).size() == 2);
    night.add("Expiry", day, 60, midnight);
    VERIFY(deliver(night, midnight + 14 * 3600, false).empty());
    night.add("Historical", day, 0, midnight + 60);
    night.add("This minute", day, 5, midnight + 359);
    VERIFY(deliver(night, midnight + 359, false).size() == 1);
    VERIFY(!night.nextDue());
    pass("Sleep catch-up, midnight group, 12-hour expiry and historical entries");
}
void interaction() {
    VERIFY(minuteAt(-100, first, last) == 0);
    VERIFY(minuteAt(999, first, last) == 1435);
    fails([] { minuteAt(1, 3, 3); });
    for (int n = 0; n < 1440; n += 5) {
        VERIFY(minuteAt(positionAt(n, first, last), first, last) == n);
        VERIFY(parseTime(hhmm(n)) == n);
    }
    for (int y = first - 100; y < last + 100; ++y) {
        auto n = minuteAt(y, first, last);
        VERIFY(n >= 0 && n <= 1435 && n % 5 == 0);
    }
    Plan p;
    auto t = p.add("Move", day, {}, 1);
    Drag drag{t, {200, 600}, {48, first}};
    VERIFY(drag.target() == Target::timeline && drag.drop()->minute == 0);
    drag.point = {200, last};
    VERIFY(drag.drop()->minute == 1435);
    drag.point = {200, 140};
    VERIFY(!drag.drop());
    drag.point = {200, 600};
    VERIFY(!drag.drop());
    t.minute = 615;
    drag = {t, {220, 400}, {220, 400}};
    VERIFY(drag.minute() == 615);
    drag.point = {220, first};
    VERIFY(drag.minute() == 0);
    drag.point = {220, last};
    VERIFY(drag.minute() == 1435);
    drag.point = {220, 600};
    VERIFY(drag.drop()->minute == -1);
    drag = {Task{}, {200, 600}, {175, 378}};
    int center = drag.minute();
    drag.magnify();
    VERIFY(drag.minute() == center);
    drag.point.y += 10;
    VERIFY(drag.minute() == center + 5);
    for (int y = first; y <= last; ++y) {
        Drag lens{Task{}, {200, 600}, {175, float(y)}};
        auto original = lens.minute();
        lens.magnify();
        VERIFY(lens.minute() == original);
        int previous = 0;
        for (int i = first; i <= last; ++i) {
            lens.point.y = float(i);
            auto m = lens.minute();
            VERIFY(m >= previous && m % 5 == 0 && m <= 1435);
            previous = m;
        }
        VERIFY(previous == 1435);
    }
    for (float scale : {1.f, 1.25f, 1.5f, 2.f}) {
        for (int y = first; y <= last; y += 3) {
            Drag offset{t, {190, float(y)}, {170, std::round(y * scale) / scale}};
            auto grabbed = offset.minute();
            offset.magnify();
            VERIFY(offset.minute() == grabbed);
            VERIFY(offset.drop()->minute == grabbed);
            offset.point.x = -1;
            VERIFY(!offset.drop());
        }
    }
    auto hit = arrange({t}, 0, 0, false, false);
    VERIFY(hit.hit({38, hit.rows.front().box.midY()}).id == t.id);
    Preferences settings;
    settings.mode = 2;
    settings.language = 2;
    settings.dockWidth = 448;
    settings.rightDock = false;
    auto round = readPreferences(preferencesJson(settings));
    VERIFY(round.mode == 2 && round.language == 2 && round.dockWidth == 448 && !round.rightDock);
    auto legacy = preferencesJson(settings).object_items();
    for (auto key : {"mode", "language", "dockWidth", "rightDock"})
        legacy.erase(key);
    auto old = readPreferences(legacy);
    VERIFY(old.mode == 0 && old.language == 0 && old.dockWidth == 384);
    chinese = true;
    VERIFY(tr("Focus") != "Focus" && localWeather("18  Clear") != "18  Clear");
    chinese = false;
    pass("Lens continuity, endpoint bounds, time hit, localization and preference upgrade");
    pass("Every five-minute point, clamping, card re-grab, return target and cancel");
    for (int n = 0; n < 11; ++n)
        p.add("Same time", day, 1435, 1);
    for (int n = 0; n < 8; ++n)
        p.add("Loose", day, {}, 1);
    auto layout = arrange(p.tasks, 0, 0, true, false);
    VERIFY(layout.timedPages() == 2 && layout.poolPages() == 3 && layout.rows.size() == 11);
    float edge = 0;
    for (auto& row : layout.rows) {
        VERIFY(row.box.y >= edge);
        VERIFY(row.box.y + row.box.h < height);
        if (row.task.minute) {
            VERIFY(row.tick == last);
            edge = row.box.y + row.box.h;
        }
        auto hit = layout.hit({row.box.midX(), row.box.midY()});
        VERIFY(hit.kind == Action::task && hit.id == row.task.id);
        VERIFY(layout.hit({row.box.x + 17, row.box.midY()}).kind == Action::check);
    }
    layout = arrange(p.tasks, 50, 60, false, false);
    VERIFY(layout.rows.size() == 5 && layout.poolPage == 2 && layout.timedPage == 1);
    pass("Identical start stacking, nonoverlap, pagination and check hit targets");
    Area monitor{-1920, 34, 1920, 1046};
    Area window{-1710, 68, 576, 1026};
    auto a = remember("Second", monitor, window, Edge::right);
    auto restore = place(a, monitor, 576, 1026);
    VERIFY(restore.x == window.x && restore.y == 54);
    auto primary = place(a, {0, 0, 320, 480}, 576, 1026);
    VERIFY(primary.x == 0 && primary.y == 0 && primary.w == 320 && primary.h == 480);
    VERIFY(tuckEdge({-1930, 0, 384, 684}, monitor, 15) == Edge::none);
    VERIFY(tuckEdge({-1940, 0, 384, 684}, monitor, 15) == Edge::left);
    VERIFY(tuckEdge({-300, 0, 384, 684}, monitor, 15) == Edge::right);
    pass("Negative monitor origins, work-area clamp, DPI resize and tuck thresholds");
}
void weather() {
    Seconds t = 1800000000;
    int calls = 0;
    Fetch mock = [&](Service s, const std::string& path) -> std::string {
        ++calls;
        if (s == Service::cities) {
            VERIFY(path.find("Sample%20%26%20town") != std::string::npos);
            return R"({"results":[{"name":"Sample","latitude":60.14132,"longitude":-18.987,"country_code":"IS"}]})";
        }
        VERIFY(path.find("latitude=60.1&longitude=-19.0") != std::string::npos);
        return R"({"current_units":{"time":"unixtime","temperature_2m":"\u00b0C"},"current":{"time":1799999900,"temperature_2m":12.6,"weather_code":2}})";
    };
    VERIFY(!Weather{}.ready(t));
    auto w = updateWeather(manualWeather("Sample & town"), t, mock);
    VERIFY(w.reading && w.reading->celsius == 13 && w.reading->code == 2 && calls == 2);
    VERIFY(!w.ready(t + 1000) && w.ready(t + 1800) && !w.ready(t + 59, true));
    VERIFY(updateWeather(w, t + 3, mock).fetched == t && calls == 2);
    w = readWeather(weatherJson(w));
    VERIFY(w.place->latitude == 60.1 && w.place->longitude == -19);
    VERIFY(w.detail(t).find("Updated") != std::string::npos);
    auto failed = updateWeather(w, t + 1800, [](Service, const std::string&) -> std::string {
        throw std::runtime_error("Network down");
    });
    VERIFY(failed.error == "Offline" && failed.reading->celsius == 13 && failed.fetched == t);
    VERIFY(!failed.ready(t + 1880) && failed.ready(t + 2700));
    VERIFY(failed.summary(t + 1801).find("Offline") != std::string::npos);
    auto absent =
        updateWeather(manualWeather("Nowhere"), t, [](Service, const std::string&) { return "{}"; });
    VERIFY(absent.error == "City not found" && !absent.reading);
    VERIFY(updateWeather(w, t + 1800, [](Service, const std::string&) { return "[bad"; }).error ==
           "Offline");
    VERIFY(updateWeather(w, t + 7000, mock).error == "Offline");
    VERIFY(w.summary(t + 7000).find("Cached") != std::string::npos);
    fails([] { coarse(92, 0, "Sample"); });
    fails([] { manualWeather("  "); });
    pass("Mock weather, encoded geocoding, coarse cache, throttling, offline, stale and malformed "
         "responses");
}
void visual() {
    auto themes = loadThemes("themes");
    Preferences prefs;
    prefs.anchor = {"Display B", .45, .65, Edge::left};
    prefs.theme = themes[0];
    prefs.companion = 2;
    prefs.reduceMotion = true;
    auto loaded = readPreferences(readJson(preferencesJson(prefs).dump()));
    VERIFY(loaded.anchor.edge == Edge::left && loaded.anchor.x == .45 && loaded.companion == 2 &&
           loaded.reduceMotion);
    for (int j = 0; j < styleCount; ++j)
        VERIFY(themeJson(preset(static_cast<Style>(j))) == themeJson(themes[j]));
    for (int i = 0; i < slotCount; ++i) {
        auto theme = themes[0];
        auto slot = static_cast<Slot>(i);
        theme.set(slot, Style::clay);
        auto after = decodeTheme(themeJson(theme));
        for (int n = 0; n < slotCount; ++n)
            VERIFY(after.slots[n] == (n == i ? Style::clay : Style::academy));
    }
    Object invalid = themeJson(themes[0]).object_items();
    invalid["buttons"] = "../script";
    fails([&] { decodeTheme(invalid); });
    invalid["script"] = "run";
    fails([&] { decodeTheme(invalid); });
    pass("Preference persistence and isolated, allowlisted substitution across seven slots");
    View v;
    v.day = day;
    v.clock = "11:37";
    v.weather = "Set weather";
    auto empty = arrange({}, 0, 0, false, false);
    auto noTasks = render(empty, v);
    for (auto& op : noTasks.items)
        if (op.shape == Shape::text)
            VERIFY(op.value.find(':') == std::string::npos);
    Plan p;
    auto task = p.add("Test", day, 615, 1);
    auto l = arrange(p.tasks, 0, 0, false, false);
    auto before = planJson(p);
    for (auto& theme : themes) {
        v.theme = theme;
        auto scene = render(l, v);
        VERIFY(std::any_of(scene.items.begin(), scene.items.end(),
                           [](auto& op) { return op.value == "10:15"; }));
        VERIFY(l.hit({320, 180}).kind == Action::add);
        VERIFY(planJson(p) == before);
    }
    v.drag = Drag{task, {210, 320}, {30, first}};
    auto scene = render(l, v);
    VERIFY(std::any_of(scene.items.begin(), scene.items.end(),
                       [](auto& op) { return op.value == "00:00" && op.box.x > axis; }));
    v.drag->point = {300, last};
    scene = render(l, v);
    VERIFY(std::any_of(scene.items.begin(), scene.items.end(),
                       [](auto& op) { return op.value == "23:55" && op.box.x < axis; }));
    VERIFY(planJson(p) == before);
    pass("Shared scene, empty track with no hour labels, four renderers and two-sided live previews");
}
} // namespace
int main() {
    try {
        calendar();
        model();
        reminders();
        interaction();
        weather();
        visual();
        std::cout << "PASS " << groups << " groups, " << checks << " assertions\n";
        return 0;
    } catch (const std::exception& e) {
        std::cerr << e.what() << '\n';
        return 1;
    }
}
