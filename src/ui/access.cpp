#include "locale/text.hpp"
#include "access.hpp"
#include <cmath>

namespace aria::ui {
Description describe(const Layout& l, const Hit& hit, const View& v) {
    auto page = [](const std::string& label, int index, int total) {
        return label + tr(", page ") + std::to_string(index + 1) + tr(" of ") + std::to_string(total) +
               tr(", next page");
    };
    switch (hit.kind) {
    case Action::pin:
        return {tr("Always on top"), {}, true, v.pinned};
    case Action::menu:
        return {tr("Aria menu"), "F10"};
    case Action::tuck:
        return {tr("Tuck to the nearest side"), "Ctrl+T"};
    case Action::weather:
        return {tr("Weather, ") + v.weather, {}};
    case Action::focus:
        return {v.focus ? tr("Stop focus, elapsed ") + v.elapsed : tr("Start focus"), "Ctrl+F", true,
                v.focus};
    case Action::history:
        return {tr("Focus history"), "Ctrl+H"};
    case Action::companion:
        return {tr("Choose companion"), {}};
    case Action::previous:
        return {tr("Previous day"), tr("Left")};
    case Action::next:
        return {tr("Next day"), tr("Right")};
    case Action::day:
        return {tr("Go to day, ") + v.day, {}};
    case Action::add:
        return {tr("New task"), "Ctrl+N"};
    case Action::timedPage:
        return {page(tr("Timeline"), l.timedPage, l.timedPages()), {}};
    case Action::poolPage:
        return {page(tr("Task pool"), l.poolPage, l.poolPages()), {}};
    case Action::alert:
        return {std::string(v.groupedAlert ? tr("View scheduled starts, ") : tr("Dismiss, ")) + v.alert,
                v.groupedAlert ? "Enter" : "Escape"};
    case Action::check:
    case Action::task:
        for (const auto& r : l.rows)
            if (r.task.id == hit.id) {
                const auto& t = r.task;
                const auto name = t.title + ", " + (t.minute ? hhmm(*t.minute) : tr("in the task pool"));
                if (hit.kind == Action::check)
                    return {tr("Completed, ") + name, {}, true, t.done};
                return {tr("Edit ") + name + (t.done ? tr(", completed") : tr(", open")), {}};
            }
        break;
    case Action::none:
        break;
    }
    return {};
}
Description describeEditor(const Editor& editor, int index) {
    require(index >= 0 && index < editorChildCount, "Unknown editor control");
    if (index < componentCount) {
        auto id = static_cast<Component>(index);
        auto& setting = editor.current()[id];
        auto b = setting.box;
        auto number = [](float v) { return std::to_string(std::lround(v)); };
        return {tr(componentTitle(id)) + ", " + number(b.x) + ", " + number(b.y) + ", " + number(b.w) +
                    " x " + number(b.h) + ", " +
                    tr(setting.visualOverride() ? "Local style" : "Global style"),
                "Enter"};
    }
    switch (static_cast<Tool>(index - componentCount)) {
    case Tool::undo:
        return {tr("Undo layout change"), "Ctrl+Z"};
    case Tool::redo:
        return {tr("Redo layout change"), "Ctrl+Y"};
    case Tool::snap:
        return {tr("Snap to edges and centers"), "G", true, editor.snap};
    case Tool::menu:
        return {tr("Layout"), "F10"};
    case Tool::done:
        return {tr("Finish layout editing"), "Ctrl+S"};
    case Tool::flip:
        return {tr("Move toolbar"), "T"};
    default:
        return {};
    }
}
Box editorArea(const Editor& editor, int index) {
    require(index >= 0 && index < editorChildCount, "Unknown editor control");
    if (index >= componentCount)
        return toolBox(static_cast<Tool>(index - componentCount), editor.top);
    auto b = editor.current()[static_cast<Component>(index)].box;
    return {b.x, b.y, b.w, b.h};
}
int editorHit(const Editor& editor, const Layout& layout, Point point) {
    if (toolbar(editor.top).contains(point)) {
        auto tool = toolAt(point, editor.top);
        return tool == Tool::none ? -1 : componentCount + int(tool);
    }
    auto module = editor.pick(layout, point);
    return module ? int(*module) : -1;
}
} // namespace aria::ui
