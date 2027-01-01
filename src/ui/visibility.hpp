#pragma once
#include "core/model.hpp"
namespace aria::ui {
// Compare visible frame bounds with the physical monitor, never its work area.
inline bool coversDisplay(Area window, Area monitor, bool framedMaximized) {
    return !framedMaximized && window.x <= monitor.x + 1 && window.y <= monitor.y + 1 &&
           window.x + window.w >= monitor.x + monitor.w - 1 &&
           window.y + window.h >= monitor.y + monitor.h - 1;
}
// The shell supplies no window identity with ABN_FULLSCREENAPP. A brief
// grace interval prevents an early raise during the foreground transition.
inline bool suppress(bool locked, bool foregroundFull, unsigned long long until, unsigned long long at) {
    return locked || foregroundFull || at < until;
}
} // namespace aria::ui