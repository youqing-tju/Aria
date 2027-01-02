#include "components.hpp"
#include <algorithm>
#include <cmath>

namespace aria {
namespace {
struct Module {
    const char* name;
    Geometry box;
};
constexpr Module modules[] = {
    {"clock", {12, 5, 190, 58}},      {"weather", {12, 62, 165, 32}},     {"focus", {12, 103, 146, 40}},
    {"history", {158, 103, 41, 40}},  {"pin", {256, 9, 39, 36}},          {"tuck", {295, 9, 39, 36}},
    {"menu", {334, 9, 39, 36}},       {"companion", {279, 51, 102, 101}}, {"previous", {8, 160, 37, 47}},
    {"date", {45, 160, 128, 47}},     {"next", {173, 160, 35, 47}},       {"timedPage", {208, 160, 66, 47}},
    {"add", {274, 160, 102, 47}},     {"timeline", {5, 211, 370, 334}},   {"pool", {8, 548, 368, 126}},
    {"poolPage", {294, 552, 78, 34}}, {"notice", {12, 101, 360, 43}}};
static_assert(std::size(modules) == componentCount);
int index(Component id) {
    int i = static_cast<int>(id);
    require(i >= 0 && i < componentCount, "Unknown component");
    return i;
}
Geometry constrain(Geometry d, Geometry b) {
    require(std::isfinite(b.x) && std::isfinite(b.y) && std::isfinite(b.w) && std::isfinite(b.h),
            "Invalid component geometry");
    b.w = std::clamp(b.w, d.w * .45f, float(canvasWidth));
    b.h = std::clamp(b.h, d.h * .45f, float(canvasHeight));
    // Compare the far edge in canvas precision. Subtracting a fractional width from
    // the limit can round below a valid origin (for example 384 - 321.6 vs 62.4).
    auto fit = [](float start, float length, float limit) {
        return start + length > limit ? limit - length : std::max(0.f, start);
    };
    b.x = fit(b.x, b.w, canvasWidth);
    b.y = fit(b.y, b.h, canvasHeight);
    return b;
}
Geometry checkedBox(const Json& value, Geometry base) {
    const auto& raw = value.array_items();
    require(raw.size() == 4, "Expected X,Y,W,H");
    for (const auto& n : raw)
        require(n.is_number() && n.number_value() >= 0 && n.number_value() <= canvasHeight,
                "Invalid component coordinate");
    Geometry b{float(raw[0].number_value()), float(raw[1].number_value()), float(raw[2].number_value()),
               float(raw[3].number_value())};
    require(b == constrain(base, b), "Component outside widget or too small");
    return b;
}
Geometry decodeBox(const Json& item, Geometry base) {
    require(item.object_items().count("preset"), "Missing component preset");
    return checkedBox(item["box"], base);
}
std::optional<int> decodePreset(const Json& j) {
    if (j.is_null())
        return {};
    require(j.is_number() && j.number_value() >= 0 && j.number_value() < styleCount &&
                j.number_value() == std::floor(j.number_value()),
            "Unknown component preset");
    return int(j.number_value());
}
// Format 1 stored these controls as groups. Project each child using the original transform,
// including the empty margins around its hit box. Loading an old profile never writes to disk.
void migrate(Components& result, const std::string& key, const Json& item) {
    require(item.object_items().size() == 2, "Invalid component settings");
    auto group = [&](Geometry old, std::initializer_list<Component> ids) {
        auto box = decodeBox(item, old);
        auto preset = decodePreset(item["preset"]);
        for (auto id : ids) {
            result.place(id, mapGeometry(defaultGeometry(id), old, box));
            result.style(id, preset);
        }
    };
    if (key == "controls")
        group({256, 9, 117, 36}, {Component::pin, Component::tuck, Component::menu});
    else if (key == "focus")
        group({12, 103, 187, 40}, {Component::focus, Component::history});
    else if (key == "navigation")
        group({8, 160, 368, 47}, {Component::previous, Component::date, Component::next,
                                  Component::timedPage, Component::add});
    else if (key == "pool")
        group(defaultGeometry(Component::pool), {Component::pool, Component::poolPage});
    else {
        auto id = componentByName(key);
        require(id == Component::clock || id == Component::weather || id == Component::companion ||
                    id == Component::timeline,
                "Unknown legacy component");
        group(defaultGeometry(id), {id});
    }
}
} // namespace
Geometry defaultGeometry(Component id) {
    return modules[index(id)].box;
}
const char* componentName(Component id) {
    return modules[index(id)].name;
}
Component componentByName(const std::string& name) {
    for (int i = 0; i < componentCount; ++i)
        if (modules[i].name == name)
            return static_cast<Component>(i);
    throw Failure(Error::invalid, "Unknown component name");
}
bool supportsSlot(Component id, Slot slot) {
    switch (slot) {
    case Slot::palette:
        return id != Component::clock && id != Component::weather;
    case Slot::backdrop:
        return id == Component::clock || id == Component::weather;
    case Slot::buttons:
        return id == Component::focus || id == Component::history || id == Component::pin ||
               id == Component::tuck || id == Component::menu || id == Component::add ||
               id == Component::notice;
    case Slot::timeline:
        return id == Component::timeline;
    case Slot::tasks:
    case Slot::completion:
        return id == Component::timeline || id == Component::pool;
    case Slot::motion:
        return id == Component::timeline || id == Component::pool || id == Component::companion;
    default:
        return false;
    }
}
Geometry componentBox(Component id, const Json& value) {
    return checkedBox(value, defaultGeometry(id));
}
Geometry constrainGeometry(Component id, Geometry b) {
    return constrain(defaultGeometry(id), b);
}
Geometry mapGeometry(Geometry child, Geometry from, Geometry to) {
    if (from == to)
        return child;
    return {to.x + (child.x - from.x) * to.w / from.w, to.y + (child.y - from.y) * to.h / from.h,
            child.w * to.w / from.w, child.h * to.h / from.h};
}
Style ComponentSetting::resolve(Slot slot, const Theme& global) const {
    auto value = slots.at(static_cast<size_t>(slot));
    if (value)
        return *value;
    return slot != Slot::motion && preset ? static_cast<Style>(*preset) : global[slot];
}
bool ComponentSetting::visualOverride() const {
    return preset || std::any_of(slots.begin(), slots.begin() + int(Slot::motion),
                                 [](auto value) { return value.has_value(); });
}
Components::Components() {
    for (int i = 0; i < componentCount; ++i)
        entries[i].box = modules[i].box;
}
const ComponentSetting& Components::operator[](Component id) const {
    return entries[index(id)];
}
void Components::place(Component id, Geometry b) {
    auto box = constrainGeometry(id, b);
    // Keep an attached pool pager with its container until explicitly moved away.
    if (id == Component::pool) {
        auto attached = [](Geometry pool) {
            return constrainGeometry(
                Component::poolPage,
                mapGeometry(defaultGeometry(Component::poolPage), defaultGeometry(Component::pool), pool));
        };
        auto& page = entries[index(Component::poolPage)].box;
        if (page == attached(entries[index(id)].box))
            page = attached(box);
    }
    entries[index(id)].box = box;
}
void Components::style(Component id, std::optional<int> p) {
    require(!p || (*p >= 0 && *p < styleCount), "Unknown component preset");
    auto& s = entries[index(id)];
    s.preset = p;
    std::fill(s.slots.begin(), s.slots.begin() + int(Slot::motion), std::nullopt);
}
void Components::overrideSlot(Component id, Slot slot, std::optional<Style> value) {
    require(supportsSlot(id, slot) && (!value || static_cast<unsigned>(*value) < styleCount),
            "Unsupported component slot or style");
    entries[index(id)].slots.at(static_cast<size_t>(slot)) = value;
}
void Components::reset(Component id) {
    auto b = defaultGeometry(id);
    if (id == Component::poolPage)
        b = mapGeometry(b, defaultGeometry(Component::pool), entries[index(Component::pool)].box);
    place(id, b);
    style(id, {});
    entries[index(id)].slots = {};
}
bool Components::customized() const {
    for (int i = 0; i < componentCount; ++i)
        if (!(entries[i].box == modules[i].box) || entries[i].visualOverride() ||
            entries[i].slots[int(Slot::motion)])
            return true;
    return false;
}
Json Components::json() const {
    Object values;
    for (int i = 0; i < componentCount; ++i) {
        const auto& s = entries[i];
        Object item{{"box", Array{s.box.x, s.box.y, s.box.w, s.box.h}},
                    {"preset", s.preset ? Json(*s.preset) : Json()}};
        Object overrides;
        for (int k = 0; k < slotCount; ++k)
            if (s.slots[k]) {
                auto slot = static_cast<Slot>(k);
                overrides[slotName(slot)] = variant(slot, *s.slots[k]);
            }
        if (!overrides.empty())
            item["slots"] = overrides;
        values[modules[i].name] = item;
    }
    return Object{{"format", 2}, {"global", themeJson(global)}, {"components", values}};
}
Components Components::decode(const Json& j, const Theme& legacyTheme) {
    bool legacy = j["format"] == Json(1);
    auto& values = j["components"];
    require(values.is_object() && ((legacy && j.object_items().size() == 2) ||
                                   (j["format"] == Json(2) && j.object_items().size() == 3 &&
                                    values.object_items().size() == componentCount)),
            "Invalid component layout format");
    Components result;
    result.global = legacy ? legacyTheme : decodeTheme(j["global"]);
    for (auto& [key, item] : values.object_items()) {
        if (legacy) {
            migrate(result, key, item);
            continue;
        }
        auto id = componentByName(key);
        bool slots = item.object_items().count("slots");
        require(item.object_items().size() == (slots ? 3u : 2u) && (!slots || item["slots"].is_object()),
                "Invalid component settings");
        result.entries[index(id)].box = decodeBox(item, defaultGeometry(id));
        result.style(id, decodePreset(item["preset"]));
        for (auto& [name, value] : item["slots"].object_items()) {
            auto slot = slotByName(name);
            result.overrideSlot(id, slot, variantByName(slot, value.string_value()));
        }
    }
    return result;
}
Components readPreset(const fs::path& file, const Theme& legacyTheme) {
    auto text = readText(file, 32768);
    if (text.compare(0, 3, "\xef\xbb\xbf") == 0)
        text.erase(0, 3);
    try {
        auto value = readJson(text);
        if (value["api"] == Json(1) && value["ok"] == Json(true) && value.object_items().size() == 4 &&
            value["revision"].is_number())
            return Components::decode(value["layout"], legacyTheme);
        return Components::decode(value, legacyTheme);
    } catch (const Failure& e) {
        throw Failure(Error::invalid, std::string("Invalid layout preset. ") + e.what());
    }
}
} // namespace aria
