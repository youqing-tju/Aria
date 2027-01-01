#pragma once
#include "scene.hpp"

namespace aria::ui {
// Tokens describe contrast pairs. Slots choose shape and ornament independently.
struct Tokens {
    Color paper, low, ink, muted, line, card, cardInk, accent, contrast, edge, pin, gold, shadow;
    Font title;
};
Tokens tokens(Style palette);
void pixelBox(Scene& out, Box rect, Color c, float corner = 3);
void bevel(Scene& out, Box rect, Color c, float radius);
void star(Scene& out, Point center, Color color, float size);
void checkMark(Scene& out, Point center, Color ink, float thickness = 2);
void button(Scene& out, Box rect, const Theme& theme, const Tokens& colors, bool primary, bool hovered,
            bool down);
void drawTrack(Scene& out, const Layout& layout, const View& view, const Tokens& colors);
void drawTask(Scene& out, const Row& row, const View& view, const Tokens& colors, bool ghost = false);
void drawBackdrop(Scene& out, const View& view, const Tokens& colors);
} // namespace aria::ui
