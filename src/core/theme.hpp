#pragma once
#include "weather.hpp"
#include "components.hpp"
#include <array>

namespace aria {
enum class Style { academy, magic, clay, silver };
enum class Slot { palette, backdrop, buttons, timeline, tasks, completion, motion, count };
constexpr int styleCount = 4;
constexpr int slotCount = static_cast<int>(Slot::count);
struct Theme {
    std::string name = "Orbital Academy";
    std::array<Style, slotCount> slots{};
    Style operator[](Slot slot) const { return slots.at(static_cast<size_t>(slot)); }
    void set(Slot slot, Style style);
};
std::string presetId(Style style);
std::string slotName(Slot slot);
std::string variant(Slot slot, Style style);
Theme preset(Style style);
Theme decodeTheme(const Json& row);
Json themeJson(const Theme& theme);
std::array<Theme, 4> loadThemes(const fs::path& themes);
struct Pack {
    std::string name;
    std::array<std::string, 4> companions;
    fs::path folder;
    fs::path sprite(int index) const;
};
Pack loadPack(const fs::path& folder);

struct Preferences {
    Theme theme;
    Components components;
    int mode = 0, language = 0, dockWidth = 384;
    bool rightDock = true;
    bool reduceMotion = false;
    int companion = 0;
    Anchor anchor;
    Weather weather;
};
Json preferencesJson(const Preferences& prefs);
Preferences readPreferences(const Json& row);
} // namespace aria
