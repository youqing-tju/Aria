#pragma once
#include <cstdint>
#include <ctime>
#include <optional>
#include <stdexcept>
#include <string>
#include <string_view>
#include <vector>

namespace aria {
using Seconds = std::int64_t;
enum class Error { invalid = 2, conflict = 3, missing = 4, storage = 5, unavailable = 6 };
struct Failure : std::runtime_error {
    Error code;
    Failure(Error code, const std::string& message) : std::runtime_error(message), code(code) {}
};
void require(bool condition, std::string_view explanation, Error error = Error::invalid);
std::string makeId();
bool validId(std::string_view id);
bool safeText(std::string_view s, size_t maxScalars);
std::string trimmed(const std::string& text);

Seconds now();
// One calendar for the CLI, window, focus history and reminder scheduler.
// Stored dates are wall times. Elapsed durations and wire timestamps remain UTC seconds.
inline constexpr Seconds beijingOffset = 8 * 60 * 60;
std::tm appTime(Seconds instant);
std::string dayAt(Seconds instant);
bool validDay(std::string_view day);
std::string nextDay(const std::string& day, int offset);
std::string weekDate(const std::string& day);
std::string hhmm(int minute);
int parseTime(std::string_view text);
std::string elapsedText(Seconds duration);
Seconds resolve(const std::string& day, int minute);
int minuteAt(int y, int top, int bottom);
int positionAt(int minute, int top, int bottom);

enum class Notice { armed, deferred, consumed };
struct Task {
    std::string id;
    int revision = 1;
    std::string title;
    std::string day;
    std::optional<int> minute;
    bool done = false;
    Notice notice = Notice::consumed;
};
struct Change {
    std::optional<std::string> title;
    std::optional<std::string> day;
    // Missing means unchanged, -1 means return to the pool.
    std::optional<int> minute;
    std::optional<bool> done;
};
struct Session {
    std::string id;
    Seconds start, end;
};
struct Plan {
    int serial = 0;
    std::vector<Task> tasks;
    std::optional<Seconds> since;
    std::vector<Session> history;
    const Task& get(const std::string& id) const;
    Task add(const std::string& title, std::string day, std::optional<int> minute, Seconds at);
    Task edit(const std::string& id, int revision, const Change& change, Seconds at);
    void erase(const std::string& id, int revision);
    std::vector<Task> list(const std::optional<std::string>& day = {}) const;
    void start(Seconds at);
    Session stop(Seconds at);
    Seconds elapsed(Seconds at) const;
    std::optional<Seconds> nextDue() const;
    std::vector<Task> pending(Seconds at);
    void acknowledge(const std::vector<Task>& shown);
};
void check(const Task& task);
void check(const Plan& plan);
std::optional<Seconds> dueAt(const Task& task);
// Returns zero when the clock needs no timer. Due times use epoch seconds.
unsigned wakeDelay(std::int64_t nowMs, std::optional<Seconds> nextDue, bool visible, bool focus,
                   bool deferredReady, unsigned retryMs = 0);

struct Area {
    int x = 0, y = 0, w = 0, h = 0;
};
enum class Edge { none, left, right };
struct Anchor {
    std::string monitor;
    double x = 0.97, y = 0.42;
    Edge edge = Edge::none;
};
Area place(const Anchor& saved, const Area& work, int width, int height);
Anchor remember(const std::string& monitor, const Area& work, const Area& window, Edge edge);
Edge tuckEdge(const Area& window, const Area& work, int threshold);
} // namespace aria
