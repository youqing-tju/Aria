#pragma once
#include <string>
#include <unordered_map>
namespace aria {
inline bool chinese = false;
inline std::string tr(const std::string& key) {
    if (!chinese)
        return key;
    static const std::unordered_map<std::string, std::string> table{
#include "zh_CN.inc"
    };
    auto end = key.find('\t');
    auto i = table.find(key.substr(0, end));
    if (i == table.end())
        return key;
    return i->second + (end == std::string::npos ? "" : key.substr(end));
}
inline std::string localWeather(std::string s) {
    if (!chinese)
        return s;
    auto pos = s.find("  |  ");
    for (auto token :
         {"Clear", "Fair", "Partly cloudy", "Overcast", "Fog", "Drizzle", "Freezing rain", "Rain", "Snow",
          "Showers", "Storms", "Offline", "Cached", "As of ", "Updated ", "City not found"}) {
        auto at = s.find(token, pos == std::string::npos ? 0 : pos);
        if (at != std::string::npos)
            s.replace(at, std::string(token).size(), tr(token));
    }
    return tr(s);
}
} // namespace aria
