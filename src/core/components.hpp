#pragma once
#include "style.hpp"
#include <optional>

namespace aria {
// Stable JSON names and paint order are shared by the editor, scene and hit tests.
enum class Component {
    clock,
    weather,
    focus,
    history,
    pin,
    tuck,
    menu,
    companion,
    previous,
    date,
    next,
    timedPage,
    add,
    timeline,
    pool,
    poolPage,
    notice,
    count
};
constexpr int componentCount = static_cast<int>(Component::count);
constexpr int canvasWidth = 384, canvasHeight = 684;
struct Geometry {
    float x, y, w, h;
    bool operator==(Geometry b) const { return x == b.x && y == b.y && w == b.w && h == b.h; }
};
struct ComponentSetting {
    Geometry box;
    // A visual preset never changes motion. Slots can override a single renderer.
    std::optional<int> preset;
    std::array<std::optional<Style>, slotCount> slots{};
    Style resolve(Slot slot, const Theme& global) const;
    bool visualOverride() const;
    bool operator==(const ComponentSetting& s) const {
        return box == s.box && preset == s.preset && slots == s.slots;
    }
};
class Components {
  public:
    Theme global;
    Components();
    const ComponentSetting& operator[](Component id) const;
    void place(Component id, Geometry box);
    void style(Component id, std::optional<int> preset);
    void overrideSlot(Component id, Slot slot, std::optional<Style> value);
    void reset(Component id);
    bool customized() const;
    bool operator==(const Components& other) const {
        return entries == other.entries && global.slots == other.global.slots &&
               global.name == other.global.name;
    }
    Json json() const;
    static Components decode(const Json& json, const Theme& legacyTheme = {});

  private:
    std::array<ComponentSetting, componentCount> entries;
};
struct LayoutSnapshot {
    int revision = 0;
    Components components;
};
Geometry defaultGeometry(Component id);
const char* componentName(Component id);
Component componentByName(const std::string& name);
bool supportsSlot(Component id, Slot slot);
Geometry componentBox(Component id, const Json& value);
Geometry constrainGeometry(Component id, Geometry box);
Geometry mapGeometry(Geometry child, Geometry from, Geometry to);
Components readPreset(const fs::path& file, const Theme& legacyTheme);
} // namespace aria
