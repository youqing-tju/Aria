#pragma once
#include "weather.hpp"
#include "style.hpp"
#include <array>

namespace aria {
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
