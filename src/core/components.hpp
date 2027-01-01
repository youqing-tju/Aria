#pragma once
#include "weather.hpp"
#include <array>
#include <optional>

namespace aria {
// Geometry is expressed in the widget's stable logical coordinate space.
// Component identities are independent of the renderers and task data.
enum class Component { clock, weather, focus, controls, companion, navigation, timeline, pool, count };
constexpr int componentCount = static_cast<int>(Component::count);
struct Geometry {
    float x, y, w, h;
};
struct ComponentSetting {
    Geometry box;
    // An absent preset inherits the global slot mix, including future changes.
    std::optional<int> preset;
};
class Components {
  public:
    Components();
    const ComponentSetting& operator[](Component id) const;
    void place(Component id, Geometry box);
    void style(Component id, std::optional<int> preset);
    void reset(Component id);
    bool customized() const;
    Json json() const;
    static Components decode(const Json& json);
  private:
    std::array<ComponentSetting, componentCount> entries;
};
struct LayoutSnapshot {
    int revision = 0;
    Components components;
};
Geometry defaultGeometry(Component id);
const char* componentName(Component id);
Geometry constrainGeometry(Component id, Geometry box);
} // namespace aria
