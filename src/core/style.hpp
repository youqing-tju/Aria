#pragma once
#include "store.hpp"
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
Slot slotByName(const std::string& name);
Style variantByName(Slot slot, const std::string& name);
Style presetByName(const std::string& name);
Theme preset(Style style);
Theme decodeTheme(const Json& row);
Json themeJson(const Theme& theme);
} // namespace aria
