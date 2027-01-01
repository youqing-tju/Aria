#pragma once
#include "store.hpp"

namespace aria {
struct Place {
    double latitude = 0, longitude = 0;
    std::string name;
};
struct Reading {
    int celsius = 0, code = 0;
    Seconds observed = 0;
};
struct Weather {
    std::string city;
    std::optional<Place> place;
    std::optional<Reading> reading;
    Seconds attempted = 0;
    Seconds fetched = 0;
    std::string error;
    bool enabled() const { return place || !city.empty(); }
    bool ready(Seconds at, bool manual = false) const;
    std::string summary(Seconds at) const;
    std::string detail(Seconds at) const;
};
enum class Service { cities, forecast };
using Fetch = std::function<std::string(Service, const std::string&)>;
Place coarse(double latitude, double longitude, const std::string& name);
Weather manualWeather(const std::string& city);
Weather updateWeather(Weather previous, Seconds at, const Fetch& fetch);
Json weatherJson(const Weather& state);
Weather readWeather(const Json& row);
std::string condition(int code);
} // namespace aria
