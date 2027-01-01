#include "core/store.hpp"
#include "core/components.hpp"
#include <charconv>
#include <iostream>
#include <map>
#include <set>
#ifdef _WIN32
#include <windows.h>
#endif

namespace aria {
namespace {
using Args = std::vector<std::string>;
const char* usage = R"(Aria local commands v1
ariactl [--data-dir PATH] COMMAND

  list [--day YYYY-MM-DD]
  get ID
  add --title TEXT [--day YYYY-MM-DD] [--at HH:MM]
  edit ID --rev N [--title TEXT] [--day YYYY-MM-DD] [--at HH:MM|none] [--done true|false]
  delete ID --rev N
  focus start|stop|status|history
  layout show
  layout apply --file PATH --rev N

Times are local, in five-minute increments. New tasks default to today's pool.
Success and errors are UTF-8 JSON. See docs/commands.md for exit codes.
)";
class Options {
    std::map<std::string, std::string> data;

  public:
    Options(const Args& args, size_t start, std::set<std::string> allowed) {
        require(args.size() >= start && (args.size() - start) % 2 == 0, "Expected option and value pairs");
        for (auto i = start; i < args.size(); i += 2) {
            require(allowed.count(args[i]) && !data.count(args[i]), "Unknown or duplicate option");
            data.emplace(args[i], args[i + 1]);
        }
    }
    std::optional<std::string> find(const std::string& key) const {
        auto i = data.find(key);
        if (i == data.end())
            return {};
        return i->second;
    }
    std::string get(const std::string& key) const {
        auto s = find(key);
        require(s.has_value(), "Missing " + key);
        return *s;
    }
    int rev() const {
        auto s = get("--rev");
        int n = 0;
        auto r = std::from_chars(s.data(), s.data() + s.size(), n);
        require(r.ec == std::errc{} && r.ptr == s.data() + s.size() && n > 0, "Expected a positive --rev");
        return n;
    }
};
Json execute(const Args& args, const Store& store) {
    require(!args.empty(), "Expected a command");
    const auto& cmd = args[0];
    Object result{{"ok", true}, {"api", 1}};
    Plan p;
    if (cmd == "layout") {
        require(args.size() >= 2, "Use layout show or apply");
        LayoutSnapshot value;
        if (args[1] == "show") {
            require(args.size() == 2, "Unexpected argument");
            value = store.readLayout();
        } else if (args[1] == "apply") {
            Options flags(args, 2, {"--file", "--rev"});
            auto revisionText = flags.get("--rev");
            int revision = -1;
            auto parsed = std::from_chars(revisionText.data(), revisionText.data() + revisionText.size(), revision);
            require(parsed.ec == std::errc{} && parsed.ptr == revisionText.data() + revisionText.size() && revision >= 0,
                    "Expected a nonnegative --rev");
            auto config = Components::decode(readJson(readText(fs::u8path(flags.get("--file")), 32768)));
            value = store.updateLayout(revision, config);
        } else throw Failure(Error::invalid, "Unknown layout operation");
        result["revision"] = value.revision;
        result["layout"] = value.components.json();
        return result;
    }
    if (cmd == "list") {
        Options flags(args, 1, {"--day"});
        p = store.read();
        Array tasks;
        for (auto& t : p.list(flags.find("--day")))
            tasks.push_back(taskJson(t));
        result["tasks"] = std::move(tasks);
    } else if (cmd == "add") {
        Options flags(args, 1, {"--title", "--day", "--at"});
        std::optional<int> minute;
        if (auto at = flags.find("--at"))
            minute = parseTime(*at);
        p = store.update([&](Plan& plan) {
            auto instant = now();
            result["task"] = taskJson(plan.add(
                flags.get("--title"), flags.find("--day").value_or(dayAt(instant)), minute, instant));
        });
    } else if (cmd == "get" || cmd == "edit" || cmd == "delete") {
        require(args.size() > 1 && validId(args[1]), "Expected a 32-character task ID");
        const auto& id = args[1];
        if (cmd == "get") {
            require(args.size() == 2, "Unexpected argument");
            p = store.read();
            result["task"] = taskJson(p.get(id));
        } else if (cmd == "delete") {
            Options flags(args, 2, {"--rev"});
            p = store.update([&](Plan& plan) { plan.erase(id, flags.rev()); });
            result["deleted"] = id;
        } else {
            Options flags(args, 2, {"--title", "--day", "--at", "--done", "--rev"});
            Change c;
            c.title = flags.find("--title");
            c.day = flags.find("--day");
            if (auto at = flags.find("--at"))
                c.minute = *at == "none" ? -1 : parseTime(*at);
            if (auto done = flags.find("--done")) {
                require(*done == "true" || *done == "false", "Use --done true or --done false");
                c.done = *done == "true";
            }
            require(c.title || c.day || c.minute || c.done, "Supply a field to edit");
            p = store.update(
                [&](Plan& plan) { result["task"] = taskJson(plan.edit(id, flags.rev(), c, now())); });
        }
    } else if (cmd == "focus") {
        require(args.size() == 2, "Use focus start, stop, status or history");
        if (args[1] == "start")
            p = store.update([](Plan& plan) { plan.start(now()); });
        else if (args[1] == "stop")
            p = store.update([&](Plan& plan) { result["session"] = sessionJson(plan.stop(now())); });
        else if (args[1] == "history") {
            p = store.read();
            Array records;
            for (auto& h : p.history)
                records.push_back(sessionJson(h));
            result["sessions"] = std::move(records);
        } else if (args[1] == "status")
            p = store.read();
        else
            throw Failure(Error::invalid, "Unknown focus operation");
        result["active"] = p.since.has_value();
        result["since"] = p.since ? Json(double(*p.since)) : Json();
        result["elapsed"] = double(p.elapsed(now()));
    } else
        throw Failure(Error::invalid, "Unknown command. Run ariactl --help.");
    result["serial"] = p.serial;
    return result;
}
void output(const std::string& data) {
#ifdef _WIN32
    HANDLE out = GetStdHandle(STD_OUTPUT_HANDLE);
    DWORD mode = 0;
    if (GetConsoleMode(out, &mode)) {
        std::wstring s = wide(data + "\r\n");
        size_t pos = 0;
        while (pos < s.size()) {
            DWORD count = 0;
            if (!WriteConsoleW(out, s.data() + pos,
                               static_cast<DWORD>(std::min<size_t>(s.size() - pos, 16384)), &count,
                               nullptr) ||
                !count)
                break;
            pos += count;
        }
        return;
    }
#endif
    std::cout << data << '\n';
}
int run(Args args) {
    try {
        std::optional<fs::path> folder;
        if (!args.empty() && args.front() == "--data-dir") {
            require(args.size() >= 3 && !args[1].empty(), "Expected a folder and command");
            folder = fs::u8path(args[1]);
            args.erase(args.begin(), args.begin() + 2);
        }
        if (args.empty() || args == Args{"--help"} || args == Args{"help"}) {
            output(usage);
            return 0;
        }
        output(execute(args, Store(folder ? *folder : home())).dump());
        return 0;
    } catch (const Failure& e) {
        output(Json(Object{{"ok", false}, {"api", 1}, {"code", int(e.code)}, {"error", e.what()}}).dump());
        return int(e.code);
    } catch (const std::exception&) {
        output(R"({"api":1,"ok":false,"code":5,"error":"Local operation failed"})");
        return 5;
    }
}
} // namespace
} // namespace aria
#ifdef _WIN32
int wmain(int argc, wchar_t** argv) {
    try {
        std::vector<std::string> args;
        for (int i = 1; i < argc; ++i)
            args.push_back(aria::utf8(argv[i]));
        return aria::run(std::move(args));
    } catch (...) {
        std::cout << R"({"api":1,"ok":false,"code":2,"error":"Invalid command text"})" << '\n';
        return 2;
    }
}
#else
int main(int argc, char** argv) {
    return aria::run({argv + 1, argv + argc});
}
#endif
