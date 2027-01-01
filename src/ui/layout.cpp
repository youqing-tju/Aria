#include "layout.hpp"
#include <algorithm>
#include <cmath>

namespace aria::ui {
Component componentFor(const Hit& h) {
    switch (h.kind) {
    case Action::weather:
        return Component::weather;
    case Action::focus:
        return Component::focus;
    case Action::history:
        return Component::history;
    case Action::pin:
        return Component::pin;
    case Action::menu:
        return Component::menu;
    case Action::tuck:
        return Component::tuck;
    case Action::companion:
        return Component::companion;
    case Action::previous:
        return Component::previous;
    case Action::day:
        return Component::date;
    case Action::next:
        return Component::next;
    case Action::add:
        return Component::add;
    case Action::timedPage:
        return Component::timedPage;
    case Action::poolPage:
        return Component::poolPage;
    case Action::alert:
        return Component::notice;
    case Action::task:
    case Action::check:
        return h.area.y >= poolTop ? Component::pool : Component::timeline;
    default:
        return Component::count;
    }
}
Box mapBox(Box box, Component id, const Components& settings) {
    if (id == Component::count)
        return box;
    auto b = mapGeometry({box.x, box.y, box.w, box.h}, defaultGeometry(id), settings[id].box);
    return {b.x, b.y, b.w, b.h};
}
Point unmapPoint(Point p, Component id, const Components& settings) {
    auto a = defaultGeometry(id), b = settings[id].box;
    return {a.x + (p.x - b.x) * a.w / b.w, a.y + (p.y - b.y) * a.h / b.h};
}
std::optional<Component> Layout::componentAt(Point p) const {
    for (int i = componentCount - 1; i >= 0; --i) {
        if (!visible[i])
            continue;
        auto id = static_cast<Component>(i);
        auto b = components[id].box;
        if (Box{b.x, b.y, b.w, b.h}.contains(p))
            return id;
    }
    return {};
}
Box Layout::physicalArea(const Hit& h) const {
    return mapBox(h.area, componentFor(h), components);
}
Point Layout::taskPoint(Point p) const {
    // Invisible pagers and the dormant notice must not swallow drops. Retain the original
    // full-width target margins only when both task containers are in their original places.
    auto target = componentAt(p);
    if (target != Component::timeline && target != Component::pool) {
        if (!target && components[Component::pool].box == defaultGeometry(Component::pool) &&
            components[Component::timeline].box == defaultGeometry(Component::timeline))
            return p;
        return {-1, -1};
    }
    auto q = unmapPoint(p, *target, components);
    if (target == Component::pool)
        q.y = std::max(q.y, float(poolTop));
    else
        q.y = std::clamp(q.y, 211.f, float(poolTop - 1));
    return q;
}
Hit Layout::hit(Point point) const {
    auto module = componentAt(point);
    if (!module)
        return {};
    for (auto i = hits.rbegin(); i != hits.rend(); ++i)
        if (componentFor(*i) == *module && physicalArea(*i).contains(point))
            return *i;
    if (*module != Component::timeline)
        return {};
    auto p = unmapPoint(point, *module, components);
    for (auto& r : rows)
        if (r.task.minute && p.x >= 8 && p.x < 69 && std::abs(p.y - r.box.midY()) < 14)
            return {Action::task, r.box, r.task.id};
    return {};
}
Box Layout::region(Action kind) const {
    for (auto& h : hits)
        if (h.kind == kind)
            return h.area;
    return {};
}
Layout arrange(const std::vector<Task>& day, int scheduledPage, int unscheduledPage, bool companion,
               bool alert) {
    Layout l;
    for (auto id : {Component::clock, Component::timeline, Component::pool})
        l.visible[int(id)] = true;
    auto bind = [&](Action action, Box box, const std::string& id = "") {
        l.hits.push_back({action, box, id});
        l.visible[int(componentFor(l.hits.back()))] = true;
    };
    bind(Action::pin, {259, 12, 33, 30});
    bind(Action::menu, {337, 12, 33, 30});
    bind(Action::tuck, {298, 12, 33, 30});
    bind(Action::weather, {15, 64, 161, 29});
    if (!alert) {
        bind(Action::focus, {16, 106, 139, 34});
        bind(Action::history, {161, 106, 34, 34});
    }
    if (companion)
        bind(Action::companion, {282, 54, 96, 98});
    bind(Action::previous, {11, 166, 32, 32});
    bind(Action::day, {46, 166, 125, 32});
    bind(Action::next, {174, 166, 32, 32});
    bind(Action::add, {277, 164, 91, 36});
    std::vector<Task> timed, pool;
    for (const auto& t : day)
        (t.minute ? timed : pool).push_back(t);
    std::stable_sort(timed.begin(), timed.end(), [](auto& a, auto& b) { return *a.minute < *b.minute; });
    l.timedCount = int(timed.size());
    l.poolCount = int(pool.size());
    l.timedPage = std::clamp(scheduledPage, 0, std::max(0, l.timedPages() - 1));
    l.poolPage = std::clamp(unscheduledPage, 0, std::max(0, l.poolPages() - 1));
    if (l.timedPages() > 1)
        bind(Action::timedPage, {210, 166, 62, 32});
    if (l.poolPages() > 1)
        bind(Action::poolPage, {297, poolTop + 4, 71, 28});
    auto add = [&](const Task& t, Box box, int tick) {
        l.rows.push_back({t, box, tick});
        bind(Action::task, box, t.id);
        bind(Action::check, {box.x, box.y, 36, box.h}, t.id);
    };
    // The tick is immutable. Relax card positions when several tasks share a
    // start, then move the stack back up from the bottom to keep it in view.
    const int begin = l.timedPage * timelineSize;
    const int count = std::min(timelineSize, l.timedCount - begin);
    std::vector<int> centers(count);
    constexpr int separation = 42;
    for (int i = 0; i < count; ++i) {
        int ideal = positionAt(*timed[begin + i].minute, first, last);
        centers[i] = std::max(ideal, i ? centers[i - 1] + separation : first);
    }
    for (int i = count - 1; i >= 0; --i)
        centers[i] = std::min(centers[i], i + 1 < count ? centers[i + 1] - separation : last);
    for (int i = 0; i < count; ++i) {
        auto& t = timed[begin + i];
        add(t, {104, float(centers[i] - 17), 264, 34}, positionAt(*t.minute, first, last));
    }
    for (int i = 0; i < poolSize && i + l.poolPage * poolSize < l.poolCount; ++i)
        add(pool[l.poolPage * poolSize + i],
            {float(16 + 181 * (i % 2)), float(587 + 43 * (i / 2)), 171, 35}, -1);
    if (alert)
        bind(Action::alert, {12, 101, 360, 43});
    return l;
}
Target Drag::target() const {
    if (point.x < 0 || point.x >= width || point.y < 211 || point.y >= height)
        return Target::outside;
    return point.y >= poolTop ? Target::pool : Target::timeline;
}
void Drag::magnify() {
    if (target() != Target::timeline)
        return;
    anchorTime = minute();
    adjustment = 0;
    anchorY = std::clamp(point.y, float(first), float(last));
}
int Drag::minute() const {
    if (anchorY >= 0) {
        // Five minutes per ten logical pixels near the pointer. A cubic
        // shoulder compresses the rest of each side into the same day.
        double delta = std::clamp(point.y, float(first), float(last)) - anchorY;
        if (delta == 0)
            return std::clamp(anchorTime + adjustment, 0, 1435);
        double span = delta < 0 ? anchorY - first : last - anchorY;
        double range = delta < 0 ? anchorTime : 1435 - anchorTime;
        double u = std::min(1., std::abs(delta) / span);
        double local = std::min(range, span * .5);
        double shoulder = std::min(.5, 40. / span);
        double rest = std::max(0., (u - shoulder) / (1 - shoulder));
        double change = local * u + (range - local) * rest * rest * rest;
        return std::clamp(anchorTime + (delta < 0 ? -5 : 5) * int(std::round(change / 5)) + adjustment, 0,
                          1435);
    }
    // Keep the original minute when grabbing an offset card in a dense cluster.
    // The endpoints remain reachable even if its visual row has moved.
    float y = std::clamp(point.y, float(first), float(last));
    if (task.minute) {
        float anchor = std::clamp(origin.y, float(first + 1), float(last - 1));
        const int tick = positionAt(*task.minute, first, last);
        if (std::abs(point.y - origin.y) < 1.0f)
            return std::clamp(*task.minute + adjustment, 0, 1435);
        if (y < anchor)
            y = first + (y - first) * (tick - first) / (anchor - first);
        else
            y = tick + (y - anchor) * (last - tick) / (last - anchor);
    }
    return std::clamp(minuteAt(int(std::lround(y)), first, last) + adjustment, 0, 1435);
}
std::optional<Change> Drag::drop() const {
    if (target() == Target::outside || (target() == Target::pool && !task.minute))
        return {};
    Change change;
    change.minute = target() == Target::pool ? -1 : minute();
    return change;
}
float Effect::xScale(Style motion) const {
    if (pressed)
        return 0.98f;
    if (dragging)
        return motion == Style::clay ? 1.035f : 1;
    if (progress >= 1)
        return 1;
    if (motion == Style::clay)
        return 1 + 0.06f * std::sin(progress * 14) * std::exp(-progress * 3);
    return 1;
}
float Effect::yScale(Style motion) const {
    if (pressed)
        return 0.95f;
    if (dragging)
        return motion == Style::clay ? 0.91f : 1;
    if (progress >= 1)
        return 1;
    if (motion == Style::clay)
        return 1 - 0.14f * std::sin(progress * 14) * std::exp(-progress * 3);
    if (motion == Style::magic)
        return 1 + 0.05f * std::sin(progress * 3.14159f);
    return 1;
}
} // namespace aria::ui
