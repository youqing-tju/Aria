#include "ui/visibility.hpp"
#include "core/store.hpp"
#include <algorithm>
#include <iostream>
using namespace aria;
int main() {
    for (int covered = 0; covered <= 6; ++covered) {
        int point = 0;
        bool visible = ui::sampleBanner([&](float x, float y) {
            if (x <= 0 || x >= 1 || y <= 0 || y >= 1)
                return false;
            return point++ != covered;
        });
        if (visible != (covered == 6) || point != std::min(6, covered + 1))
            return 4;
    }
    std::cout << "PASS All six banner samples required, each covered sample blocks delivery\n";
    auto t = *resolve("2026-12-28", 600);
    Plan p;
    p.add("Synthetic", "2026-12-28", 600, t - 30);
    auto attempt = p.pending(t);
    auto restart = decodePlan(planJson(p));
    auto retry = restart.pending(t + 1);
    std::cout << "Attempt " << attempt.size()
              << " / simulated presentation failure / retries after restart " << retry.size()
              << " (expected 1)\n";
    if (retry.size() != 1)
        return 1;
    for (int command = 0; command < 4; command++) {
        auto changed = restart;
        auto item = changed.tasks.front();
        Change patch;
        if (command == 0)
            patch.done = true;
        if (command == 1)
            patch.minute = 605;
        if (command == 2)
            patch.minute = -1;
        if (command == 3)
            changed.erase(item.id, item.revision);
        else
            changed.edit(item.id, item.revision, patch, t + 2);
        changed.acknowledge(retry);
        if (!changed.pending(t + 3).empty())
            return 6;
        if (command == 1 && changed.pending(t + 300).size() != 1)
            return 7;
    }
    auto delayed = restart;
    delayed.add("Future", "2026-12-28", 605, t - 60);
    auto both = delayed.pending(t + 100000);
    if (both.size() != 1 || both[0].id != retry[0].id)
        return 8;
    std::cout << "PASS Cancellation, completion, reschedule, pool and long deferral\n";
    auto edited = restart;
    edited.tasks.front().revision++;
    edited.acknowledge(retry);
    if (edited.pending(t + 2).size() != 1)
        return 2;
    restart.acknowledge(retry);
    if (!decodePlan(planJson(restart)).pending(t + 2).empty())
        return 3;
    std::cout << "Revision mismatch retained, confirmed restart quiet\n";
    return 0;
}
