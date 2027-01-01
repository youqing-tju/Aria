#include "model.hpp"
#include <algorithm>
#include <array>
#include <cmath>
#include <limits>
#include <random>
#include <set>
#ifdef _WIN32
#include <windows.h>
#include <objbase.h>
#endif

namespace aria {
void require(bool condition, std::string_view explanation, Error error) {
    if (!condition)
        throw Failure(error, std::string(explanation));
}
std::string makeId() {
    std::array<unsigned char, 16> bytes{};
#ifdef _WIN32
    GUID value{};
    require(SUCCEEDED(CoCreateGuid(&value)), "Cannot allocate a task ID", Error::storage);
    std::copy_n(reinterpret_cast<unsigned char*>(&value), bytes.size(), bytes.begin());
#else
    std::random_device source;
    for (auto& b : bytes)
        b = static_cast<unsigned char>(source());
#endif
    std::string id;
    for (auto b : bytes) {
        constexpr char hex[] = "0123456789abcdef";
        id += hex[b >> 4];
        id += hex[b & 15];
    }
    return id;
}
bool validId(std::string_view id) {
    return id.size() == 32 && id.find_first_not_of("0123456789abcdef") == std::string_view::npos;
}
bool safeText(std::string_view s, size_t maxScalars) {
    // Reject ill-formed UTF-8, lone surrogates, controls and all-whitespace titles.
    size_t n = 0;
    bool visible = false;
    for (size_t i = 0; i < s.size();) {
        unsigned c = static_cast<unsigned char>(s[i++]);
        int take = c < 128 ? 0
                           : (c >= 0xc2 && c <= 0xdf
                                  ? 1
                                  : (c >= 0xe0 && c <= 0xef ? 2 : (c >= 0xf0 && c <= 0xf4 ? 3 : -1)));
        if (take < 0 || i + take > s.size() || ++n > maxScalars)
            return false;
        if (take)
            c &= (1u << (6 - take)) - 1;
        for (int j = 0; j < take; ++j) {
            unsigned tail = static_cast<unsigned char>(s[i++]);
            if ((tail & 0xc0) != 0x80)
                return false;
            c = (c << 6) | (tail & 63);
        }
        if ((take == 2 && c < 0x800) || (take == 3 && c < 0x10000) || c > 0x10ffff ||
            (c >= 0xd800 && c <= 0xdfff) || c < 32 || (c >= 127 && c <= 159) || c == 0x2028 ||
            c == 0x2029 || (c >= 0x202a && c <= 0x202e) || (c >= 0x2066 && c <= 0x2069))
            return false;
        if (c != 32 && c != 0xa0 && !(c >= 0x2000 && c <= 0x200f) && c != 0xfeff && c != 0x3000)
            visible = true;
    }
    return visible;
}
std::string trimmed(const std::string& text) {
    auto start = text.find_first_not_of(" \t\r\n");
    if (start == std::string::npos)
        return {};
    return text.substr(start, text.find_last_not_of(" \t\r\n") - start + 1);
}
void check(const Task& t) {
    require(validId(t.id) && t.revision > 0 && t.revision < 2000000000, "Invalid task ID or revision");
    require(safeText(t.title, 160), "Use a single-line title of 1 to 160 characters");
    require(validDay(t.day), "Use a valid local date in YYYY-MM-DD format");
    if (t.minute)
        require(*t.minute >= 0 && *t.minute <= 1435 && *t.minute % 5 == 0, "Invalid five-minute time");
    if (!t.minute || t.done)
        require(t.notice == Notice::consumed, "Inactive task has a pending reminder");
}
void check(const Plan& p) {
    require(p.serial >= 0 && p.serial < 2000000000, "Invalid plan revision");
    require(p.tasks.size() <= 20000 && p.history.size() <= 50000, "The local plan is full");
    std::set<std::string> ids;
    for (auto& t : p.tasks) {
        check(t);
        require(ids.insert(t.id).second, "Duplicate task ID");
    }
    if (p.since)
        require(*p.since >= 0 && *p.since < 32503680000LL, "Invalid focus start");
    for (auto& h : p.history) {
        require(validId(h.id) && ids.insert(h.id).second, "Invalid focus ID");
        require(h.start >= 0 && h.end >= h.start && h.end < 32503680000LL, "Invalid focus interval");
    }
}
namespace {
void arm(Task& t, Seconds at, bool reactivated = false) {
    t.notice = Notice::consumed;
    if (!t.minute)
        return;
    auto due = resolve(t.day, *t.minute);
    require(due.has_value(), "That local time does not exist. Choose another time.");
    if (t.done)
        return;
    // A task placed in the current minute can ring immediately. Reopening an
    // already due item must never replay a reminder in that same minute.
    if (*due > at || (!reactivated && at - *due < 60))
        t.notice = Notice::armed;
}
auto findTask(std::vector<Task>& tasks, const std::string& id, int rev) {
    auto it = std::find_if(tasks.begin(), tasks.end(), [&](auto& t) { return t.id == id; });
    require(it != tasks.end(), "Task not found", Error::missing);
    require(it->revision == rev, "This task changed. Read it again before editing.", Error::conflict);
    return it;
}
bool earlier(const Task& a, const Task& b) {
    if (a.day != b.day)
        return a.day < b.day;
    return a.minute.value_or(1440) < b.minute.value_or(1440);
}
} // namespace
const Task& Plan::get(const std::string& id) const {
    for (auto& t : tasks)
        if (t.id == id)
            return t;
    throw Failure(Error::missing, "Task not found");
}
Task Plan::add(const std::string& title, std::string day, std::optional<int> minute, Seconds at) {
    Task t{makeId(), 1, trimmed(title), std::move(day), minute};
    check(t);
    arm(t, at);
    tasks.push_back(t);
    return t;
}
Task Plan::edit(const std::string& id, int revision, const Change& c, Seconds at) {
    auto it = findTask(tasks, id, revision);
    Task t = *it;
    if (c.title)
        t.title = trimmed(*c.title);
    if (c.day)
        t.day = *c.day;
    if (c.minute) {
        if (*c.minute == -1)
            t.minute.reset();
        else
            t.minute = *c.minute;
    }
    if (c.done)
        t.done = *c.done;
    bool moved = t.day != it->day || t.minute != it->minute;
    if (!moved && t.done == it->done && t.title == it->title)
        return *it;
    if (moved || t.done != it->done) {
        t.notice = Notice::consumed;
        check(t);
        // Validate newly entered civil times even when marking the task done
        // in the same edit. A completion alone may follow a timezone change.
        if (moved || !t.done)
            arm(t, at, !moved && it->done);
    }
    ++t.revision;
    check(t);
    return *it = t;
}
void Plan::erase(const std::string& id, int revision) {
    tasks.erase(findTask(tasks, id, revision));
}
std::vector<Task> Plan::list(const std::optional<std::string>& day) const {
    if (day)
        require(validDay(*day), "Invalid local date");
    std::vector<Task> result;
    for (auto& t : tasks)
        if (!day || t.day == *day)
            result.push_back(t);
    std::stable_sort(result.begin(), result.end(), earlier);
    return result;
}
void Plan::start(Seconds at) {
    require(!since, "Focus is already running", Error::conflict);
    since = at;
}
Session Plan::stop(Seconds at) {
    require(since.has_value(), "Focus is not running", Error::conflict);
    Session s{makeId(), *since, std::max(at, *since)};
    history.push_back(s);
    since.reset();
    return s;
}
Seconds Plan::elapsed(Seconds at) const {
    return since ? std::max<Seconds>(0, at - *since) : 0;
}
std::optional<Seconds> dueAt(const Task& t) {
    if (t.done || !t.minute || t.notice == Notice::consumed)
        return {};
    auto due = resolve(t.day, *t.minute);
    if (due)
        return due;
    // A zone change can move an existing time into a spring-forward gap.
    for (int m = *t.minute + 5; m < 1440; m += 5)
        if (auto valid = resolve(t.day, m))
            return valid;
    return resolve(nextDay(t.day, 1), 0);
}
std::optional<Seconds> Plan::nextDue() const {
    std::optional<Seconds> earliest;
    for (auto& t : tasks)
        if (auto due = dueAt(t); due && (!earliest || *due < *earliest))
            earliest = due;
    return earliest;
}
std::vector<Task> Plan::pending(Seconds at) {
    std::vector<Task> batch;
    for (auto& task : tasks) {
        auto due = dueAt(task);
        if (!due || *due > at)
            continue;
        if (task.notice == Notice::armed && at - *due > 12 * 3600) {
            task.notice = Notice::consumed;
            continue;
        }
        task.notice = Notice::deferred;
        batch.push_back(task);
    }
    std::stable_sort(batch.begin(), batch.end(), earlier);
    return batch;
}
void Plan::acknowledge(const std::vector<Task>& shown) {
    std::set<std::pair<std::string, int>> visible;
    for (auto& s : shown)
        visible.emplace(s.id, s.revision);
    for (auto& t : tasks)
        if (t.notice == Notice::deferred && !t.done && visible.count({t.id, t.revision}))
            t.notice = Notice::consumed;
}
unsigned wakeDelay(std::int64_t nowMs, std::optional<Seconds> nextDue, bool visible, bool focus,
                   bool deferredReady, unsigned retryMs) {
    std::int64_t delay = 0;
    if (visible) {
        const std::int64_t interval = focus ? 1000 : 60000;
        delay = interval - nowMs % interval + 20;
    }
    if (nextDue) {
        const auto until = std::max<std::int64_t>(50, *nextDue * 1000 - nowMs + 40);
        if (!delay || until < delay)
            delay = until;
    }
    // A pending banner's backoff must never postpone a new start or a visible clock tick.
    if (deferredReady) {
        const auto retry = std::max(50u, retryMs);
        if (!delay || retry < delay)
            delay = retry;
    }
    return delay ? static_cast<unsigned>(std::clamp<std::int64_t>(delay, 30, 86400000)) : 0;
}
Area place(const Anchor& a, const Area& area, int w, int h) {
    w = std::clamp(w, 1, std::max(1, area.w));
    h = std::clamp(h, 1, std::max(1, area.h));
    return {area.x + static_cast<int>(std::lround(std::clamp(a.x, 0., 1.) * (area.w - w))),
            area.y + static_cast<int>(std::lround(std::clamp(a.y, 0., 1.) * (area.h - h))), w, h};
}
Anchor remember(const std::string& monitor, const Area& area, const Area& win, Edge edge) {
    auto ratio = [](int n, int d) { return d > 0 ? std::clamp(double(n) / d, 0., 1.) : 0.; };
    return {monitor, ratio(win.x - area.x, area.w - win.w), ratio(win.y - area.y, area.h - win.h), edge};
}
Edge tuckEdge(const Area& win, const Area& area, int threshold) {
    if (win.x < area.x - threshold)
        return Edge::left;
    if (win.x + win.w > area.x + area.w + threshold)
        return Edge::right;
    return Edge::none;
}
} // namespace aria
