#include "style.hpp"

namespace aria {
namespace {
constexpr const char* names[] = {"Orbital Academy", "Midnight Spells", "Sugar Studio", "Silver Bureau"};
constexpr const char* keys[] = {"academy", "magic", "clay", "silver"};
constexpr const char* slots[] = {"palette", "backdrop",   "buttons", "timeline",
                                 "tasks",   "completion", "motion"};
constexpr const char* variants[][4] = {
    {"lagoon", "vellum", "peach", "ink"},    {"observatory", "library", "playroom", "city"},
    {"pixel", "brass", "candy", "engraved"}, {"orbit", "stars", "beads", "clues"},
    {"ticket", "scroll", "bubble", "file"},  {"strike", "seal", "press", "stamp"},
    {"glide", "spark", "spring", "quiet"}};
bool label(const std::string& text) {
    return safeText(text, 32) &&
           text.find_first_not_of("abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789 -'") ==
               std::string::npos;
}
} // namespace
void Theme::set(Slot slot, Style style) {
    require(static_cast<unsigned>(style) < styleCount, "Unknown style");
    slots.at(static_cast<size_t>(slot)) = style;
}
std::string presetId(Style style) {
    return keys[static_cast<int>(style)];
}
std::string slotName(Slot slot) {
    return slots[static_cast<int>(slot)];
}
std::string variant(Slot slot, Style style) {
    return variants[static_cast<int>(slot)][static_cast<int>(style)];
}
Slot slotByName(const std::string& name) {
    for (int i = 0; i < slotCount; ++i)
        if (slots[i] == name)
            return static_cast<Slot>(i);
    throw Failure(Error::invalid, "Unknown component slot");
}
Style variantByName(Slot slot, const std::string& name) {
    require(static_cast<unsigned>(slot) < slotCount, "Unknown component slot");
    for (int i = 0; i < styleCount; ++i)
        if (variants[int(slot)][i] == name)
            return static_cast<Style>(i);
    throw Failure(Error::invalid, "Unknown " + slotName(slot) + " renderer");
}
Style presetByName(const std::string& name) {
    for (int i = 0; i < styleCount; ++i)
        if (keys[i] == name)
            return static_cast<Style>(i);
    throw Failure(Error::invalid, "Unknown preset");
}
Theme preset(Style style) {
    Theme value;
    value.name = names[static_cast<int>(style)];
    value.slots.fill(style);
    return value;
}
Theme decodeTheme(const Json& row) {
    require(row.object_items().size() == slotCount + 2, "Unexpected manifest fields");
    require(row["format"] == Json(1) && label(row["name"].string_value()), "Invalid theme name or version");
    Theme theme;
    theme.name = row["name"].string_value();
    for (int i = 0; i < slotCount; ++i) {
        auto slot = static_cast<Slot>(i);
        theme.set(slot, variantByName(slot, row[slotName(slot)].string_value()));
    }
    return theme;
}
Json themeJson(const Theme& theme) {
    Object fields{{"format", 1}, {"name", theme.name}};
    for (int i = 0; i < slotCount; ++i) {
        auto slot = static_cast<Slot>(i);
        fields[slotName(slot)] = variant(slot, theme[slot]);
    }
    return fields;
}
} // namespace aria
