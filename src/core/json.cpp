#include "store.hpp"
#include <cmath>

namespace aria {
Json readJson(const std::string& data) {
    std::string error;
    auto parsed = Json::parse(data, error);
    require(error.empty(), "Invalid JSON", Error::storage);
    return parsed;
}
Seconds integer(const Json& j, Seconds limit) {
    auto n = j.number_value();
    require(j.is_number() && n >= 0 && n <= static_cast<double>(limit) && n == std::floor(n),
            "Expected a non-negative integer in range", Error::storage);
    return static_cast<Seconds>(n);
}
Json taskJson(const Task& t) {
    return Object{{"id", t.id},
                  {"revision", t.revision},
                  {"title", t.title},
                  {"day", t.day},
                  {"at", t.minute ? Json(hhmm(*t.minute)) : Json()},
                  {"done", t.done}};
}
Json sessionJson(const Session& s) {
    return Object{{"id", s.id},
                  {"start", double(s.start)},
                  {"end", double(s.end)},
                  {"seconds", double(s.end - s.start)}};
}
Json planJson(const Plan& p) {
    Array tasks, history;
    for (auto& t : p.tasks) {
        Object row = taskJson(t).object_items();
        row["notice"] = t.notice == Notice::armed      ? "armed"
                        : t.notice == Notice::deferred ? "deferred"
                                                       : "consumed";
        tasks.emplace_back(std::move(row));
    }
    for (auto& s : p.history)
        history.push_back(sessionJson(s));
    return Object{{"format", 1},
                  {"serial", p.serial},
                  {"tasks", std::move(tasks)},
                  {"since", p.since ? Json(double(*p.since)) : Json()},
                  {"sessions", std::move(history)}};
}
Plan decodePlan(const Json& j) {
    require(j["format"] == Json(1), "Unsupported plan format. Keep the file and check your Aria version.",
            Error::storage);
    require(j.object_items().size() == 5 && j.object_items().count("since") && j["tasks"].is_array() &&
                j["sessions"].is_array(),
            "Invalid plan structure", Error::storage);
    Plan p;
    p.serial = static_cast<int>(integer(j["serial"], 1999999999));
    if (!j["since"].is_null())
        p.since = integer(j["since"]);
    for (auto& row : j["tasks"].array_items()) {
        require(row.object_items().size() == 7 && row.object_items().count("at") && row["done"].is_bool(),
                "Malformed task record", Error::storage);
        Task t;
        t.id = row["id"].string_value();
        t.revision = static_cast<int>(integer(row["revision"], 1999999999));
        t.title = row["title"].string_value();
        t.day = row["day"].string_value();
        t.done = row["done"].bool_value();
        if (!row["at"].is_null())
            t.minute = parseTime(row["at"].string_value());
        auto status = row["notice"].string_value();
        require(status == "armed" || status == "deferred" || status == "consumed", "Invalid reminder state",
                Error::storage);
        t.notice = status == "armed"      ? Notice::armed
                   : status == "deferred" ? Notice::deferred
                                          : Notice::consumed;
        p.tasks.push_back(std::move(t));
    }
    for (auto& row : j["sessions"].array_items()) {
        Session s{row["id"].string_value(), integer(row["start"]), integer(row["end"])};
        require(row.object_items().size() == 4 && s.end - s.start == integer(row["seconds"]),
                "Malformed focus record", Error::storage);
        p.history.push_back(std::move(s));
    }
    check(p);
    return p;
}
} // namespace aria
