#pragma once
#include "ui/scene.hpp"
namespace aria::sample {
inline constexpr auto date = "2026-12-28";
inline std::vector<Task> tasks() {
    return {
        {"sample1", 1, "Morning pages", date, 445, true},  {"sample2", 1, "Finish sky study", date, 640},
        {"sample3", 1, "Return library books", date, 875}, {"sample4", 1, "Walk by the lake", date, 1090},
        {"sample5", 1, "Tea with Sam", date, {}},          {"sample6", 1, "Water plants", date, {}},
        {"sample7", 1, "Pick up film", date, {}},          {"sample8", 1, "Buy pears", date, {}}};
}
inline ui::View view(const Theme& theme) {
    ui::View v;
    v.theme = theme;
    v.day = date;
    v.today = true;
    v.clock = "10:24";
    Weather weather;
    weather.city = "Example";
    weather.reading = Reading{18, 0, 1800000000};
    v.weather = weather.summary(1800000200);
    v.elapsed = "00:17:36";
    if (theme[Slot::backdrop] == Style::academy)
        v.companion = "friend1";
    return v;
}
// Reuse the four shipped renderers and move the pool above the timeline.
inline Components editorLayout() {
    Components c;
    c.global = preset(Style::academy);
    c.place(Component::clock, {12, 8, 161, 54});
    c.place(Component::weather, {12, 65, 164, 32});
    c.place(Component::focus, {12, 103, 147, 40});
    c.place(Component::history, {164, 103, 41, 40});
    c.place(Component::pin, {239, 9, 40, 36});
    c.place(Component::tuck, {286, 9, 40, 36});
    c.place(Component::menu, {333, 9, 40, 36});
    c.place(Component::companion, {269, 52, 98, 98});
    c.place(Component::pool, {8, 212, 368, 124});
    c.place(Component::timeline, {8, 343, 368, 331});
    c.style(Component::clock, int(Style::silver));
    c.style(Component::pool, int(Style::clay));
    c.overrideSlot(Component::timeline, Slot::tasks, Style::clay);
    c.overrideSlot(Component::timeline, Slot::completion, Style::silver);
    c.overrideSlot(Component::timeline, Slot::motion, Style::silver);
    return c;
}
} // namespace aria::sample
