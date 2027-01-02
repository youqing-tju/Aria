#pragma once
#include <windows.h>
#include <cwchar>

namespace aria {
inline constexpr wchar_t widgetClass[] = L"Aria.Widget.V1";
inline constexpr wchar_t sessionMutex[] = L"Local\\Aria.Widget.V1.Instance";

// Also recognize a visible or tucked V1 widget using the former profile-specific
// window class. Never send a profile path, a title or task data to the other process.
inline BOOL CALLBACK findWidget(HWND hwnd, LPARAM data) {
    wchar_t name[128]{}, title[16]{};
    if (GetClassNameW(hwnd, name, 128) && !std::wcsncmp(name, L"Aria.Widget.", 12) &&
        GetWindowTextW(hwnd, title, 16) && !std::wcscmp(title, L"Aria")) {
        *reinterpret_cast<HWND*>(data) = hwnd;
        return FALSE;
    }
    return TRUE;
}
inline HWND runningWidget() {
    HWND previous = nullptr;
    EnumWindows(findWidget, reinterpret_cast<LPARAM>(&previous));
    return previous;
}
} // namespace aria
