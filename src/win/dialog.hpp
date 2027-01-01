#pragma once
#include "core/store.hpp"
#include <windows.h>

namespace aria {
std::optional<fs::path> layoutDialog(HWND parent, bool save);
bool confirmRemoval(HWND parent);
bool editDialog(HWND parent, const Task& task, const std::function<void(const Task&, bool)>& save);
std::optional<std::string> inputDialog(HWND parent, bool city, std::string value);
void focusDialog(HWND parent, const Plan& plan);
std::optional<std::string> startsDialog(HWND parent, const std::vector<Task>& starts);
void userError(HWND parent, const char* message);
} // namespace aria
