#pragma once
#include "core/theme.hpp"
#include "core/components.hpp"

namespace aria::ui {
constexpr int width = canvasWidth, height = canvasHeight, banner = 154;
constexpr int axis = 79, first = 233, last = 523, poolTop = 551;
constexpr int timelineSize = 7, poolSize = 4;
struct Point {
    float x = 0, y = 0;
};
struct Box {
    float x = 0, y = 0, w = 0, h = 0;
    bool contains(Point p) const { return p.x >= x && p.x < x + w && p.y >= y && p.y < y + h; }
    float midX() const { return x + w / 2; }
    float midY() const { return y + h / 2; }
    Box inset(float v) const { return {x + v, y + v, w - 2 * v, h - 2 * v}; }
};
enum class Action {
    none,
    menu,
    pin,
    tuck,
    weather,
    focus,
    history,
    companion,
    previous,
    day,
    next,
    add,
    timedPage,
    poolPage,
    check,
    task,
    alert
};
struct Hit {
    Action kind = Action::none;
    Box area{};
    std::string id;
    bool matches(const Hit& other) const { return kind == other.kind && id == other.id; }
};
struct Row {
    Task task;
    Box box;
    int tick;
};
Component componentFor(const Hit& hit);
Box mapBox(Box box, Component id, const Components& settings);
Point unmapPoint(Point point, Component id, const Components& settings);
struct Layout {
    Components components;
    std::array<bool, componentCount> visible{};
    bool shown(Component id) const { return visible.at(static_cast<size_t>(id)); }
    std::optional<Component> componentAt(Point point) const;
    Box physicalArea(const Hit& hit) const;
    Point taskPoint(Point point) const;
    std::vector<Hit> hits;
    std::vector<Row> rows;
    int timedCount = 0, poolCount = 0, timedPage = 0, poolPage = 0;
    int timedPages() const { return (timedCount + timelineSize - 1) / timelineSize; }
    int poolPages() const { return (poolCount + poolSize - 1) / poolSize; }
    Hit hit(Point point) const;
    Box region(Action kind) const;
};
Layout arrange(const std::vector<Task>& tasks, int scheduledPage, int unscheduledPage, bool companion,
               bool alert);
enum class Target { outside, timeline, pool };
struct Drag {
    Task task;
    Point origin;
    Point point;
    int adjustment = 0;
    float anchorY = -1;
    int anchorTime = 0;
    void magnify();
    Target target() const;
    int minute() const;
    std::optional<Change> drop() const;
};
struct Effect {
    std::string id;
    float progress = 1;
    bool complete = false;
    bool pressed = false;
    bool dragging = false;
    float xScale(Style motion) const;
    float yScale(Style motion) const;
};
} // namespace aria::ui
