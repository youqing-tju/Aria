#include "weather.hpp"
#include <cmath>
#include <cstdio>
#include <sstream>
#include <iomanip>

namespace aria {
namespace {
std::string escape(const std::string& value) {
    std::string out;
    constexpr char hex[] = "0123456789ABCDEF";
    for (unsigned char c : value) {
        if ((c >= 'A' && c <= 'Z') || (c >= 'a' && c <= 'z') || (c >= '0' && c <= '9') || c == '-' ||
            c == '_' || c == '.' || c == '~')
            out += char(c);
        else {
            out += '%';
            out += hex[c >> 4];
            out += hex[c & 15];
        }
    }
    return out;
}
double finite(const Json& j) {
    auto n = j.number_value();
    require(j.is_number() && std::isfinite(n), "Invalid weather value");
    return n;
}
Reading parseReading(const Json& j) {
    auto temperature = finite(j["temperature_2m"]);
    require(temperature >= -120 && temperature <= 80, "Invalid air temperature");
    int code = static_cast<int>(integer(j["weather_code"], 99));
    require(!condition(code).empty(), "Unknown weather code");
    return {static_cast<int>(std::round(temperature)), code, integer(j["time"])};
}
std::string stamp(Seconds instant, Seconds at) {
    auto t = appTime(instant);
    return (dayAt(instant) == dayAt(at) ? "" : dayAt(instant).substr(5) + " ") +
           hhmm(t.tm_hour * 60 + t.tm_min);
}
} // namespace
std::string condition(int code) {
    switch (code) {
    case 0:
        return "Clear";
    case 1:
        return "Fair";
    case 2:
        return "Partly cloudy";
    case 3:
        return "Overcast";
    case 45:
    case 48:
        return "Fog";
    case 51:
    case 53:
    case 55:
        return "Drizzle";
    case 56:
    case 57:
    case 66:
    case 67:
        return "Freezing rain";
    case 61:
    case 63:
    case 65:
        return "Rain";
    case 71:
    case 73:
    case 75:
    case 77:
    case 85:
    case 86:
        return "Snow";
    case 80:
    case 81:
    case 82:
        return "Showers";
    case 95:
    case 96:
    case 99:
        return "Storms";
    default:
        return {};
    }
}
Place coarse(double latitude, double longitude, const std::string& name) {
    require(std::isfinite(latitude) && std::abs(latitude) <= 90 && std::isfinite(longitude) &&
                std::abs(longitude) <= 180 && safeText(name, 100),
            "Invalid weather location");
    return {std::round(latitude * 10) / 10, std::round(longitude * 10) / 10, name};
}
Weather manualWeather(const std::string& name) {
    Weather w;
    w.city = trimmed(name);
    require(safeText(w.city, 80) && w.city.size() >= 2, "Enter a city of 2 to 80 characters");
    return w;
}
bool Weather::ready(Seconds at, bool manual) const {
    if (!enabled())
        return false;
    if (!attempted || at < attempted - 300)
        return true;
    return at - attempted >= (manual ? 60 : (!error.empty() ? 900 : 1800));
}
std::string Weather::summary(Seconds at) const {
    if (!enabled())
        return "Set weather";
    if (!reading)
        return error.empty() ? "Checking..." : error;
    auto value = std::to_string(reading->celsius) + "\xC2\xB0"
                                                    "C";
    if (!error.empty())
        return value + "  Offline";
    if (at - reading->observed > 5400 || at < reading->observed - 900)
        return value + "  Cached";
    return value + "  " + condition(reading->code);
}
std::string Weather::detail(Seconds at) const {
    if (!enabled())
        return "Weather is off";
    std::string s = place ? place->name : city;
    if (reading) {
        s += "  |  " + std::to_string(reading->celsius) +
             "\xC2\xB0"
             "C " +
             condition(reading->code);
        s += "  |  As of " + stamp(reading->observed, at);
        s += "  |  Updated " + stamp(fetched, at);
    }
    if (!error.empty())
        s += "  |  " + error;
    return s;
}
Weather updateWeather(Weather w, Seconds at, const Fetch& fetch) {
    if (!w.enabled() || !w.ready(at, true))
        return w;
    w.attempted = at;
    try {
        if (!w.place) {
            auto result = readJson(fetch(Service::cities, "/v1/search?name=" + escape(w.city) +
                                                              "&count=1&language=en&format=json"));
            require(result.is_object() && !result["error"].bool_value(), "Geocoder unavailable");
            if (result["results"].array_items().empty()) {
                w.error = "City not found";
                return w;
            }
            const Json& first = result["results"].array_items().front();
            auto label = first["name"].string_value();
            auto country = first["country_code"].string_value();
            if (!country.empty())
                label += ", " + country;
            w.place = coarse(finite(first["latitude"]), finite(first["longitude"]), label);
        }
        std::ostringstream request;
        request.imbue(std::locale::classic());
        request << std::fixed << std::setprecision(1) << "/v1/forecast?latitude=" << w.place->latitude
                << "&longitude=" << w.place->longitude
                << "&current=temperature_2m,weather_code&timezone=GMT&timeformat=unixtime";
        auto value = readJson(fetch(Service::forecast, request.str()));
        require(value["current_units"]["temperature_2m"].string_value() == "\xC2\xB0"
                                                                           "C" &&
                    value["current_units"]["time"].string_value() == "unixtime",
                "Unexpected forecast units");
        auto reading = parseReading(value["current"]);
        require(reading.observed > 0 && reading.observed <= at + 900 && at - reading.observed <= 5400,
                "Stale weather response");
        w.reading = reading;
        w.fetched = at;
        w.error.clear();
    } catch (const std::exception&) {
        w.error = "Offline";
    }
    return w;
}
Json weatherJson(const Weather& w) {
    Object value{{"city", w.city},
                 {"attempted", double(w.attempted)},
                 {"fetched", double(w.fetched)},
                 {"error", w.error}};
    if (w.place)
        value["place"] =
            Object{{"lat", w.place->latitude}, {"lon", w.place->longitude}, {"label", w.place->name}};
    if (w.reading)
        value["current"] = Object{{"temperature_2m", w.reading->celsius},
                                  {"weather_code", w.reading->code},
                                  {"time", double(w.reading->observed)}};
    return value;
}
Weather readWeather(const Json& j) {
    Weather w;
    if (!j["city"].string_value().empty())
        w = manualWeather(j["city"].string_value());
    if (!j["place"].is_null()) {
        auto& p = j["place"];
        w.place = coarse(finite(p["lat"]), finite(p["lon"]), p["label"].string_value());
    }
    if (!w.enabled())
        return {};
    w.attempted = integer(j["attempted"]);
    w.fetched = integer(j["fetched"]);
    w.error = j["error"].string_value();
    require(w.error.empty() || w.error == "Offline" || w.error == "City not found", "Invalid cache");
    if (!j["current"].is_null()) {
        w.reading = parseReading(j["current"]);
        require(w.place && w.fetched && w.reading->observed, "Missing weather cache fields");
    }
    return w;
}
} // namespace aria
