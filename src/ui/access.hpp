#pragma once
#include "scene.hpp"

namespace aria::ui {
struct Description {
    std::string name, shortcut;
    bool toggle = false, checked = false;
};
// The keyboard, pointer and accessibility provider address the same hit regions.
Description describe(const Layout& layout, const Hit& hit, const View& view);
Description describeEditor(const Editor& editor, int index);
Box editorArea(const Editor& editor, int index);
int editorHit(const Editor& editor, const Layout& layout, Point point);
} // namespace aria::ui
