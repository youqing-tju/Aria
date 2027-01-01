#pragma once
#include <initializer_list>

namespace aria::ui {
// Sample the actual mapped banner on both sides and at the center of each row.
template <class Visible> bool sampleBanner(Visible visible) {
    for (float x : {.08f, .5f, .92f})
        for (float y : {.2f, .8f})
            if (!visible(x, y))
                return false;
    return true;
}
} // namespace aria::ui
