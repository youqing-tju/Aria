#pragma once
#include "editor.hpp"
#include <cstdint>

namespace aria::ui {
using Color = std::uint32_t;
enum class Font { normal, serif, mono };
enum class Align { left, center, right };
enum class Shape { box, ellipse, line, text, image };
struct Primitive {
    Shape shape = Shape::box;
    Box box{};
    Color color = 0, end = 0;
    float radius = 0, stroke = 0, size = 0;
    bool bold = false, struck = false, pixel = false;
    Align align = Align::left;
    Font font = Font::normal;
    std::string value;
};
struct Scene {
    std::vector<Primitive> items;
    void fill(Box box, Color color, float radius = 0);
    void wash(Box box, Color start, Color end, float radius = 0);
    void frame(Box box, Color color, float radius = 0, float width = 1);
    void circle(Point c, float radius, Color color, float width = 0);
    void segment(Point from, Point to, Color color, float width = 1);
    void text(Box box, const std::string& text, float size, Color ink, bool bold = false,
              Align alignment = Align::left, Font font = Font::normal, bool strike = false);
    void image(Box box, const std::string& asset, bool pixel = false);
};
struct Contrast {
    Color paper, ink, selected, selectedInk;
};
struct View {
    std::optional<Contrast> contrast;
    bool pinned = false;
    bool editing = false;
    std::optional<Component> selected;
    bool toolbarTop = false, snapping = true, canUndo = false, canRedo = false;
    Guides guides;
    bool showYear = false;
    Theme theme;
    std::string day, clock, weather;
    std::string elapsed;
    std::string alert;
    std::string companion;
    bool customCompanion = false;
    bool groupedAlert = false;
    bool focus = false;
    bool reduced = false;
    bool today = false;
    bool busyWeather = false;
    Hit hover, pressed, keyboard;
    std::optional<Drag> drag;
    Effect effect;
};
Scene render(const Layout& layout, const View& view);
Scene renderTab(const Theme& theme, Edge side, const std::optional<Contrast>& contrast = {});
Color blend(Color a, Color b, float amount);
} // namespace aria::ui
