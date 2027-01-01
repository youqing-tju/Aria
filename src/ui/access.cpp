#include "locale/text.hpp"
#include "access.hpp"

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
} // namespace aria::ui
