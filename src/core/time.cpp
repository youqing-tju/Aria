#include "model.hpp"
#include <algorithm>
#include <array>
#include <cmath>
#include <cstdio>

namespace aria {
namespace {
int digits(std::string_view s) {
    int result = 0;
    for (char c : s) {
        if (c < '0' || c > '9')
            return -1;
        result = result * 10 + c - '0';
    }
    return result;
}
int monthLength(int y, int m) {
    const int n[] = {0, 31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31};
    return n[m] + (m == 2 && y % 4 == 0 && (y % 100 || y % 400 == 0));
}
std::string dateText(int y, int m, int d) {
    char buf[40]{};
    std::snprintf(buf, sizeof buf, "%04d-%02d-%02d", y, m, d);
    return buf;
}
} // namespace
Seconds now() {
    return static_cast<Seconds>(std::time(nullptr));
}
std::tm local(Seconds instant) {
    std::tm t{};
    std::time_t seconds = static_cast<std::time_t>(instant);
#ifdef _WIN32
    require(localtime_s(&t, &seconds) == 0, "Invalid local time");
#else
    require(localtime_r(&seconds, &t) != nullptr, "Invalid local time");
#endif
    return t;
}
std::string dayAt(Seconds instant) {
    auto t = local(instant);
    return dateText(t.tm_year + 1900, t.tm_mon + 1, t.tm_mday);
}
bool validDay(std::string_view s) {
    if (s.size() != 10 || s[4] != '-' || s[7] != '-')
        return false;
    int y = digits(s.substr(0, 4)), m = digits(s.substr(5, 2)), d = digits(s.substr(8));
    return y >= 1971 && y <= 2999 && m >= 1 && m <= 12 && d >= 1 && d <= monthLength(y, m);
}
std::string nextDay(const std::string& day, int offset) {
    require(validDay(day) && offset >= -3660 && offset <= 3660, "Date out of range");
    int y = std::stoi(day.substr(0, 4)), m = std::stoi(day.substr(5, 2)), d = std::stoi(day.substr(8));
    // Use a calendar increment, never an elapsed 86,400 seconds.
    for (; offset > 0; --offset) {
        if (++d > monthLength(y, m)) {
            d = 1;
            if (++m > 12) {
                m = 1;
                ++y;
            }
        }
    }
    for (; offset < 0; ++offset) {
        if (--d == 0) {
            if (--m < 1) {
                m = 12;
                --y;
            }
            d = monthLength(y, m);
        }
    }
    auto result = dateText(y, m, d);
    require(validDay(result), "Date out of range");
    return result;
}
std::string weekDate(const std::string& day) {
    require(validDay(day), "Invalid date");
    static const char* months[] = {"Jan", "Feb", "Mar", "Apr", "May", "Jun",
                                   "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"};
    static const char* names[] = {"Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"};
    constexpr int offsets[] = {0, 3, 2, 5, 0, 3, 5, 1, 4, 6, 2, 4};
    int y = std::stoi(day.substr(0, 4)), m = std::stoi(day.substr(5, 2)), d = std::stoi(day.substr(8));
    y -= m < 3;
    int w = (y + y / 4 - y / 100 + y / 400 + offsets[m - 1] + d) % 7;
    return std::string(names[w]) + ", " + months[m - 1] + " " + std::to_string(d);
}
std::string hhmm(int minute) {
    require(minute >= 0 && minute < 1440, "Time out of range");
    char s[24]{};
    std::snprintf(s, sizeof s, "%02d:%02d", minute / 60, minute % 60);
    return s;
}
int parseTime(std::string_view text) {
    require(text.size() == 5 && text[2] == ':', "Use HH:MM in 24-hour time");
    int h = digits(text.substr(0, 2)), m = digits(text.substr(3));
    require(h >= 0 && h < 24 && m >= 0 && m < 60 && m % 5 == 0,
            "Use five-minute times from 00:00 to 23:55");
    return 60 * h + m;
}
std::string elapsedText(Seconds duration) {
    duration = std::max<Seconds>(0, duration);
    char s[40]{};
    std::snprintf(s, sizeof s, "%02lld:%02d:%02d", static_cast<long long>(duration / 3600),
                  static_cast<int>(duration / 60 % 60), static_cast<int>(duration % 60));
    return s;
}
std::optional<Seconds> resolve(const std::string& day, int minute) {
    require(validDay(day) && minute >= 0 && minute < 1440, "Invalid local date or time");
    std::optional<Seconds> result;
    for (int dst : {0, 1, -1}) {
        std::tm t{};
        t.tm_year = std::stoi(day.substr(0, 4)) - 1900;
        t.tm_mon = std::stoi(day.substr(5, 2)) - 1;
        t.tm_mday = std::stoi(day.substr(8));
        t.tm_hour = minute / 60;
        t.tm_min = minute % 60;
        t.tm_isdst = dst;
        auto epoch = std::mktime(&t);
        if (epoch < 0)
            continue;
        auto back = local(epoch);
        if (dayAt(epoch) != day || back.tm_hour * 60 + back.tm_min != minute)
            continue;
        if (!result || epoch < *result)
            result = epoch;
    }
    return result;
}
int minuteAt(int y, int top, int bottom) {
    require(top < bottom, "Empty timeline");
    return 5 * static_cast<int>(std::lround((std::clamp(y, top, bottom) - top) * 287.0 / (bottom - top)));
}
int positionAt(int minute, int top, int bottom) {
    require(top < bottom && minute >= 0 && minute <= 1435 && minute % 5 == 0, "Invalid timeline point");
    return top + static_cast<int>(std::lround(minute * (bottom - top) / 1435.0));
}
} // namespace aria
