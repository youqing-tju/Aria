#pragma once
#include "scene.hpp"

namespace aria::ui {
struct Description {
    std::string name, shortcut;
    bool toggle = false, checked = false;
};
// The keyboard, pointer and accessibility provider address the same hit regions.
Description describe(const Layout& layout, const Hit& hit, const View& view);
} // namespace aria::ui
