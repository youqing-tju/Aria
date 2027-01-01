#include "paint.hpp"
#include <algorithm>
#include <cmath>

namespace aria::ui {
void Scene::fill(Box r, Color c, float radius) {
    wash(r, c, c, radius);
}
void Scene::wash(Box r, Color a, Color b, float radius) {
    Primitive p;
    p.box = r;
    p.color = a;
    p.end = b;
    p.radius = radius;
    items.push_back(std::move(p));
}
void Scene::frame(Box r, Color c, float radius, float width) {
    fill(r, c, radius);
    items.back().stroke = width;
}
void Scene::circle(Point c, float r, Color ink, float pen) {
    fill({c.x - r, c.y - r, 2 * r, 2 * r}, ink);
    items.back().shape = Shape::ellipse;
    items.back().stroke = pen;
}
void Scene::segment(Point a, Point b, Color ink, float width) {
    fill({a.x, a.y, b.x - a.x, b.y - a.y}, ink);
    items.back().shape = Shape::line;
    items.back().stroke = width;
}
void Scene::text(Box box, const std::string& s, float size, Color c, bool bold, Align align, Font face,
                 bool strike) {
    Primitive p;
    p.shape = Shape::text;
    p.box = box;
    p.color = c;
    p.size = size;
    p.align = align;
    p.bold = bold;
    p.font = face;
    p.struck = strike;
    p.value = s;
    items.push_back(std::move(p));
}
void Scene::image(Box box, const std::string& asset, bool pixel) {
    Primitive p;
    p.shape = Shape::image;
    p.box = box;
    p.value = asset;
    p.pixel = pixel;
    items.push_back(std::move(p));
}
Color blend(Color a, Color b, float q) {
    q = std::clamp(q, 0.f, 1.f);
    Color c = 0;
    for (int shift : {0, 8, 16})
        c |= Color(std::lround(((a >> shift) & 255) * (1 - q) + ((b >> shift) & 255) * q)) << shift;
    return c;
}
Tokens tokens(Style palette) {
    switch (palette) {
    case Style::academy:
        return {0xf7fbef, 0xe2f4ec, 0x153f45, 0x446968, 0x94c8bc, 0xfffff5, 0x1b4043,
                0x0f726e, 0xffffff, 0x22605d, 0x15a798, 0xf8bc4b, 0xb3d9cc, Font::normal};
    case Style::magic:
        return {0xffedbe, 0xe9c88c, 0x432337, 0x704d37, 0xb78a54, 0xffedbe, 0x412635,
                0x5c2944, 0xffefc2, 0x613747, 0xac4934, 0xf3c064, 0xc99d61, Font::serif};
    case Style::clay:
        return {0xfff5e9, 0xffe4d8, 0x523443, 0x785458, 0xe4b69f, 0xfff7ee, 0x4d3744,
                0xa54144, 0xfffaf2, 0x9b5554, 0xe86b55, 0xf4a33d, 0xe5b6a2, Font::normal};
    case Style::silver:
        return {0x1c2d38, 0x111d2c, 0xf8e7c1, 0xc0cbd1, 0x617584, 0xf1e7d1, 0x2b323f,
                0xede0be, 0x253442, 0x6f7880, 0xc5e2f0, 0xe9b977, 0x091622, Font::serif};
    }
    return {};
}
void pixelBox(Scene& g, Box b, Color c, float r) {
    g.fill({b.x + r, b.y, b.w - 2 * r, b.h}, c);
    g.fill({b.x, b.y + r, b.w, b.h - 2 * r}, c);
    if (r >= 4)
        g.fill(b.inset(2), c);
}
void bevel(Scene& g, Box r, Color c, float radius) {
    // Soft, nested edge lights. No blur filters or continuously animated shaders.
    Color shade = blend(c, 0x82435b, .25f);
    g.wash(r, blend(c, 0xffffff, .69f), shade, radius);
    g.wash(r.inset(1.5f), blend(c, 0xffffff, .39f), blend(c, shade, .65f), radius - 1.5f);
    g.wash(r.inset(3.3f), blend(c, 0xffffff, .19f), c, radius - 3.3f);
    g.segment({r.x + radius - 2, r.y + 3}, {r.x + r.w - radius - 4, r.y + 3}, blend(c, 0xffffff, .7f),
              1.5f);
}
void star(Scene& g, Point p, Color color, float s) {
    g.fill({p.x - 1, p.y - s, 2, 2 * s}, color);
    g.fill({p.x - s, p.y - 1, 2 * s, 2}, color);
    if (s >= 4)
        g.fill({p.x - 2, p.y - 2, 4, 4}, color);
}
void checkMark(Scene& g, Point c, Color ink, float width) {
    g.segment({c.x - 4.5f, c.y}, {c.x - 1, c.y + 3.5f}, ink, width);
    g.segment({c.x - 1, c.y + 3.5f}, {c.x + 5, c.y - 3.5f}, ink, width);
}
void button(Scene& g, Box r, const Theme& theme, const Tokens& t, bool primary, bool hover, bool pressed) {
    Color base = primary ? t.accent : t.card;
    if (hover)
        base = blend(base, primary ? t.contrast : t.pin, .12f);
    if (pressed)
        base = blend(base, t.ink, .12f);
    switch (theme[Slot::buttons]) {
    case Style::academy:
        pixelBox(g, {r.x, r.y + 2, r.w, r.h}, t.edge, 4);
        pixelBox(g, r, t.edge, 4);
        pixelBox(g, r.inset(2), base, 2);
        g.fill({r.x + 4, r.y + 2, r.w - 8, 2}, blend(base, 0xffffff, .45f));
        break;
    case Style::magic:
        pixelBox(g, {r.x, r.y + 2, r.w, r.h}, 0x312139, 4);
        pixelBox(g, r, t.gold, 4);
        pixelBox(g, r.inset(2), base, 2);
        g.fill({r.x + 4, r.midY() - 1, 2, 2}, t.gold);
        g.fill({r.x + r.w - 6, r.midY() - 1, 2, 2}, t.gold);
        break;
    case Style::clay:
        g.fill({r.x, r.y + 3, r.w, r.h}, t.shadow, r.h / 2);
        bevel(g, r, base, r.h / 2);
        break;
    case Style::silver:
        g.fill({r.x, r.y + 2, r.w, r.h}, 0x112131, 6);
        g.fill(r, base, 6);
        g.frame(r.inset(.5f), 0x967351, 6);
        g.frame(r.inset(3), blend(base, 0x8c714e, .5f), 4);
        break;
    }
}
void drawBackdrop(Scene& g, const View& v, const Tokens& t) {
    auto backdrop = v.theme[Slot::backdrop];
    if (v.contrast) {
        g.fill({0, 0, width, height}, t.paper);
        g.fill({0, banner, width, 2}, t.ink);
        return;
    }
    g.wash({0, banner, width, height - banner}, t.paper, t.low);
    g.image({0, 0, width, banner}, presetId(backdrop),
            backdrop == Style::academy || backdrop == Style::magic);
    switch (backdrop) {
    case Style::academy:
        g.fill({0, banner, width, 3}, t.edge);
        g.fill({4, banner + 3, width - 8, 2}, t.gold);
        for (int x : {5, width - 7}) {
            g.fill({float(x), banner + 5, 2, height - banner - 12}, t.line);
            g.fill({float(x < 10 ? x : x - 11), height - 9, 13, 2}, t.line);
        }
        g.fill({5, height - 7, width - 10, 2}, t.line);
        break;
    case Style::magic:
        g.fill({0, banner, width, 5}, 0x6a3a35);
        g.fill({0, banner + 2, width, 2}, t.gold);
        for (float x : {3.f, float(width - 5)}) {
            g.fill({x, banner + 5, 2, height - banner - 12}, t.line);
            for (float y : {213.f, 540.f, 669.f})
                star(g, {x < 10 ? 9.f : width - 9.f, y}, t.line, 4);
        }
        g.fill({4, height - 7, width - 8, 2}, t.line);
        break;
    case Style::clay:
        g.fill({0, banner - 5, width, 10}, t.paper, 5);
        break;
    case Style::silver:
        g.fill({0, banner, width, 2}, t.gold);
        g.frame({6, banner + 6, width - 12, height - banner - 12}, t.line, 4, .85f);
        for (float x : {10.f, width - 10.f}) {
            g.circle({x, banner + 10}, 2, t.gold);
            g.circle({x, height - 10}, 2, t.gold);
        }
        break;
    }
}
} // namespace aria::ui
