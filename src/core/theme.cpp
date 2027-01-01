#include "theme.hpp"
#include <algorithm>
#include <cmath>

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
void knownKeys(const Json& row, std::initializer_list<const char*> known) {
    require(row.is_object() && known.size() == row.object_items().size(), "Unexpected manifest fields");
    for (auto field : known)
        require(row.object_items().count(field) != 0, "Missing manifest field");
}
bool label(const std::string& text) {
    return safeText(text, 32) &&
           text.find_first_not_of("abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789 -'") ==
               std::string::npos;
}
bool staticPortrait(std::string_view bytes) {
    // Bounded, noninterlaced RGBA. Only standard color and density metadata
    // is accepted. Animated frames, profiles and text chunks are unnecessary.
    constexpr char prefix[] = "\x89PNG\r\n\x1a\n\0\0\0\rIHDR\0\0\0\x30\0\0\0\x30\x08\x06\0\0\0";
    if (bytes.size() < 45 ||
        bytes.substr(0, sizeof(prefix) - 1) != std::string_view(prefix, sizeof(prefix) - 1))
        return false;
    auto read = [&](size_t pos) {
        uint32_t n = 0;
        for (unsigned j = 0; j < 4; ++j)
            n = (n << 8) | static_cast<unsigned char>(bytes[pos + j]);
        return n;
    };
    bool pixels = false;
    for (size_t i = 8; i + 12 <= bytes.size();) {
        size_t n = read(i);
        if (n > bytes.size() - i - 12)
            return false;
        auto tag = bytes.substr(i + 4, 4);
        uint32_t crc = 0xffffffffu;
        for (unsigned char b : bytes.substr(i + 4, n + 4)) {
            crc ^= b;
            for (int j = 0; j < 8; ++j)
                crc = (crc >> 1) ^ ((crc & 1) ? 0xedb88320u : 0u);
        }
        if ((crc ^ 0xffffffffu) != read(i + 8 + n))
            return false;
        if (tag == "IEND")
            return pixels && n == 0 && i + 12 == bytes.size();
        if (tag == "IDAT")
            pixels |= n > 0;
        else if (i != 8 && (pixels || !((tag == "pHYs" && n == 9) || (tag == "sRGB" && n == 1) ||
                                        (tag == "gAMA" && n == 4) || (tag == "cHRM" && n == 32))))
            return false;
        i += n + 12;
    }
    return false;
}
double fraction(const Json& j) {
    auto value = j.number_value();
    require(j.is_number() && value >= 0 && value <= 1, "Invalid placement");
    return value;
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
Theme preset(Style style) {
    Theme value;
    value.name = names[static_cast<int>(style)];
    value.slots.fill(style);
    return value;
}
Theme decodeTheme(const Json& row) {
    knownKeys(row, {"format", "name", "palette", "backdrop", "buttons", "timeline", "tasks", "completion",
                    "motion"});
    require(row["format"] == Json(1) && label(row["name"].string_value()), "Invalid theme name or version");
    Theme theme;
    theme.name = row["name"].string_value();
    for (int i = 0; i < slotCount; ++i) {
        auto slot = static_cast<Slot>(i);
        auto key = slotName(slot);
        bool found = false;
        for (int j = 0; j < styleCount; ++j) {
            auto style = static_cast<Style>(j);
            if (row[key].string_value() == variant(slot, style)) {
                theme.set(slot, style);
                found = true;
                break;
            }
        }
        require(found, "Unknown " + key + " renderer");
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
std::array<Theme, 4> loadThemes(const fs::path& root) {
    std::array<Theme, 4> result;
    for (int i = 0; i < 4; ++i)
        result[i] =
            decodeTheme(readJson(readText(root / (presetId(static_cast<Style>(i)) + ".json"), 4096)));
    return result;
}
fs::path Pack::sprite(int index) const {
    require(index >= 0 && index < 4, "Unknown companion");
    return folder / (std::to_string(index + 1) + ".png");
}
Pack loadPack(const fs::path& folder) {
    Pack pack;
    pack.folder = folder;
    auto row = readJson(readText(folder / "pack.json", 4096));
    knownKeys(row, {"format", "name", "companions"});
    require(row["format"] == Json(1) && label(row["name"].string_value()) &&
                row["companions"].array_items().size() == 4,
            "Invalid companion pack");
    pack.name = row["name"].string_value();
    for (int i = 0; i < 4; ++i) {
        pack.companions[i] = row["companions"][i].string_value();
        require(label(pack.companions[i]), "Invalid companion label");
        // The fixed path never comes from untrusted manifest data. Limit size before decoding.
        auto bytes = readText(pack.sprite(i), 65536);
        require(staticPortrait(bytes), "Expected a 48 x 48 static RGBA PNG");
    }
    return pack;
}
Json preferencesJson(const Preferences& p) {
    auto& a = p.anchor;
    return Object{
        {"format", 1},
        {"theme", themeJson(p.theme)},
        {"mode", p.mode},
        {"language", p.language},
        {"dockWidth", p.dockWidth},
        {"rightDock", p.rightDock},
        {"reduceMotion", p.reduceMotion},
        {"companion", p.companion},
        {"weather", weatherJson(p.weather)},
        {"placement", Object{{"monitor", a.monitor}, {"x", a.x}, {"y", a.y}, {"edge", int(a.edge)}}}};
}
Preferences readPreferences(const Json& j) {
    require(j["format"] == Json(1) && j["reduceMotion"].is_bool(), "Unsupported preferences");
    Preferences p;
    if (!j["mode"].is_null())
        p.mode = int(integer(j["mode"], 2));
    if (!j["language"].is_null())
        p.language = int(integer(j["language"], 2));
    if (j["dockWidth"].int_value() >= 320 && j["dockWidth"].int_value() <= 512)
        p.dockWidth = j["dockWidth"].int_value();
    if (j["rightDock"].is_bool())
        p.rightDock = j["rightDock"].bool_value();
    p.theme = decodeTheme(j["theme"]);
    p.reduceMotion = j["reduceMotion"].bool_value();
    p.companion = static_cast<int>(integer(j["companion"], 3));
    p.weather = readWeather(j["weather"]);
    auto& placement = j["placement"];
    auto monitor = placement["monitor"].string_value();
    require(monitor.empty() || safeText(monitor, 128), "Invalid display ID");
    p.anchor = {monitor, fraction(placement["x"]), fraction(placement["y"]),
                static_cast<Edge>(integer(placement["edge"], 2))};
    return p;
}
} // namespace aria
