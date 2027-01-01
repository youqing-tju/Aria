#include "locale/text.hpp"
#include "paint.hpp"
#include <algorithm>
#include <cmath>

namespace aria::ui {
namespace {
void diamond(Scene& g, Point p, Color c, float d, float stroke = 1.5f) {
    g.segment({p.x, p.y - d}, {p.x + d, p.y}, c, stroke);
    g.segment({p.x + d, p.y}, {p.x, p.y + d}, c, stroke);
    g.segment({p.x, p.y + d}, {p.x - d, p.y}, c, stroke);
    g.segment({p.x - d, p.y}, {p.x, p.y - d}, c, stroke);
}
void node(Scene& g, Point p, const Tokens& t, Style kind, bool done) {
    Color pin = done ? t.muted : t.pin;
    if (kind == Style::academy) {
        g.fill({p.x - 6, p.y - 4, 12, 8}, t.edge);
        g.fill({p.x - 4, p.y - 6, 8, 12}, t.edge);
        g.fill({p.x - 4, p.y - 3, 8, 6}, t.card);
        g.fill({p.x - 3, p.y - 4, 6, 8}, t.card);
        g.fill({p.x - 2, p.y - 2, 4, 4}, done ? pin : t.gold);
    } else if (kind == Style::magic) {
        g.circle(p, 6, t.paper);
        diamond(g, p, pin, 6);
        star(g, p, t.edge, 3);
    } else if (kind == Style::clay) {
        g.circle({p.x, p.y + 2}, 7, t.shadow);
        g.circle(p, 7, pin);
        g.circle({p.x - 1, p.y - 1}, 5, blend(pin, 0xffffff, .25f));
        g.circle({p.x - 2, p.y - 3}, 1.5f, 0xffffff);
    } else {
        g.circle(p, 6, t.paper);
        g.circle(p, 6, t.gold, 1);
        g.circle(p, 3, pin);
        g.circle({p.x - 1, p.y - 1}, 1, 0xffffff);
    }
}
Color bubble(const std::string& id) {
    constexpr Color palette[] = {0xffc2af, 0xffdf91, 0xb2ebd8, 0xd9cafb, 0xffbfce, 0xbce5ff};
    unsigned index = 0;
    for (auto c : id)
        index = (index * 31 + static_cast<unsigned char>(c)) % 997;
    return palette[index % std::size(palette)];
}
void completeMark(Scene& g, Point c, Box r, Style finish, const Tokens& t, float phase) {
    if (finish == Style::magic) {
        auto red = Color(0x9e3039);
        for (int n = 0; n < 8; ++n) {
            float a = n * .785398f;
            g.circle({c.x + 7 * std::cos(a), c.y + 7 * std::sin(a)}, 3, red);
        }
        g.circle(c, 8, 0xbc443b);
        g.circle(c, 7, 0xf4ab6c, 1);
        star(g, c, 0xffe79e, 4);
        if (phase < 1) {
            for (int i = 0; i < 5; ++i) {
                float a = 1.257f * i + phase;
                float d = 10 + phase * 12;
                star(g, {c.x + std::cos(a) * d, c.y + std::sin(a) * d}, t.gold, 3);
            }
        }
    } else if (finish == Style::clay) {
        float press = phase < 1 ? std::sin(phase * 3.14159f) : 0;
        g.circle(c, 10 - press * 3, 0x4c8779);
        g.circle({c.x, c.y + 1.5f}, 8 - press * 3, 0x7abda7);
        checkMark(g, c, 0x244c44, 2.4f);
    } else if (finish == Style::silver) {
        g.circle(c, 8, 0x385461);
        checkMark(g, c, 0xf9ecca);
        Box seal = {r.x + r.w - 67, r.midY() - 8, 57, 16};
        g.frame(seal, 0x8f3431, 1, 1);
        g.text(seal, tr("CLOSED"), 10, 0x8f3431, true, Align::center, Font::serif);
    } else {
        pixelBox(g, {c.x - 8, c.y - 8, 16, 16}, t.accent, 2);
        checkMark(g, c, t.contrast);
    }
}
} // namespace
void drawTrack(Scene& g, const Layout& layout, const View& v, const Tokens& t) {
    const Style track = v.theme[Slot::timeline];
    g.fill({axis - 1, first, 2, last - first}, t.line);
    for (auto& row : layout.rows) {
        if (!row.task.minute)
            continue;
        float y = row.box.midY();
        g.text({10, y - 13, 54, 26}, hhmm(*row.task.minute), 14, row.task.done ? t.muted : t.ink,
               !row.task.done, Align::right, Font::mono);
        g.segment({axis, float(row.tick)}, {97, y}, t.line, 1.4f);
        g.segment({97, y}, {106, y}, t.line, 1.4f);
        node(g, {axis, float(row.tick)}, t, track, row.task.done);
        if (std::abs(y - row.tick) > 3)
            g.circle({97, y}, 2, t.pin);
    }
}
void drawTask(Scene& g, const Row& row, const View& v, const Tokens& t, bool ghost) {
    const auto& task = row.task;
    Box r = row.box;
    const Style style = v.theme[Slot::tasks], finish = v.theme[Slot::completion],
                motion = v.theme[Slot::motion];
    bool hovered = v.hover.id == task.id;
    bool source = v.drag && v.drag->task.id == task.id && !ghost;
    Effect fx = v.effect.id == task.id ? v.effect : Effect{};
    fx.pressed = v.pressed.id == task.id && !v.drag;
    fx.dragging = ghost;
    if (v.reduced)
        fx = {};
    const float dy =
        fx.progress < 1 && motion == Style::academy ? -3.f * std::sin(fx.progress * 3.14159f) : 0;
    r = {r.midX() - r.w * fx.xScale(motion) / 2, r.midY() - r.h * fx.yScale(motion) / 2 + dy,
         r.w * fx.xScale(motion), r.h * fx.yScale(motion)};
    Color fill = t.card;
    Color ink = t.cardInk;
    if (style == Style::clay)
        fill = blend(bubble(task.id), 0xffffff, task.done ? .47f : .13f);
    if (hovered)
        fill = blend(fill, t.pin, .09f);
    if (source && !v.contrast)
        fill = blend(fill, t.line, .52f);
    if (!v.contrast && (task.done || source))
        ink = blend(ink, fill, .27f);
    switch (style) {
    case Style::academy:
        pixelBox(g, {r.x, r.y + 2, r.w, r.h}, t.shadow, 4);
        pixelBox(g, r, hovered ? t.edge : t.line, 4);
        pixelBox(g, r.inset(1.5f), fill, 2);
        g.fill({r.x + r.w - 8, r.y + 6, 2, r.h - 12}, blend(fill, t.line, .45f));
        g.fill({r.x + r.w - 10, r.midY() - 2, 6, 4}, t.line);
        break;
    case Style::magic:
        pixelBox(g, {r.x + 1, r.y + 2, r.w, r.h}, t.shadow, 3);
        pixelBox(g, r, 0xbd8954, 3);
        pixelBox(g, r.inset(1), fill, 2);
        for (float x : {r.x - 1, r.x + r.w - 4}) {
            g.fill({x, r.y - 1, 5, r.h + 2}, 0x9b633a);
            g.fill({x + 1, r.y, 3, r.h}, 0xe6b970);
            g.fill({x - 1, r.y + 3, 7, 2}, 0xb07a46);
            g.fill({x - 1, r.y + r.h - 5, 7, 2}, 0xb07a46);
        }
        break;
    case Style::clay:
        g.fill({r.x + 1, r.y + 3, r.w, r.h}, blend(t.shadow, t.low, .3f), r.h / 2);
        bevel(g, r, fill, r.h / 2);
        break;
    case Style::silver:
        g.fill({r.x, r.y + 2, r.w, r.h}, t.shadow, 3);
        g.fill({r.x + 4, r.y - 3, 45, 9}, 0xd5b984, 3);
        g.wash(r, blend(fill, 0xffffff, .19f), blend(fill, 0xa8804e, .12f), 3);
        g.frame(r.inset(2), 0xc5af87, 2, .7f);
        if (!task.done || finish != Style::silver) {
            g.frame({r.x + r.w - 17, r.y - 1, 6, 13}, 0x697780, 3, 1.4f);
            g.segment({r.x + r.w - 14, r.y + 3}, {r.x + r.w - 14, r.y + 9}, 0x697780, 1);
        }
        break;
    }
    Point c = {r.x + 19, r.midY()};
    if (!task.done) {
        auto ring = blend(ink, fill, .25f);
        if (style == Style::academy) {
            pixelBox(g, {c.x - 8, c.y - 8, 16, 16}, ring, 2);
            g.fill({c.x - 6, c.y - 6, 12, 12}, fill);
        } else if (style == Style::magic)
            diamond(g, c, ring, 8);
        else if (style == Style::clay) {
            g.circle({c.x, c.y + 1}, 9, blend(fill, 0xffffff, .65f));
            g.circle(c, 9, blend(fill, 0x663443, .34f));
            g.circle({c.x, c.y + 1}, 7, blend(fill, 0xffffff, .45f));
        } else
            g.circle(c, 7, ring, 1.45f);
        if (hovered && v.hover.kind == Action::check)
            checkMark(g, c, ink);
    } else
        completeMark(g, c, r, finish, t, fx.complete ? fx.progress : 1);
    float reserve = task.done && finish == Style::silver ? 74 : (style == Style::silver ? 23 : 14);
    Box title = {r.x + 35, r.y, std::max(1.f, r.w - 35 - reserve), r.h};
    g.text(title, task.title, style == Style::magic ? 16.f : 14.5f, ink, !task.done, Align::left,
           style == Style::magic || style == Style::silver ? Font::serif : Font::normal,
           task.done && finish == Style::academy);
}
} // namespace aria::ui
