#include "components.hpp"
#include <algorithm>
#include <cmath>

namespace aria {
namespace {
constexpr Geometry defaults[] = {{12, 5, 190, 58}, {12, 62, 165, 32}, {12, 103, 187, 40},
                                 {256, 9, 117, 36}, {279, 51, 102, 101}, {8, 160, 368, 47},
                                 {5, 211, 370, 334}, {8, 548, 368, 126}};
constexpr const char* ids[] = {"clock", "weather", "focus", "controls", "companion", "navigation", "timeline", "pool"};
int index(Component id) {
    int i = static_cast<int>(id);
    require(i >= 0 && i < componentCount, "Unknown component");
    return i;
}
bool finite(Geometry b) { return std::isfinite(b.x) && std::isfinite(b.y) && std::isfinite(b.w) && std::isfinite(b.h); }
bool same(Geometry a, Geometry b) { return a.x == b.x && a.y == b.y && a.w == b.w && a.h == b.h; }
} // namespace
Geometry defaultGeometry(Component id) { return defaults[index(id)]; }
const char* componentName(Component id) { return ids[index(id)]; }
Geometry constrainGeometry(Component id, Geometry b) {
    require(finite(b), "Invalid component geometry");
    auto d = defaultGeometry(id);
    b.w = std::clamp(b.w, d.w * .45f, 384.f);
    b.h = std::clamp(b.h, d.h * .45f, 684.f);
    b.x = std::clamp(b.x, 0.f, 384.f - b.w);
    b.y = std::clamp(b.y, 0.f, 684.f - b.h);
    return b;
}
Components::Components() {
    for (int i = 0; i < componentCount; ++i) entries[i] = {defaults[i], {}};
}
const ComponentSetting& Components::operator[](Component id) const { return entries[index(id)]; }
void Components::place(Component id, Geometry b) { entries[index(id)].box = constrainGeometry(id, b); }
void Components::style(Component id, std::optional<int> p) {
    require(!p || (*p >= 0 && *p < 4), "Unknown component preset");
    entries[index(id)].preset = p;
}
void Components::reset(Component id) { entries[index(id)] = {defaultGeometry(id), {}}; }
bool Components::customized() const {
    for (int i = 0; i < componentCount; ++i)
        if (!same(entries[i].box, defaults[i]) || entries[i].preset) return true;
    return false;
}
Json Components::json() const {
    Object values;
    for (int i = 0; i < componentCount; ++i) {
        auto s = entries[i];
        values[ids[i]] = Object{{"box", Array{s.box.x, s.box.y, s.box.w, s.box.h}},
                                {"preset", s.preset ? Json(*s.preset) : Json()}};
    }
    return Object{{"format", 1}, {"components", values}};
}
Components Components::decode(const Json& j) {
    require(j.is_object() && j.object_items().size() == 2 && j["format"] == Json(1) && j["components"].is_object(), "Invalid component layout format");
    Components result;
    for (auto& pair : j["components"].object_items()) {
        int i = 0;
        while (i < componentCount && pair.first != ids[i]) ++i;
        require(i < componentCount, "Unknown component name");
        const auto& item = pair.second;
        const auto& raw = item["box"].array_items();
        require(item.is_object() && item.object_items().size() == 2 && item.object_items().count("preset") && raw.size() == 4, "Invalid component settings");
        for (const auto& n : raw) require(n.is_number(), "Invalid component coordinate");
        Geometry box{float(raw[0].number_value()), float(raw[1].number_value()), float(raw[2].number_value()), float(raw[3].number_value())};
        auto id = static_cast<Component>(i);
        require(same(box, constrainGeometry(id, box)), "Component outside widget or too small");
        result.place(id, box);
        if (!item["preset"].is_null()) result.style(id, int(integer(item["preset"], 3)));
    }
    return result;
}
} // namespace aria
