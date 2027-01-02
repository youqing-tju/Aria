#include "editor.hpp"
#include <algorithm>
#include <cmath>

namespace aria::ui {
namespace {
int horizontal(Handle h) {
    switch (h) {
    case Handle::nw:
    case Handle::w:
    case Handle::sw:
        return -1;
    case Handle::ne:
    case Handle::e:
    case Handle::se:
        return 1;
    default:
        return 0;
    }
}
int vertical(Handle h) {
    switch (h) {
    case Handle::nw:
    case Handle::n:
    case Handle::ne:
        return -1;
    case Handle::sw:
    case Handle::s:
    case Handle::se:
        return 1;
    default:
        return 0;
    }
}
void transformAxis(float& start, float& length, float delta, int edge, bool move, float minimum,
                   float limit, Component id, const Layout* layout, bool x, std::optional<float>& guide) {
    if ((!move && !edge) || delta == 0)
        return;
    // Constrain the moving edge only. Clamping an oversized rectangle after a resize
    // would also translate the opposite edge and make the component jump.
    float low = move || edge < 0 ? -start : minimum - length;
    const float room = std::max(0.f, limit - (start + length));
    float high = move || edge > 0 ? room : length - minimum;
    delta = std::clamp(delta, low, high);
    if (layout) {
        float distance = 4.001f;
        float snapped = delta;
        auto match = [&](float source, float target) {
            float candidate = target - source;
            float error = std::abs(candidate - delta);
            if (candidate >= low && candidate <= high && error < distance) {
                distance = error;
                snapped = candidate;
                guide = target;
            }
        };
        auto compare = [&](float a, float w) {
            if (move || edge < 0) {
                match(start, a);
                match(start, a + w);
            }
            if (move || edge > 0) {
                match(start + length, a + w);
                match(start + length, a);
            }
            if (move)
                match(start + length / 2, a + w / 2);
            else
                match(edge < 0 ? start : start + length, a + w / 2);
        };
        compare(0, limit);
        for (int i = 0; i < componentCount; ++i) {
            auto peer = static_cast<Component>(i);
            if (id == peer || !layout->shown(peer) ||
                (id == Component::pool && peer == Component::poolPage))
                continue;
            auto b = layout->components[peer].box;
            compare(x ? b.x : b.y, x ? b.w : b.h);
        }
        delta = snapped;
    }
    if (move || edge > 0) {
        // At the limit, solve for the changing coordinate directly. Adding a rounded
        // delta can stop one float short and cause a second release to save again.
        float& value = move ? start : length;
        const float maximum = limit - (move ? length : start);
        if (delta != 0)
            value = delta == high ? maximum : std::min(maximum, value + delta);
    } else {
        start += delta;
        length -= delta;
    }
}
void remember(std::vector<Components>& stack, const Components& snapshot) {
    if (stack.size() >= 30)
        stack.erase(stack.begin());
    stack.push_back(snapshot);
}
} // namespace
const char* componentTitle(Component id) {
    constexpr const char* titles[] = {
        "Clock",     "Weather",   "Focus",        "Focus history", "Always on top", "Tuck to edge",
        "Aria menu", "Companion", "Previous day", "Date",          "Next day",      "Timeline page",
        "New task",  "Timeline",  "Task pool",    "Pool page",     "Reminder"};
    static_assert(std::size(titles) == componentCount);
    return titles[int(id)];
}
Box handleBox(Geometry b, Handle h) {
    const float side = std::min({8.f, b.w / 3.f, b.h / 3.f});
    auto x = b.x + (horizontal(h) + 1) * (b.w - side) / 2;
    auto y = b.y + (vertical(h) + 1) * (b.h - side) / 2;
    return {x, y, side, side};
}
Handle handleAt(Geometry b, Point p) {
    for (auto h : handles)
        if (handleBox(b, h).inset(-2).contains(p))
            return h;
    return Handle::move;
}
Geometry transformBox(Component id, Geometry b, Handle h, Point delta, const Layout* snapTo,
                      Guides* guides) {
    auto minimum = constrainGeometry(id, {});
    Guides found;
    transformAxis(b.x, b.w, delta.x, horizontal(h), h == Handle::move, minimum.w, width, id, snapTo, true,
                  found.x);
    transformAxis(b.y, b.h, delta.y, vertical(h), h == Handle::move, minimum.h, height, id, snapTo, false,
                  found.y);
    if (guides)
        *guides = found;
    return constrainGeometry(id, b);
}
Geometry alignBox(Geometry b, Alignment alignment) {
    switch (alignment) {
    case Alignment::left:
        b.x = 0;
        break;
    case Alignment::hCenter:
        b.x = (width - b.w) / 2;
        break;
    case Alignment::right:
        b.x = width - b.w;
        break;
    case Alignment::top:
        b.y = 0;
        break;
    case Alignment::vCenter:
        b.y = (height - b.h) / 2;
        break;
    case Alignment::bottom:
        b.y = height - b.h;
        break;
    }
    return b;
}
Box toolbar(bool top) {
    return {6, top ? 6.f : height - 64.f, width - 12, 58};
}
Box toolBox(Tool tool, bool top) {
    auto b = toolbar(top);
    switch (tool) {
    case Tool::undo:
        return {12, b.y + 24, 60, 28};
    case Tool::redo:
        return {76, b.y + 24, 60, 28};
    case Tool::snap:
        return {140, b.y + 24, 64, 28};
    case Tool::menu:
        return {208, b.y + 24, 80, 28};
    case Tool::done:
        return {292, b.y + 24, 80, 28};
    case Tool::flip:
        return {333, b.y, 40, 23};
    default:
        return {};
    }
}
Tool toolAt(Point p, bool top) {
    for (int i = 0; i < int(Tool::none); ++i)
        if (toolBox(static_cast<Tool>(i), top).contains(p))
            return static_cast<Tool>(i);
    return Tool::none;
}
void Editor::toggle() {
    cancel();
    enabled = !enabled;
    selected.reset();
    top = false;
    undo.clear();
    redo.clear();
}
void Editor::cycle(bool back) {
    if (!enabled || gesture)
        return;
    int start = selected ? int(*selected) : (back ? 0 : -1);
    selected = static_cast<Component>((start + (back ? -1 : 1) + componentCount) % componentCount);
}
std::optional<Component> Editor::pick(const Layout& layout, Point point) const {
    // Selecting a dormant component from the list makes its preview a temporary target.
    if (selected) {
        auto b = current()[*selected].box;
        if (handleAt(b, point) != Handle::move ||
            (!layout.shown(*selected) && Box{b.x, b.y, b.w, b.h}.contains(point)))
            return selected;
    }
    return layout.componentAt(point);
}
bool Editor::begin(const Layout& layout, Point point, bool alt) {
    if (!enabled || gesture)
        return false;
    Handle h = selected ? handleAt(current()[*selected].box, point) : Handle::move;
    selected = pick(layout, point);
    if (!selected)
        return false;
    if (alt)
        h = Handle::se;
    gesture.emplace(Gesture{*selected, h, point, saved.components});
    return true;
}
bool Editor::move(const Layout& layout, Point p, bool bypass) {
    if (!gesture)
        return false;
    auto& drag = *gesture;
    auto before = drag.draft[drag.id].box;
    auto previous = guides;
    auto original = saved.components[drag.id].box;
    Point delta{p.x - drag.origin.x, p.y - drag.origin.y};
    if (std::hypot(delta.x, delta.y) < 2)
        delta = {};
    auto b =
        transformBox(drag.id, original, drag.handle, delta, snap && !bypass ? &layout : nullptr, &guides);
    drag.draft.place(drag.id, b);
    return !(b == before) || previous.x != guides.x || previous.y != guides.y;
}
void Editor::cancel() {
    gesture.reset();
    guides = {};
}
bool Editor::release(const Store& store) {
    if (!gesture)
        return false;
    auto draft = std::move(gesture->draft);
    cancel();
    if (saved.components == draft)
        return false;
    return apply(store, draft);
}
bool Editor::reload(const Store& store) {
    if (gesture)
        return false;
    auto latest = store.readLayout();
    if (saved.revision == latest.revision && saved.components == latest.components)
        return false;
    saved = std::move(latest);
    undo.clear();
    redo.clear();
    return true;
}
bool Editor::publish(const Store& store, const Components& next, Edit edit) {
    if (gesture)
        return false;
    auto updated = store.updateLayout(saved.revision, next, &saved.components);
    if (updated.revision == saved.revision)
        return false;
    if (enabled) {
        if (edit == Edit::change)
            redo.clear();
        remember(edit == Edit::undo ? redo : undo, saved.components);
        if (edit == Edit::undo)
            undo.pop_back();
        if (edit == Edit::redo)
            redo.pop_back();
    }
    saved = std::move(updated);
    return true;
}
bool Editor::history(const Store& store, Edit edit) {
    if (!enabled || edit == Edit::change)
        return false;
    auto& stack = edit == Edit::undo ? undo : redo;
    return !stack.empty() && publish(store, stack.back(), edit);
}
} // namespace aria::ui
