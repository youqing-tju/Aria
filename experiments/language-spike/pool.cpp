// A command-line adapter for the actual Aria geometry and style functions.
#include "ui/editor.hpp"
#include <array>
#include <charconv>
#include <cmath>
#include <cstdio>
#include <cstring>

using namespace aria;

int main(int argc, char** argv) {
    std::array<int, 13> a{};
    if (argc != int(a.size()) + 1)
        return 2;
    for (int i = 1; i < argc; ++i) {
        auto end = argv[i] + std::strlen(argv[i]);
        auto& n = a[i - 1];
        auto parsed = std::from_chars(argv[i], end, n);
        if (parsed.ec != std::errc{} || parsed.ptr != end || n < -10000000 || n > 10000000)
            return 2;
    }
    if (a[0] < 0 || a[1] < 0 || a[2] < 1656 || a[3] < 567 || a[0] + a[2] > 3840 || a[1] + a[3] > 6840 ||
        a[4] < 0 || a[4] > 8 || a[7] < 0 || a[10] < 0 || a[12] < 1)
        return 2;
    for (int i = 7; i < 12; ++i)
        if (a[i] < -1 || a[i] > 3)
            return 2;
    Geometry start{a[0] / 10.f, a[1] / 10.f, a[2] / 10.f, a[3] / 10.f};
    Theme global;
    global.set(Slot::tasks, Style(a[7]));
    global.set(Slot::motion, Style(a[10]));
    ComponentSetting setting{start, std::nullopt};
    if (a[8] >= 0)
        setting.preset = a[8];
    if (a[9] >= 0)
        setting.slots[int(Slot::tasks)] = Style(a[9]);
    if (a[11] >= 0)
        setting.slots[int(Slot::motion)] = Style(a[11]);
    int cards = int(setting.resolve(Slot::tasks, global));
    int motion = int(setting.resolve(Slot::motion, global));
    long long sum = 0;
    long x = 0, y = 0, w = 0, h = 0;
    for (int i = 0; i < a[12]; ++i) {
        auto grip = ui::Handle((a[4] + i) % 9);
        ui::Point delta{(a[5] + i % 997) / 10.f, (a[6] - i % 761) / 10.f};
        auto box = ui::transformBox(Component::pool, start, grip, delta);
        x = std::lround(box.x * 10);
        y = std::lround(box.y * 10);
        w = std::lround(box.w * 10);
        h = std::lround(box.h * 10);
        sum += x + 3 * y + 5 * w + 7 * h + 11 * cards + 13 * motion;
    }
    std::printf("%ld %ld %ld %ld %d %d %lld\n", x, y, w, h, cards, motion, sum);
}
