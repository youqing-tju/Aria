// Optional live integration check. A separate transport supplies HTTP bodies.
// The production request builder, cache policy and response parser run unchanged.
#include "core/weather.hpp"
#include <iostream>
using namespace aria;
int main() try {
    int requests = 0;
    const auto instant = now();
    auto data =
        updateWeather(manualWeather("Reykjavik"), instant, [&](Service service, const std::string& path) {
            ++requests;
            std::cout << (service == Service::cities ? "city " : "forecast ") << path << std::endl;
            std::string response;
            require(bool(std::getline(std::cin, response)) && response.size() <= 131072,
                    "Missing response");
            return response;
        });
    require(data.place && data.reading && data.error.empty() && requests == 2,
            "Live response unavailable or invalid");
    auto cached = readWeather(weatherJson(data));
    require(!cached.ready(instant + 299) && cached.reading->observed == data.reading->observed,
            "Weather cache round trip failed");
    std::cout << "PASS Open-Meteo, Linux test transport, Aria parser and cache\n"
              << "observed_epoch=" << data.reading->observed << " fetched_epoch=" << instant << '\n'
              << data.detail(instant) << '\n';
    return 0;
} catch (const std::exception& e) {
    std::cerr << "FAIL " << e.what() << '\n';
    return 1;
}
