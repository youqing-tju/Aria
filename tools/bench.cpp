#include "fixture.hpp"
#include <algorithm>
#include <chrono>
#include <iomanip>
#include <iostream>
#ifdef __linux__
#include <sys/resource.h>
#endif
using namespace aria;
using namespace aria::ui;
namespace {
using Clock = std::chrono::steady_clock;
size_t checksum = 0;
template <class F> void bench(const std::string& name, int batch, F fn) {
    std::vector<double> samples;
    for (int repeat = 0; repeat < 22; ++repeat) {
        auto start = Clock::now();
        for (int i = 0; i < batch; i++)
            checksum += fn(i);
        const double us = std::chrono::duration<double, std::micro>(Clock::now() - start).count();
        if (repeat > 0)
            samples.push_back(us / batch);
    }
    std::sort(samples.begin(), samples.end());
    std::cout << std::fixed << std::setprecision(3) << name << " batch=" << batch
              << " median_us=" << samples[10] << " p95_us=" << samples[19] << '\n';
}
} // namespace
int main() {
    auto themes = loadThemes("themes");
    auto data = sample::tasks();
    std::cout << "Portable CPU microbenchmarks. Excludes Windows, rasterization, I/O and network.\n"
              << "One discarded warmup, 21 batches. Percentiles of per-operation batch means.\n";
    for (int i = 0; i < 4; ++i) {
        auto view = sample::view(themes[i]);
        auto layout = arrange(data, 0, 0, i == 0, false);
        const auto id = presetId(Style(i));
        bench(id + "_scene", 300, [&](int) { return render(layout, view).items.size(); });
        view.focus = true;
        bench(id + "_focus_scene", 300, [&](int n) {
            view.elapsed = elapsedText(n);
            return render(layout, view).items.size();
        });
        view.drag = Drag{data.back(), {200, 604}, {93, 283}};
        bench(id + "_drag_scene", 300, [&](int n) {
            view.drag->point = {float(30 + n % 120), float(first + n % 290)};
            return render(layout, view).items.size();
        });
        view.drag->point = {130, 380};
        view.drag->magnify();
        bench(id + "_lens_scene", 300, [&](int n) {
            view.drag->point.y = float(340 + n % 80);
            return render(layout, view).items.size();
        });
    }
    bench("tucked_tab_scene", 3000, [&](int) { return renderTab(themes[0], Edge::right).items.size(); });
    auto custom = sample::editorLayout();
    auto layout = arrange(data, 0, 0, true, false);
    auto view = sample::view(custom.global);
    layout.components = custom;
    bench("custom_scene", 300, [&](int) { return render(layout, view).items.size(); });
    view.editing = true;
    view.selected = Component::pool;
    view.canUndo = true;
    bench("editor_scene", 300, [&](int) { return render(layout, view).items.size(); });
    Editor editor;
    editor.toggle();
    layout.components = editor.current();
    if (!editor.begin(layout, {72, 590}, false))
        return 1;
    bench("editor_pointer_snap", 3000, [&](int i) {
        editor.move(layout, {float(68 + i % 15), float(580 - i % 360)}, false);
        layout.components = editor.current();
        return size_t(layout.components[Component::pool].box.y);
    });
    editor.cancel();
    bench("editor_resize_snap", 3000, [&](int i) {
        auto b = transformBox(Component::pool, custom[Component::pool].box, Handle::nw,
                              {float(i % 220), float(i % 100)}, &layout);
        return size_t(b.w + b.h);
    });
    auto json = custom.json().dump();
    bench("layout_preset_decode", 80, [&](int) { return Components::decode(readJson(json)).customized(); });
    Plan plan;
    for (int i = 0; i < 200; ++i) {
        auto task = data[i % data.size()];
        task.id = makeId();
        plan.tasks.push_back(task);
    }
    auto encoded = planJson(plan).dump();
    bench("parse_validate_200_tasks", 8, [&](int) { return decodePlan(readJson(encoded)).tasks.size(); });
    bench("layout_200_tasks", 100,
          [&](int n) { return arrange(plan.list(sample::date), n % 12, n % 7, true, false).hits.size(); });
#ifdef __linux__
    rusage usage{};
    if (!getrusage(RUSAGE_SELF, &usage))
        std::cout << "harness_peak_rss_KiB=" << usage.ru_maxrss << '\n';
#endif
    std::cout << "operation_checksum=" << checksum << '\n';
    return !checksum;
}
