#pragma once
#include "core/weather.hpp"
#include <windows.h>
#include <memory>

namespace aria {
constexpr UINT weatherMessage = WM_APP + 17;
class WeatherJob {
    struct Work;
    std::shared_ptr<Work> task;

  public:
    ~WeatherJob();
    void start(HWND target, const Weather& weather, Seconds at);
    void cancel();
    bool active() const { return bool(task); }
    std::optional<Weather> take();
};
// Construct only after explicit foreground consent. No position subscriptions.
class LocationRequest {
    struct Impl;
    std::unique_ptr<Impl> impl;

  public:
    LocationRequest();
    ~LocationRequest();
    std::optional<Place> poll();
};
} // namespace aria
