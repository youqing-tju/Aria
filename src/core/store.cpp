#include "store.hpp"
#include "components.hpp"
#include <cerrno>
#include <chrono>
#include <cstdlib>
#include <fstream>
#include <thread>
#ifdef _WIN32
#include <windows.h>
#include <shlobj.h>
#else
#include <fcntl.h>
#include <sys/file.h>
#include <sys/stat.h>
#include <unistd.h>
#endif

namespace aria {
namespace {
constexpr size_t limit = 32 * 1024 * 1024;
void io(bool success, const char* message) {
    require(success, message, Error::storage);
}

class Guard {
#ifdef _WIN32
    HANDLE file = INVALID_HANDLE_VALUE;
#else
    int file = -1;
#endif
  public:
    explicit Guard(const fs::path& path) {
#ifdef _WIN32
        file = CreateFileW(path.c_str(), GENERIC_READ | GENERIC_WRITE, FILE_SHARE_READ | FILE_SHARE_WRITE,
                           nullptr, OPEN_ALWAYS, FILE_ATTRIBUTE_NORMAL, nullptr);
        io(file != INVALID_HANDLE_VALUE, "Could not open the plan lock");
#else
        file = open(path.c_str(), O_RDWR | O_CREAT | O_CLOEXEC, 0600);
        io(file >= 0, "Could not open the plan lock");
#endif
        for (int i = 0; i < 150; ++i) {
#ifdef _WIN32
            OVERLAPPED overlap{};
            if (LockFileEx(file, LOCKFILE_EXCLUSIVE_LOCK | LOCKFILE_FAIL_IMMEDIATELY, 0, 1, 0, &overlap))
                return;
            if (GetLastError() != ERROR_LOCK_VIOLATION)
                break;
#else
            if (flock(file, LOCK_EX | LOCK_NB) == 0)
                return;
            if (errno != EAGAIN && errno != EWOULDBLOCK && errno != EINTR)
                break;
#endif
            std::this_thread::sleep_for(std::chrono::milliseconds(10));
        }
        release();
        throw Failure(Error::storage, "The plan is busy. Retry shortly.");
    }
    Guard(const Guard&) = delete;
    Guard& operator=(const Guard&) = delete;
    ~Guard() { release(); }

