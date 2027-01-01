#pragma once
#include "model.hpp"
#include "json11.hpp"
#include <filesystem>
#include <functional>

namespace aria {
namespace fs = std::filesystem;
using Json = json11::Json;
using Object = Json::object;
using Array = Json::array;

Json readJson(const std::string& data);
std::string readText(const fs::path& path, size_t limit = 32 * 1024 * 1024);
void saveText(const fs::path& path, const std::string& text, bool replace = true);
fs::path home();
Json taskJson(const Task& task);
Json sessionJson(const Session& session);
Json planJson(const Plan& plan);
Plan decodePlan(const Json& json);
Seconds integer(const Json& value, Seconds maximum = 32503679999LL);

// Storage and OS wake-ups are independent. No renderer owns the plan.
class Components;
struct LayoutSnapshot;
class Store {
  public:
    explicit Store(fs::path folder);
    fs::path folder() const { return root; }
    Plan read() const;
    LayoutSnapshot readLayout() const;
    LayoutSnapshot updateLayout(int revision, const Components& components,
                                const Components* expected = nullptr) const;
    LayoutSnapshot exportLayout(const fs::path& path, bool replace = false) const;
    Plan update(const std::function<void(Plan&)>& operation) const;

  private:
    fs::path root;
    Plan load() const;
    LayoutSnapshot loadLayout() const;
};
#ifdef _WIN32
std::wstring wide(std::string_view text);
std::string utf8(std::wstring_view text);
#endif
} // namespace aria
