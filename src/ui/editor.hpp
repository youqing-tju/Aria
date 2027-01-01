#pragma once
#include "layout.hpp"

namespace aria::ui {
const char* componentTitle(Component id);
enum class Handle { move, nw, n, ne, e, se, s, sw, w };
constexpr Handle handles[] = {Handle::nw, Handle::ne, Handle::se, Handle::sw,
                              Handle::n,  Handle::e,  Handle::s,  Handle::w};
Box handleBox(Geometry box, Handle handle);
Handle handleAt(Geometry box, Point p);
struct Guides {
    std::optional<float> x, y;
};
// All deltas are logical canvas units measured from the start of a gesture.
Geometry transformBox(Component id, Geometry start, Handle handle, Point delta,
                      const Layout* snapTo = nullptr, Guides* guides = nullptr);
enum class Alignment { left, hCenter, right, top, vCenter, bottom };
Geometry alignBox(Geometry box, Alignment alignment);
enum class Tool { undo, redo, snap, menu, done, flip, none };
constexpr int editorChildCount = componentCount + int(Tool::none);
Box toolbar(bool top);
Box toolBox(Tool tool, bool top);
Tool toolAt(Point p, bool top);

enum class Edit { change, undo, redo };
// Portable controller shared by pointer, keyboard, menu and preset actions. The live
// gesture never touches the saved snapshot, undo stack or disk until release.
class Editor {
  public:
    bool active() const { return enabled; }
    bool grabbed() const { return gesture.has_value(); }
    Handle handle() const { return gesture ? gesture->handle : Handle::move; }
    const Components& current() const { return gesture ? gesture->draft : saved.components; }
    int revision() const { return saved.revision; }
    bool canUndo() const { return !undo.empty(); }
    bool canRedo() const { return !redo.empty(); }
    std::optional<Component> selected;
    bool snap = true, top = false;
    Guides guides;
    void toggle();
    void cycle(bool back);
    std::optional<Component> pick(const Layout& layout, Point point) const;
    bool begin(const Layout& layout, Point point, bool alt);
    bool move(const Layout& layout, Point point, bool bypass);
    void cancel();
    bool release(const Store& store);
    bool reload(const Store& store);
    bool apply(const Store& store, const Components& next) { return publish(store, next, Edit::change); }
    bool history(const Store& store, Edit edit);

  private:
    bool publish(const Store& store, const Components& next, Edit edit);
    bool enabled = false;
    LayoutSnapshot saved;
    std::vector<Components> undo, redo;
    struct Gesture {
        Component id;
        Handle handle;
        Point origin;
        Components draft;
    };
    std::optional<Gesture> gesture;
};
} // namespace aria::ui
