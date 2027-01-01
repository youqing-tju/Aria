#include "locale/text.hpp"
#include "paint.hpp"
#include <algorithm>
#include <cmath>

namespace aria::ui {
namespace {
void clockDigits(Scene& out, const std::string& time, Color ink, Color shade) {
    constexpr int glyphs[][7] = {
        {14, 17, 19, 21, 25, 17, 14}, {4, 12, 4, 4, 4, 4, 14},  {14, 17, 1, 2, 4, 8, 31},
        {30, 1, 1, 14, 1, 1, 30},     {2, 6, 10, 18, 31, 2, 2}, {31, 16, 16, 30, 1, 1, 30},
        {6, 8, 16, 30, 17, 17, 14},   {31, 1, 2, 4, 8, 8, 8},   {14, 17, 17, 14, 17, 17, 14},
        {14, 17, 17, 15, 1, 2, 12},   {0, 0, 4, 0, 4, 0, 0}};
    for (int pass = 0; pass < 2; ++pass) {
        float x = 18;
        for (char c : time) {
            int n = c >= '0' && c <= '9' ? c - '0' : 10;
            if (n == 10)
                x -= 6;
            for (int r = 0; r < 7; ++r)
                for (int col = 0; col < 5; ++col)
                    if (glyphs[n][r] & (16 >> col))
                        out.fill({x + 5 * col, 18.f + 5 * r + (pass == 0 ? 2 : 0), 5, 5},
                                 pass ? ink : shade);
            x += n == 10 ? 24 : 30;
        }
    }
}
void arrow(Scene& g, Box b, Color ink, bool right) {
    float x = b.midX(), y = b.midY(), dx = right ? 3.f : -3.f;
    g.segment({x - dx, y - 6}, {x + dx, y}, ink, 2);
    g.segment({x + dx, y}, {x - dx, y + 6}, ink, 2);
}
void header(Scene& g, const Layout& l, const View& v, const Tokens& t, Component id) {
    const auto bg = v.theme[Slot::backdrop];
    bool pixel = !v.contrast && (bg == Style::academy || bg == Style::magic);
    if (id == Component::clock) {
        if (pixel)
            clockDigits(g, v.clock, bg == Style::academy ? 0xfffbe1 : 0xffdb8c,
                        bg == Style::academy ? 0x023c4b : 0x2b162e);
        else
            g.text({16, 8, 184, 55}, v.clock, 46,
                   v.contrast          ? t.ink
                   : bg == Style::clay ? 0x633e4b
                                       : 0xffedc9,
                   true, Align::left, bg == Style::clay ? Font::normal : Font::serif);
        return;
    }
    auto btn = [&](Action a, bool primary) {
        auto r = l.region(a);
        if (v.pressed.kind == a && !v.reduced)
            r.y += 1.5f;
        button(g, r, v.theme, t, primary, v.hover.kind == a, v.pressed.kind == a);
        return r;
    };
    if (id == Component::pin) {
        auto pin = btn(Action::pin, v.pinned);
        auto x = pin.midX(), y = pin.midY();
        auto ink = v.pinned ? t.contrast : t.cardInk;
        g.fill({x - 4, y - 7, 8, 8}, ink, 2);
        g.fill({x - 6, y, 12, 2}, ink, 1);
        g.segment({x, y + 1}, {x, y + 8}, ink, 1.6f);
        return;
    }
    if (id == Component::menu) {
        auto menu = btn(Action::menu, false);
        for (int i = -1; i <= 1; ++i)
            g.circle({menu.midX() + i * 6, menu.midY()}, 1.8f, t.cardInk);
        return;
    }
    if (id == Component::tuck) {
        auto tuck = btn(Action::tuck, false);
        tuck.x -= 2;
        arrow(g, tuck, t.cardInk, true);
        g.segment({tuck.x + tuck.w - 7, tuck.midY() - 6}, {tuck.x + tuck.w - 7, tuck.midY() + 6}, t.cardInk,
                  1.7f);
        return;
    }
    if (id == Component::weather) {
        auto weather = l.region(Action::weather);
        weather.y -= 1;
        auto label = v.busyWeather ? tr("Checking...") : v.weather;
        weather.w = std::min(161.f, std::max(123.f, 45.f + 7.4f * label.size()));
        Color cloud = bg == Style::magic ? 0x402944 : bg == Style::silver ? 0x253649 : 0xfff9e9;
        Color outline = bg == Style::magic || bg == Style::silver ? 0xffe2a9 : 0x334655;
        if (v.contrast) {
            cloud = t.paper;
            outline = t.ink;
            g.frame(weather.inset(-1), outline, 13);
        }
        if (pixel)
            pixelBox(g, weather, cloud, 3);
        else
            g.fill(weather, cloud, 13);
        const float wx = weather.x + 17, wy = weather.midY();
        g.circle({wx + 3, wy - 2}, 5, 0xf5b548);
        g.circle({wx - 1, wy}, 4, outline);
        g.fill({wx - 8, wy, 15, 5}, outline, 2);
        g.text({wx + 14, weather.y, weather.w - 34, weather.h}, label, 13, outline, true);
        return;
    }
    if (id == Component::companion) {
        if (!v.companion.empty()) {
            auto r = l.region(Action::companion);
            if (!v.customCompanion && !v.reduced && v.theme[Slot::motion] != Style::silver &&
                v.effect.id == "companion")
                r.y -= std::sin(v.effect.progress * 3.14159f) * 7;
            g.image({r.x, r.y, r.w, r.w}, v.companion, true);
        }
        return;
    }
    if (id == Component::notice) {
        auto a = l.region(Action::alert);
        if (a.w == 0)
            a = {12, 101, 360, 43};
        button(g, a, v.theme, t, true, v.hover.kind == Action::alert, false);
        star(g, {a.x + 19, a.midY()}, t.contrast, 5);
        g.text({a.x + 35, a.y, a.w - 54, a.h}, v.alert.empty() ? tr("Reminder preview") : v.alert, 15,
               t.contrast, true);
    } else if (id == Component::focus && v.alert.empty()) {
        auto f = btn(Action::focus, true);
        float x = f.x + 19, y = f.midY();
        if (v.focus)
            g.fill({x - 4, y - 4, 9, 9}, t.contrast, 2);
        else
            for (int i = 0; i < 5; ++i)
                g.fill({x - 4 + 2 * i, y - 5 + i, 2, 11.f - 2 * i}, t.contrast);
        g.text({f.x + 29, f.y, f.w - 38, f.h}, v.focus ? v.elapsed : tr("Focus"), 15, t.contrast, true,
               Align::center, v.focus ? Font::mono : t.title);
    } else if (id == Component::history && v.alert.empty()) {
        auto h = btn(Action::history, false);
        Point p{h.midX(), h.midY()};
        g.circle(p, 7.5f, t.cardInk, 1.65f);
        g.segment(p, {p.x, p.y - 4}, t.cardInk, 1.6f);
        g.segment(p, {p.x + 3, p.y + 1.5f}, t.cardInk, 1.6f);
    }
}
void navigation(Scene& g, const Layout& l, const View& v, const Tokens& t, Component id) {
    auto hovered = [&](Action action) {
        auto box = l.region(action);
        if (v.hover.kind == action)
            g.fill(box, blend(t.paper, t.pin, .14f), 8);
        return box;
    };
    if (id == Component::previous || id == Component::next) {
        bool next = id == Component::next;
        arrow(g, hovered(next ? Action::next : Action::previous), t.ink, next);
        return;
    }
    if (id == Component::date) {
        std::string day = weekDate(v.day);
        if (v.showYear)
            day = day.substr(5) + ", " + v.day.substr(0, 4);
        if (chinese)
            day = v.showYear ? v.day
                             : std::to_string(std::stoi(v.day.substr(5, 2))) + tr("month") +
                                   std::to_string(std::stoi(v.day.substr(8))) + tr("day");
        g.text(hovered(Action::day), day, 16.5f, t.ink, true, Align::center, t.title);
        if (v.today)
            g.fill({92, 199, 32, 2}, t.pin, 1);
        return;
    }
    if (id == Component::add) {
        auto add = l.region(Action::add);
        button(g, add, v.theme, t, true, v.hover.kind == Action::add, v.pressed.kind == Action::add);
        g.segment({add.x + 14, add.midY()}, {add.x + 24, add.midY()}, t.contrast, 2);
        g.segment({add.x + 19, add.midY() - 5}, {add.x + 19, add.midY() + 5}, t.contrast, 2);
        g.text({add.x + 28, add.y, add.w - 35, add.h}, tr("Task"), 15, t.contrast, true, Align::center,
               t.title);
        return;
    }
    if (id == Component::timedPage || id == Component::poolPage) {
        bool timed = id == Component::timedPage;
        int current = timed ? l.timedPage : l.poolPage;
        int count = timed ? l.timedPages() : l.poolPages();
        auto b = hovered(timed ? Action::timedPage : Action::poolPage);
        if (b.w == 0)
            b = timed ? Box{210, 166, 62, 32} : Box{297, poolTop + 4, 71, 28};
        g.text(b, std::to_string(current + 1) + "/" + std::to_string(std::max(1, count)) + " >", 13, t.ink,
               true, Align::center);
        return;
    }
    g.fill({17, poolTop, 350, 1}, t.line);
    const auto poolLabel = v.theme[Slot::tasks] == Style::silver ? "Case pool" : "Task pool";
    g.text({17, poolTop + 3, 154, 28}, tr(poolLabel) + "  " + std::to_string(l.poolCount), 15, t.ink, true,
           Align::left, t.title);
    if (l.poolPages() <= 1 && l.poolCount && !(v.editing && v.selected == Component::poolPage))
        g.text({168, poolTop + 4, 199, 27}, tr("Drag to the line"), 13, t.muted, false, Align::right);
    if (!l.poolCount) {
        g.text({18, 590, 345, 56}, tr("New tasks land here"), 14, t.muted, false, Align::center, t.title);
    }
}
void dragPreview(Scene& g, const View& v, const Tokens& t) {
    if (!v.drag)
        return;
    auto& drag = *v.drag;
    auto p = drag.point;
    if (drag.target() == Target::outside)
        return;
    if (drag.target() == Target::pool) {
        g.fill({12, poolTop + 5, width - 24, height - poolTop - 17}, t.paper, 8);
        g.frame({12, poolTop + 5, width - 24, height - poolTop - 17}, t.pin, 8, 2);
        g.text({22, poolTop + 12, width - 44, 40}, tr("Drop to clear the time"), 15, t.ink, true,
               Align::center);
        drawTask(g, {drag.task, {60, poolTop + 61, 264, 34}, -1}, v, t, true);
        return;
    }
    int minute = drag.minute();
    float y = std::clamp(p.y, float(first), float(last));
    if (drag.anchorY >= 0) {
        g.fill({6, std::max(208.f, y - 54), 89, std::min(544.f, y + 54) - std::max(208.f, y - 54)},
               blend(t.paper, t.pin, .09f), 14);
        for (int step = -5; step <= 5; ++step) {
            float ty = y + 10 * step;
            if (ty < 211 || ty > 542 || !step)
                continue;
            auto sample = drag;
            sample.point.y = ty;
            if (ty < first || ty > last)
                continue;
            g.segment({axis - 5, ty}, {axis + 5, ty}, t.pin, 1.4f);
            if (std::abs(step) == 4)
                g.text({8, ty - 9, 57, 18}, hhmm(sample.minute()), 12, t.ink, true, Align::center,
                       Font::mono);
        }
    }
    g.fill({axis - 1, first, 2, last - first}, t.pin);
    g.circle({axis, y}, 7, t.accent);
    g.circle({axis, y}, 3, t.contrast);
    bool left = p.x < axis;
    auto time = Box{left ? 94.f : 9.f, y - 15, 61, 30};
    auto r = Box{left ? 165.f : 99.f, y - 17, left ? 205.f : 270.f, 34};
    g.fill(time, t.accent, 7);
    g.text(time, hhmm(minute), 15, t.contrast, true, Align::center, Font::mono);
    drawTask(g, {drag.task, r, int(y)}, v, t, true);
}
Tokens colors(const Theme& theme, const std::optional<Contrast>& high) {
    if (!high)
        return tokens(theme[Slot::palette]);
    const auto& [paper, ink, selected, active] = *high;
    return {paper, paper, ink, ink, ink, paper, ink, selected, active, ink, ink, ink, paper, Font::normal};
}
void drawEditor(Scene& g, const Layout& layout, const View& v, const Tokens& t) {
    const auto active = v.contrast ? t.accent : t.gold;
    const auto frame = v.contrast ? t.ink : blend(t.line, t.ink, .36f);
    for (int i = 0; i < componentCount; ++i) {
        auto id = static_cast<Component>(i);
        if (v.selected == id || !layout.shown(id))
            continue;
        auto b = layout.components[id].box;
        g.frame({b.x, b.y, b.w, b.h}, frame, 3);
    }
    if (v.guides.x)
        g.segment({*v.guides.x, 0}, {*v.guides.x, height}, t.pin, 1.5f);
    if (v.guides.y)
        g.segment({0, *v.guides.y}, {width, *v.guides.y}, t.pin, 1.5f);
    std::string hint = tr("Drag to move. Right-click to style.");
    if (v.selected) {
        auto id = *v.selected;
        auto b = layout.components[id].box;
        Box bounds{b.x, b.y, b.w, b.h};
        g.frame(bounds.inset(1), t.ink, 3, 3);
        g.frame(bounds.inset(1), active, 3, 1.8f);
        for (auto handle : handles) {
            auto r = handleBox(b, handle);
            g.fill(r, active, 1.5f);
            g.frame(r, t.ink, 1.5f);
        }
        auto number = [](float v) { return std::to_string(int(std::round(v))); };
        hint = tr(componentTitle(id)) + "    " + number(b.x) + ", " + number(b.y) + "    " + number(b.w) +
               " x " + number(b.h) + "    " +
               (layout.components[id].visualOverride() ? tr("Local style") : tr("Global style"));
    }
    auto bar = toolbar(v.toolbarTop);
    g.fill(bar, t.paper, 9);
    g.frame(bar, t.edge, 9, 1.5f);
    g.text({14, bar.y + 1, 315, 22}, hint, 12, t.ink, true);
    auto flip = toolBox(Tool::flip, v.toolbarTop);
    float dy = v.toolbarTop ? 3.f : -3.f;
    g.segment({flip.midX() - 5, flip.midY() - dy}, {flip.midX(), flip.midY() + dy}, t.ink, 1.8f);
    g.segment({flip.midX(), flip.midY() + dy}, {flip.midX() + 5, flip.midY() - dy}, t.ink, 1.8f);
    auto tool = [&](Tool action, const char* name, bool enabled, bool selected) {
        auto r = toolBox(action, v.toolbarTop);
        g.fill(r, selected ? t.accent : t.card, 6);
        g.frame(r, selected ? t.accent : t.line, 6);
        g.text(r, tr(name), 13,
               selected  ? t.contrast
               : enabled ? t.cardInk
                         : blend(t.cardInk, t.card, .48f),
               true, Align::center);
    };
    tool(Tool::undo, "Undo", v.canUndo, false);
    tool(Tool::redo, "Redo", v.canRedo, false);
    tool(Tool::snap, "Snap", true, v.snapping);
    tool(Tool::menu, "Layout", true, false);
    tool(Tool::done, "Done", true, true);
}
} // namespace

Scene render(const Layout& l, const View& source) {
    View plain;
    if (source.contrast) {
        plain = source;
        plain.reduced = true;
        plain.theme = preset(Style::academy);
        plain.companion.clear();
    }
    const View& v = source.contrast ? plain : source;
    Scene g;
    g.items.reserve(380);
    auto t = colors(v.theme, v.contrast);
    drawBackdrop(g, v, t);
    auto component = [&](Component id, auto draw, bool overlay = false) {
        bool placeholder = !l.shown(id);
        if (placeholder && (!v.editing || v.selected != id))
            return;
        const auto& setting = l.components[id];
        bool visual = !v.contrast && setting.visualOverride();
        std::optional<View> overrideView;
        if (visual || (!v.contrast && setting.slots[int(Slot::motion)])) {
            overrideView = v;
            for (int i = 0; i < slotCount; ++i) {
                auto slot = static_cast<Slot>(i);
                overrideView->theme.set(slot, setting.resolve(slot, v.theme));
            }
        }
        const auto& local = overrideView ? *overrideView : v;
        auto start = g.items.size();
        auto a = defaultGeometry(id), b = setting.box;
        auto localTokens = visual ? colors(local.theme, local.contrast) : t;
        bool moved = !(a == b);
        // A drag preview is painted on the existing scene. Painting a second backing plate
        // here would erase all neighboring tasks in a moved or locally styled timeline.
        bool panel = id == Component::clock || id == Component::timeline || id == Component::pool ||
                     id == Component::date || id == Component::previous || id == Component::next ||
                     id == Component::timedPage || id == Component::poolPage;
        if (!overlay &&
            (placeholder || ((moved || visual) && panel) || (visual && id == Component::companion))) {
            auto bg = localTokens.paper;
            if (!v.contrast && id == Component::clock) {
                auto style = local.theme[Slot::backdrop];
                bg = style == Style::academy  ? 0x25566b
                     : style == Style::magic  ? 0x402944
                     : style == Style::silver ? 0x253649
                                              : 0xffded3;
            }
            g.fill({a.x, a.y, a.w, a.h}, bg, 6);
            g.frame({a.x, a.y, a.w, a.h}, localTokens.line, 6);
        }
        if (placeholder && id != Component::notice && id != Component::timedPage &&
            id != Component::poolPage)
            g.text({a.x, a.y, a.w, a.h}, tr(componentTitle(id)), 12, localTokens.ink, true, Align::center);
        else
            draw(local, localTokens);
        if (!moved)
            return;
        float scale = std::min(b.w / a.w, b.h / a.h);
        for (size_t i = start; i < g.items.size(); ++i) {
            auto& p = g.items[i];
            p.box = mapBox(p.box, id, l.components);
            p.radius *= scale;
            p.stroke *= scale;
            p.size *= scale;
        }
    };
    for (int i = 0; i < int(Component::timeline); ++i) {
        auto id = static_cast<Component>(i);
        component(id, [&](const View& v, const Tokens& t) {
            if (id < Component::previous)
                header(g, l, v, t, id);
            else
                navigation(g, l, v, t, id);
        });
    }
    component(Component::timeline, [&](const View& v, const Tokens& t) {
        std::vector<float> neighbors;
        bool zoom = v.drag && v.drag->target() == Target::timeline && v.drag->anchorY >= 0;
        if (!zoom)
            drawTrack(g, l, v, t);
        for (auto& row : l.rows) {
            if (!row.task.minute)
                continue;
            if (!zoom) {
                drawTask(g, row, v, t);
                continue;
            }
            // Reproject the visible neighbors through the same monotone lens.
            auto probe = *v.drag;
            float low = first, high = last;
            for (int i = 0; i < 10; i++) {
                probe.point.y = (low + high) / 2;
                if (probe.minute() < *row.task.minute)
                    low = probe.point.y;
                else
                    high = probe.point.y;
            }
            if (std::abs(high - std::clamp(v.drag->point.y, float(first), float(last))) < 68)
                continue;
            if (row.task.id == probe.task.id)
                continue;
            auto near = row;
            near.box.y = high - 17;
            near.tick = int(high);
            bool crowded = false;
            for (auto y : neighbors)
                if (std::abs(y - high) < 38)
                    crowded = true;
            if (crowded)
                continue;
            neighbors.push_back(high);
            drawTask(g, near, v, t);
            g.text({9, high - 13, 54, 26}, hhmm(*near.task.minute), 14, t.muted, false, Align::center,
                   Font::mono);
            g.circle({axis, high}, 4, t.pin);
        }
    });
    component(Component::pool, [&](const View& v, const Tokens& t) {
        navigation(g, l, v, t, Component::pool);
        for (auto& row : l.rows)
            if (!row.task.minute)
                drawTask(g, row, v, t);
    });
    component(Component::poolPage,
              [&](const View& v, const Tokens& t) { navigation(g, l, v, t, Component::poolPage); });
    if (v.drag && v.drag->target() != Target::outside) {
        auto id = v.drag->target() == Target::pool ? Component::pool : Component::timeline;
        component(id, [&](const View& v, const Tokens& t) { dragPreview(g, v, t); }, true);
    }
    if (v.keyboard.kind != Action::none && !v.drag && !v.editing) {
        auto area = l.physicalArea(v.keyboard);
        g.frame(area.inset(-2), t.ink, 5, 2);
        g.frame(area.inset(-3), t.paper, 6, 1);
    }
    // A real reminder must remain above the editor for the native visibility check.
    if (v.editing && !v.alert.empty())
        drawEditor(g, l, v, t);
    component(Component::notice,
              [&](const View& v, const Tokens& t) { header(g, l, v, t, Component::notice); });
    if (v.editing && v.alert.empty())
        drawEditor(g, l, v, t);
    g.frame({.5f, .5f, width - 1, height - 1}, t.edge, 0, 1);
    return g;
}
Scene renderTab(const Theme& theme, Edge side, const std::optional<Contrast>& contrast) {
    Scene g;
    auto t = colors(theme, contrast);
    g.fill({0, 0, 20, 80}, t.edge);
    g.fill({2, 2, 16, 76}, t.card, 6);
    arrow(g, {0, 24, 20, 32}, t.cardInk, side == Edge::left);
    g.circle({10, 14}, 2, t.pin);
    g.circle({10, 66}, 2, t.pin);
    return g;
}
} // namespace aria::ui
