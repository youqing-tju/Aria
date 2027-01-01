#include "locale/text.hpp"
// A development-only static scene backend. No input from a real profile.
#include "fixture.hpp"
#include <fstream>
#include <iomanip>
#include <iostream>
#include <sstream>

using namespace aria;
using namespace aria::ui;
namespace {
std::string rgb(Color c) {
    std::ostringstream out;
    out << '#' << std::setw(6) << std::setfill('0') << std::hex << c;
    return out.str();
}
std::string escape(const std::string& text) {
    std::string result;
    for (char c : text) {
        if (c == '&')
            result += "&amp;";
        else if (c == '<')
            result += "&lt;";
        else if (c == '>')
            result += "&gt;";
        else if (c == '"')
            result += "&quot;";
        else
            result += c;
    }
    return result;
}
std::string position(Box b) {
    std::ostringstream s;
    s << " x=\"" << b.x << "\" y=\"" << b.y << "\" width=\"" << b.w << "\" height=\"" << b.h << "\"";
    return s.str();
}
std::string png(const fs::path& path) {
    constexpr char code[] = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
    auto bytes = readText(path, 1024 * 1024);
    std::string data = "data:image/png;base64,";
    for (size_t i = 0; i < bytes.size(); i += 3) {
        unsigned v = static_cast<unsigned char>(bytes[i]) << 16;
        if (i + 1 < bytes.size())
            v |= static_cast<unsigned char>(bytes[i + 1]) << 8;
        if (i + 2 < bytes.size())
            v |= static_cast<unsigned char>(bytes[i + 2]);
        data += code[v >> 18];
        data += code[(v >> 12) & 63];
        data += i + 1 < bytes.size() ? code[(v >> 6) & 63] : '=';
        data += i + 2 < bytes.size() ? code[v & 63] : '=';
    }
    return data;
}
void write(const fs::path& file, const Scene& scene, const std::optional<Pack>& pack = {},
           bool tab = false) {
    std::ofstream out(file);
    out.exceptions(std::ios_base::badbit | std::ios_base::failbit);
    const int w = tab ? 20 : width, h = tab ? 80 : height;
    out << "<svg xmlns=\"http://www.w3.org/2000/svg\" xmlns:xlink=\"http://www.w3.org/1999/xlink\" "
        << "width=\"" << w * 2 << "\" height=\"" << h * 2 << "\" viewBox=\"0 0 " << w << ' ' << h << "\">\n"
        << "<title>Aria | Static scene preview with synthetic data</title>\n";
    int index = 0;
    for (const auto& p : scene.items) {
        ++index;
        const Box b = p.box;
        if (p.shape == Shape::text) {
            const auto x = p.align == Align::center ? b.midX() : p.align == Align::right ? b.x + b.w : b.x;
            const auto anchor = p.align == Align::center  ? "middle"
                                : p.align == Align::right ? "end"
                                                          : "start";
            const auto face = chinese && p.font != Font::mono ? "Noto Sans CJK SC"
                              : p.font == Font::normal        ? "Liberation Sans"
                              : p.font == Font::mono          ? "Liberation Mono"
                                                              : "Liberation Serif";
            out << "<clipPath id=\"c" << index << "\"><rect" << position(b) << "/></clipPath>\n";
            out << "<text clip-path=\"url(#c" << index << ")\" fill=\"" << rgb(p.color) << "\" x=\"" << x
                << "\" y=\"" << b.midY() + p.size * .34 << "\" font-family=\"" << face << "\" font-size=\""
                << p.size << "\" font-weight=\"" << (p.bold ? 700 : 400) << "\" text-anchor=\"" << anchor
                << "\"" << (p.struck ? " text-decoration=\"line-through\"" : "") << ">" << escape(p.value)
                << "</text>\n";
            continue;
        }
        if (p.shape == Shape::image) {
            auto path = pack && p.value.find("pack") == 0 ? pack->sprite(p.value.back() - '1')
                                                          : fs::path("assets") / (p.value + ".png");
            out << "<image" << position(b) << " xlink:href=\"" << png(path) << "\""
                << (p.pixel ? " style=\"image-rendering:optimizeSpeed\"" : "") << "/>\n";
            continue;
        }
        auto fill = rgb(p.color);
        if (p.color != p.end) {
            out << "<defs><linearGradient id=\"g" << index << "\" x2=\"0\" y2=\"1\">"
                << "<stop offset=\"0\" stop-color=\"" << fill << "\"/><stop offset=\"1\" stop-color=\""
                << rgb(p.end) << "\"/></linearGradient></defs>\n";
            fill = "url(#g" + std::to_string(index) + ")";
        }
        if (p.shape == Shape::box)
            out << "<rect" << position(b) << " rx=\"" << p.radius << "\"";
        else if (p.shape == Shape::ellipse)
            out << "<ellipse cx=\"" << b.midX() << "\" cy=\"" << b.midY() << "\" rx=\"" << b.w / 2
                << "\" ry=\"" << b.h / 2 << "\"";
        else
            out << "<line x1=\"" << b.x << "\" y1=\"" << b.y << "\" x2=\"" << b.x + b.w << "\" y2=\""
                << b.y + b.h << "\"";
        if (p.stroke > 0)
            out << " fill=\"none\" stroke-linecap=\"round\" stroke=\"" << fill << "\" stroke-width=\""
                << p.stroke << "\"";
        else
            out << " fill=\"" << fill << "\"";
        out << "/>\n";
    }
    out << "</svg>\n";
    std::cout << "Rendered " << file.filename().string() << " (" << scene.items.size() << " primitives)\n";
}
} // namespace
int main(int argc, char** argv) try {
    bool customLayout = argc == 4 && std::string(argv[2]) == "--layout";
    require(argc == 2 || argc == 3 || customLayout,
            "Usage: preview OUTPUT_FOLDER [COMPANIONS_FOLDER|THEME_JSON|--layout PRESET_JSON]");
    fs::path root = argv[1];
    fs::create_directories(root);
    auto themes = loadThemes("themes");
    auto tasks = sample::tasks();
    auto show = [&](const std::string& name, const View& v, const std::vector<Task>& data,
                    const std::optional<Pack>& pack = {}) {
        auto layout = arrange(data, 0, 0, !v.companion.empty(), !v.alert.empty());
        write(root / (name + ".svg"), render(layout, v), pack);
    };
    auto showLayout = [&](const Components& settings) {
        for (bool zh : {false, true}) {
            chinese = zh;
            auto v = sample::view(settings.global);
            if (settings[Component::companion].visualOverride())
                v.companion = "friend1";
            auto data = tasks;
            std::string suffix = zh ? "-zh.svg" : ".svg";
            if (zh) {
                v.weather = localWeather(v.weather);
                for (auto& task : data)
                    task.title = tr(task.title);
            }
            auto layout = arrange(data, 0, 0, !v.companion.empty(), false);
            layout.components = settings;
            write(root / ("custom-layout" + suffix), render(layout, v));
            v.editing = true;
            v.canUndo = true;
            v.selected = Component::pool;
            auto box = settings[Component::pool].box;
            v.toolbarTop = box.y + box.h / 2 > height / 2;
            write(root / ("layout-editor" + suffix), render(layout, v));
            v.editing = false;
            v.selected.reset();
            v.drag = Drag{data[4], {120, 603}, {156, 380}};
            v.drag->magnify();
            write(root / ("layout-lens" + suffix), render(layout, v));
        }
        chinese = false;
    };
    if (customLayout) {
        showLayout(readPreset(argv[3], themes.front()));
        return 0;
    }
    if (argc == 3 && fs::is_regular_file(argv[2])) {
        auto custom = decodeTheme(readJson(readText(argv[2], 4096)));
        show("custom-manifest", sample::view(custom), tasks);
        return 0;
    }
    if (argc == 3) {
        const auto pack = loadPack(argv[2]);
        for (int i = 1; i <= 4; ++i) {
            auto v = sample::view(themes.front());
            v.customCompanion = true;
            v.companion = "pack" + std::to_string(i);
            show("portrait-" + std::to_string(i), v, tasks, pack);
        }
        return 0;
    }
    for (int i = 0; i < 4; ++i) {
        auto v = sample::view(themes[i]);
        v.focus = i == 2;
        show(presetId(Style(i)), v, tasks);
    }
    auto v = sample::view(themes.front());
    auto review = v;
    review.pinned = true;
    review.focus = true;
    show("pin-en", review, tasks);
    chinese = true;
    review.pinned = false;
    review.focus = false;
    review.weather = localWeather(v.weather);
    auto translated = tasks;
    for (auto& task : translated)
        task.title = tr(task.title);
    review.drag = Drag{translated[4], {120, 603}, {156, 380}};
    review.drag->magnify();
    show("lens-zh", review, translated);
    review.drag.reset();
    review.alert = "10:40   " + translated[1].title;
    show("dock-zh", review, translated);
    chinese = false;
    write(root / "tab.svg", renderTab(v.theme, Edge::right), {}, true);
    v.weather = "Set weather";
    show("empty", v, {});
    v.weather = "Offline";
    v.drag = Drag{tasks[4], {88, 605}, {55, 292}};
    show("before-drop", v, tasks);
    v.drag->point = {153, 451};
    show("drag-right", v, tasks);
    v.drag = Drag{tasks[1], {156, 354}, {180, 604}};
    show("unschedule", v, tasks);
    v.drag.reset();
    v.alert = "10:40   Finish sky study";
    show("due", v, tasks);
    v.alert.clear();
    v.theme.set(Slot::buttons, Style::clay);
    v.theme.set(Slot::tasks, Style::magic);
    v.theme.set(Slot::completion, Style::silver);
    show("mixed", v, tasks);
    auto settings = sample::editorLayout();
    showLayout(settings);
    saveText(root / "custom-layout.json", settings.json().dump() + "\n");
    return 0;
} catch (const std::exception& e) {
    std::cerr << e.what() << '\n';
    return 1;
}