  private:
    void release() {
#ifdef _WIN32
        OVERLAPPED overlap{};
        UnlockFileEx(file, 0, 1, 0, &overlap);
        CloseHandle(file);
#else
        close(file);
#endif
    }
};
} // namespace
#ifdef _WIN32
std::wstring wide(std::string_view text) {
    if (text.empty())
        return {};
    int n = MultiByteToWideChar(CP_UTF8, MB_ERR_INVALID_CHARS, text.data(), int(text.size()), nullptr, 0);
    require(n > 0, "Invalid UTF-8 text");
    std::wstring out(n, 0);
    MultiByteToWideChar(CP_UTF8, MB_ERR_INVALID_CHARS, text.data(), int(text.size()), out.data(), n);
    return out;
}
std::string utf8(std::wstring_view text) {
    if (text.empty())
        return {};
    int n = WideCharToMultiByte(CP_UTF8, WC_ERR_INVALID_CHARS, text.data(), int(text.size()), nullptr, 0,
                                nullptr, nullptr);
    require(n > 0, "Invalid Unicode text");
    std::string out(n, 0);
    WideCharToMultiByte(CP_UTF8, WC_ERR_INVALID_CHARS, text.data(), int(text.size()), out.data(), n,
                        nullptr, nullptr);
    return out;
}
#endif
fs::path home() {
#ifdef _WIN32
    PWSTR path = nullptr;
    io(SUCCEEDED(SHGetKnownFolderPath(FOLDERID_LocalAppData, 0, nullptr, &path)),
       "Local app data unavailable");
    fs::path folder(path);
    CoTaskMemFree(path);
    return folder / L"Aria";
#else
    const char* root = std::getenv("XDG_DATA_HOME");
    if (root && *root)
        return fs::path(root) / "aria";
    root = std::getenv("HOME");
    io(root && *root, "No local data folder. Pass --data-dir.");
    return fs::path(root) / ".local" / "share" / "aria";
#endif
}
std::string readText(const fs::path& path, size_t maxBytes) {
    std::ifstream in(path, std::ios::binary | std::ios::ate);
    io(bool(in), "Cannot read the local file");
    auto size = in.tellg();
    io(size >= 0 && static_cast<size_t>(size) <= maxBytes, "File exceeds the size limit");
    std::string data(static_cast<size_t>(size), 0);
    in.seekg(0);
    io(bool(in.read(data.data(), size)), "Incomplete file read");
    return data;
}
void saveText(const fs::path& path, const std::string& data, bool replace) {
    io(data.size() <= limit, "Local file exceeds the safety limit");
    auto temp = path;
    temp += "." + makeId() + ".tmp";
    // A unique sibling plus a durable rename prevents half-written snapshots.
#ifdef _WIN32
    HANDLE file =
        CreateFileW(temp.c_str(), GENERIC_WRITE, 0, nullptr, CREATE_NEW, FILE_ATTRIBUTE_NORMAL, nullptr);
    io(file != INVALID_HANDLE_VALUE, "Cannot create a temporary file");
    DWORD count = 0;
    bool ok = WriteFile(file, data.data(), static_cast<DWORD>(data.size()), &count, nullptr) &&
              count == data.size() && FlushFileBuffers(file);
    ok = CloseHandle(file) && ok;
    if (ok)
        ok = MoveFileExW(temp.c_str(), path.c_str(),
                         (replace ? MOVEFILE_REPLACE_EXISTING : 0) | MOVEFILE_WRITE_THROUGH);
    if (!ok)
        DeleteFileW(temp.c_str());
#else
    int fd = open(temp.c_str(), O_CREAT | O_WRONLY | O_EXCL | O_CLOEXEC, 0600);
    io(fd >= 0, "Cannot create a temporary file");
    size_t sent = 0;
    while (sent < data.size()) {
        auto n = write(fd, data.data() + sent, data.size() - sent);
        if (n < 0 && errno == EINTR)
            continue;
        if (n <= 0)
            break;
        sent += static_cast<size_t>(n);
    }
    bool ok = sent == data.size() && fsync(fd) == 0;
    ok = close(fd) == 0 && ok;
    if (ok)
        ok = replace ? rename(temp.c_str(), path.c_str()) == 0 : link(temp.c_str(), path.c_str()) == 0;
    if (!ok || !replace)
        unlink(temp.c_str());
    if (ok) {
        int parent = open(path.parent_path().c_str(), O_DIRECTORY | O_RDONLY | O_CLOEXEC);
        if (parent >= 0) {
            fsync(parent);
            close(parent);
        }
    }
#endif
    io(ok, "Could not commit changes. Original file retained.");
}
Store::Store(fs::path folder) : root(std::move(folder)) {
    std::error_code error;
    io(!root.empty(), "Missing data directory");
    fs::create_directories(root, error);
    io(!error, "Cannot create the local data folder");
}
Plan Store::load() const {
    const auto path = root / "plan.json";
    std::error_code error;
    bool found = fs::exists(path, error);
    io(!error, "Cannot inspect the current plan");
    if (!found)
        return {};
    try {
        return decodePlan(readJson(readText(path)));
    } catch (const Failure& e) {
        throw Failure(Error::storage, std::string("Plan left untouched. ") + e.what());
    }
}
Plan Store::read() const {
    Guard lock(root / "plan.lock");
    return load();
}
Plan Store::update(const std::function<void(Plan&)>& operation) const {
    Guard lock(root / "plan.lock");
    Plan p = load();
    auto before = planJson(p);
    operation(p);
    check(p);
    if (before == planJson(p))
        return p;
    ++p.serial;
    check(p);
    saveText(root / "plan.json", planJson(p).dump() + "\n");
    return p;
}
LayoutSnapshot Store::loadLayout() const {
    const auto path = root / "layout.json";
    std::error_code ec;
    const bool exists = fs::exists(path, ec);
    io(!ec, "Cannot inspect component layout");
    // Older profiles kept the global theme in preferences. Once migrated, the entire
    // layout and theme are one revisioned document, independent of the task store.
    auto legacyTheme = [&] {
        try {
            auto prefs = root / "preferences.json";
            if (fs::exists(prefs))
                return decodeTheme(readJson(readText(prefs, 32768))["theme"]);
        } catch (const Failure&) {
            // The desktop handles unreadable preferences separately.
        }
        return Theme{};
    };
    if (!exists) {
        LayoutSnapshot initial;
        initial.components.global = legacyTheme();
        return initial;
    }
    try {
        auto j = readJson(readText(path, 32768));
        require(j.object_items().size() == 2, "Invalid layout snapshot");
        auto& layout = j["layout"];
        auto global = layout["format"] == Json(1) ? legacyTheme() : Theme{};
        return {int(integer(j["revision"], 2147483646)), Components::decode(layout, global)};
    } catch (const Failure& e) {
        throw Failure(Error::storage, std::string("Layout left untouched. ") + e.what());
    }
}
LayoutSnapshot Store::readLayout() const {
    Guard lock(root / "layout.lock");
    return loadLayout();
}
LayoutSnapshot Store::updateLayout(int revision, const Components& components,
                                   const Components* expected) const {
    Guard lock(root / "layout.lock");
    auto current = loadLayout();
    require(revision == current.revision && (!expected || *expected == current.components),
            "The layout changed. Read it again before editing.", Error::conflict);
    if (current.components == components)
        return current;
    require(current.revision < 2147483646, "Layout revision limit", Error::storage);
    current.components = Components::decode(components.json());
    ++current.revision;
    saveText(root / "layout.json",
             Json(Object{{"revision", current.revision}, {"layout", current.components.json()}}).dump() +
                 "\n");
    return current;
}
LayoutSnapshot Store::exportLayout(const fs::path& path, bool replace) const {
    require(!path.empty() && !path.filename().empty(), "Expected an export file");
    std::error_code ec;
    auto parent = path.has_parent_path() ? path.parent_path() : fs::current_path();
    bool inProfile = fs::equivalent(parent, root, ec);
    io(!ec, "Cannot open the export folder");
    auto name = path.filename().u8string();
    for (char& c : name)
        if (c >= 'A' && c <= 'Z')
            c += 'a' - 'A';
    require(name.size() > 5 && name.compare(name.size() - 5, 5, ".json") == 0,
            "Choose a JSON file for the layout preset");
    require(!inProfile || (name != "layout.json" && name != "plan.json" && name != "preferences.json" &&
                           name != "theme.json"),
            "Choose a preset outside the live profile files");
    // Never operate on an alias to a live snapshot, even from another directory.
    if (fs::exists(path)) {
        require(replace && fs::is_regular_file(path) && !fs::is_symlink(path), "Choose a new preset file");
        for (const auto* leaf :
             {"plan.json", "preferences.json", "layout.json", "layout.lock", "plan.lock", "theme.json"})
            require(!fs::exists(root / leaf) || !fs::equivalent(path, root / leaf),
                    "Choose a separate preset file");
    }
    auto snapshot = readLayout();
    saveText(path, snapshot.components.json().dump() + "\n", replace);
    return snapshot;
}
} // namespace aria
