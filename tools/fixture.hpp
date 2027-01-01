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
} // namespace aria::sample
