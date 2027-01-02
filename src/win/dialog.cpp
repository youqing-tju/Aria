#include "locale/text.hpp"
#include "dialog.hpp"
#include "resources.h"
#include "core/weather.hpp"
#include <algorithm>
#include <commctrl.h>
#include <dwmapi.h>
#include <shobjidl.h>
#include <memory>

namespace aria {
namespace {
BOOL CALLBACK translateChild(HWND c, LPARAM) {
    wchar_t cls[32]{}, text[512]{};
    GetClassNameW(c, cls, 32);
    if (lstrcmpiW(cls, L"Button") && lstrcmpiW(cls, L"Static"))
        return TRUE;
    GetWindowTextW(c, text, 512);
    SetWindowTextW(c, wide(tr(utf8(text))).c_str());
    return TRUE;
}
// Keep native focus order, IME, screen reader semantics and system contrast.
INT_PTR styleDialog(HWND w, UINT msg, WPARAM wp, LPARAM lp) {
    if (msg != WM_NOTIFY && msg != WM_CTLCOLORDLG && msg != WM_CTLCOLORSTATIC &&
        msg != WM_CTLCOLORLISTBOX && msg != WM_CTLCOLOREDIT)
        return false;
    HIGHCONTRASTW hc{};
    hc.cbSize = sizeof hc;
    if (!SystemParametersInfoW(SPI_GETHIGHCONTRAST, sizeof hc, &hc, 0) || (hc.dwFlags & HCF_HIGHCONTRASTON))
        return false;
    if (msg != WM_NOTIFY) {
        auto dc = reinterpret_cast<HDC>(wp);
        auto bg =
            msg == WM_CTLCOLORLISTBOX || msg == WM_CTLCOLOREDIT ? RGB(255, 255, 255) : RGB(242, 248, 245);
        SetBkColor(dc, bg);
        SetTextColor(dc, RGB(22, 64, 71));
        SetDCBrushColor(dc, bg);
        return INT_PTR(GetStockObject(DC_BRUSH));
    }
    auto n = reinterpret_cast<NMCUSTOMDRAW*>(lp);
    if (!n || n->hdr.code != NM_CUSTOMDRAW || n->dwDrawStage != CDDS_PREPAINT ||
        n->hdr.idFrom == FIELD_DONE)
        return false;
    if (n->hdr.idFrom != IDOK && n->hdr.idFrom != IDCANCEL && n->hdr.idFrom != FIELD_CLEAR &&
        n->hdr.idFrom != FIELD_DELETE && n->hdr.idFrom != FIELD_EARLIER && n->hdr.idFrom != FIELD_LATER)
        return false;
    auto dc = n->hdc;
    auto r = n->rc;
    auto old = SaveDC(dc);
    bool primary = n->hdr.idFrom == IDOK;
    bool active = n->uItemState & (CDIS_SELECTED | CDIS_HOT);
    SelectObject(dc, GetStockObject(NULL_PEN));
    SelectObject(dc, GetStockObject(DC_BRUSH));
    SetDCBrushColor(dc, primary ? (active ? RGB(10, 88, 86) : RGB(23, 113, 111))
                                : (active ? RGB(199, 225, 221) : RGB(222, 237, 233)));
    int radius = (r.bottom - r.top) * 2 / 3;
    RoundRect(dc, r.left, r.top, r.right, r.bottom, radius, radius);
    SetBkMode(dc, TRANSPARENT);
    SetTextColor(dc, primary                         ? RGB(255, 255, 255)
                     : n->hdr.idFrom == FIELD_DELETE ? RGB(140, 43, 48)
                                                     : RGB(25, 68, 71));
    wchar_t title[128]{};
    GetWindowTextW(n->hdr.hwndFrom, title, 128);
    DrawTextW(dc, title, -1, &r, DT_SINGLELINE | DT_CENTER | DT_VCENTER);
    if (n->uItemState & CDIS_FOCUS) {
        InflateRect(&r, -3, -3);
        DrawFocusRect(dc, &r);
    }
    RestoreDC(dc, old);
    SetWindowLongPtrW(w, DWLP_MSGRESULT, CDRF_SKIPDEFAULT);
    return true;
}
void center(HWND w) {
    DWORD round = 2;
    DwmSetWindowAttribute(w, 33, &round, sizeof round);
    if (chinese) {
        wchar_t title[128]{};
        GetWindowTextW(w, title, 128);
        SetWindowTextW(w, wide(tr(utf8(title))).c_str());
        EnumChildWindows(w, translateChild, 0);
    }
    RECT parent{}, rect{};
    GetWindowRect(GetParent(w), &parent);
    GetWindowRect(w, &rect);
    MONITORINFO info{};
    info.cbSize = sizeof(info);
    GetMonitorInfoW(MonitorFromWindow(GetParent(w), MONITOR_DEFAULTTONEAREST), &info);
    auto work = info.rcWork;
    auto width = rect.right - rect.left, height = rect.bottom - rect.top;
    auto x = std::clamp((parent.left + parent.right - width) / 2, work.left,
                        std::max(work.left, work.right - width));
    auto y = std::clamp((parent.top + parent.bottom - height) / 2, work.top,
                        std::max(work.top, work.bottom - height));
    SetWindowPos(w, nullptr, x, y, 0, 0, SWP_NOZORDER | SWP_NOSIZE | SWP_NOACTIVATE);
}
std::string field(HWND w, int id) {
    wchar_t text[512]{};
    GetDlgItemTextW(w, id, text, int(std::size(text)));
    return trimmed(utf8(text));
}
void init(HWND w, int id, const std::string& content, int n) {
    SendDlgItemMessageW(w, id, EM_SETLIMITTEXT, n, 0);
    SetDlgItemTextW(w, id, wide(content).c_str());
}
struct Edit {
    Task task;
    std::function<void(const Task&, bool)> save;
};
struct Entry {
    bool city;
    std::string value;
};
template <class T> T& data(HWND w) {
    return *reinterpret_cast<T*>(GetWindowLongPtrW(w, DWLP_USER));
}
INT_PTR CALLBACK editProc(HWND w, UINT msg, WPARAM wp, LPARAM lp) {
    if (auto painted = styleDialog(w, msg, wp, lp))
        return painted;
    try {
        if (msg == WM_INITDIALOG) {
            SetWindowLongPtrW(w, DWLP_USER, lp);
            auto& t = data<Edit>(w).task;
            SetWindowTextW(w, t.id.empty() ? L"New task" : L"Edit task");
            ShowWindow(GetDlgItem(w, FIELD_DELETE), t.id.empty() ? SW_HIDE : SW_SHOW);
            init(w, FIELD_TITLE, t.title, 320);
            init(w, FIELD_DAY, t.day, 10);
            init(w, FIELD_TIME, t.minute ? hhmm(*t.minute) : "", 5);
            CheckDlgButton(w, FIELD_DONE, t.done ? BST_CHECKED : BST_UNCHECKED);
            center(w);
            return TRUE;
        }
        if (msg != WM_COMMAND)
            return FALSE;
        auto& state = data<Edit>(w);
        switch (LOWORD(wp)) {
        case FIELD_EARLIER:
        case FIELD_LATER: {
            auto current = field(w, FIELD_TIME);
            auto t = appTime(now());
            auto minute = current.empty() ? t.tm_hour * 60 + t.tm_min / 5 * 5 : parseTime(current);
            init(w, FIELD_TIME, hhmm(std::clamp(minute + (LOWORD(wp) == FIELD_LATER ? 5 : -5), 0, 1435)),
                 5);
            return TRUE;
        }
        case FIELD_CLEAR:
            SetDlgItemTextW(w, FIELD_TIME, L"");
            return TRUE;
        case FIELD_DELETE:
            if (!state.task.id.empty() && confirmRemoval(w)) {
                state.save(state.task, true);
                EndDialog(w, IDOK);
            }
            return TRUE;
        case IDOK: {
            Task t = state.task;
            t.title = field(w, FIELD_TITLE);
            t.day = field(w, FIELD_DAY);
            auto time = field(w, FIELD_TIME);
            if (time.empty())
                t.minute.reset();
            else
                t.minute = parseTime(time);
            t.done = IsDlgButtonChecked(w, FIELD_DONE) == BST_CHECKED;
            state.save(t, false);
            EndDialog(w, IDOK);
            return TRUE;
        }
        case IDCANCEL:
            EndDialog(w, IDCANCEL);
            return TRUE;
        }
    } catch (const std::exception& e) {
        userError(w, e.what());
        return TRUE;
    }
    return FALSE;
}
INT_PTR CALLBACK inputProc(HWND w, UINT msg, WPARAM wp, LPARAM lp) {
    if (auto painted = styleDialog(w, msg, wp, lp))
        return painted;
    try {
        if (msg == WM_INITDIALOG) {
            SetWindowLongPtrW(w, DWLP_USER, lp);
            auto& entry = data<Entry>(w);
            SetWindowTextW(w, entry.city ? L"Weather city" : L"Go to day");
            SetDlgItemTextW(w, FIELD_LABEL, entry.city ? L"&City name" : L"&Local date (YYYY-MM-DD)");
            SetDlgItemTextW(
                w, FIELD_INFO,
                entry.city ? L"Aria sends this name to Open-Meteo and uses the first city match. Check the "
                             L"result in Weather."
                           : L"Use the arrow buttons to step between days. Press Home to return to today.");
            init(w, FIELD_TITLE, entry.value, entry.city ? 160 : 10);
            center(w);
            return TRUE;
        }
        if (msg != WM_COMMAND)
            return FALSE;
        if (LOWORD(wp) == IDCANCEL) {
            EndDialog(w, IDCANCEL);
            return TRUE;
        }
        if (LOWORD(wp) == IDOK) {
            auto& entry = data<Entry>(w);
            entry.value = field(w, FIELD_TITLE);
            if (entry.city)
                manualWeather(entry.value);
            else
                require(validDay(entry.value), "Enter a valid date in YYYY-MM-DD format.");
            EndDialog(w, IDOK);
            return TRUE;
        }
    } catch (const std::exception& e) {
        userError(w, e.what());
        return TRUE;
    }
    return FALSE;
}
INT_PTR CALLBACK historyProc(HWND w, UINT msg, WPARAM wp, LPARAM lp) {
    if (auto painted = styleDialog(w, msg, wp, lp))
        return painted;
    if (msg == WM_INITDIALOG) {
        try {
            const auto& plan = *reinterpret_cast<const Plan*>(lp);
            auto summary =
                plan.since ? tr("Focus running  ") + elapsedText(plan.elapsed(now())) : tr("Focus is off");
            summary += "     |     " + std::to_string(plan.history.size()) + tr(" saved sessions");
            SetDlgItemTextW(w, FIELD_INFO, wide(summary).c_str());
            auto line = [&](const std::string& text) {
                SendDlgItemMessageW(w, FIELD_RECORDS, LB_ADDSTRING, 0,
                                    reinterpret_cast<LPARAM>(wide(text).c_str()));
            };
            if (plan.history.empty())
                line(tr("Finished sessions will appear here."));
            for (auto i = plan.history.rbegin(); i != plan.history.rend(); ++i) {
                auto t = appTime(i->start);
                line(dayAt(i->start) + "    " + hhmm(t.tm_hour * 60 + t.tm_min) + "        " +
                     elapsedText(i->end - i->start));
            }
            center(w);
        } catch (const std::exception& e) {
            userError(w, e.what());
            EndDialog(w, IDCANCEL);
        }
        return TRUE;
    }
    if (msg == WM_COMMAND && (LOWORD(wp) == IDOK || LOWORD(wp) == IDCANCEL)) {
        EndDialog(w, IDOK);
        return TRUE;
    }
    return FALSE;
}
struct Starts {
    const std::vector<Task>& tasks;
    std::optional<std::string> selected;
};
INT_PTR CALLBACK startsProc(HWND w, UINT msg, WPARAM wp, LPARAM lp) {
    if (auto painted = styleDialog(w, msg, wp, lp))
        return painted;
    try {
        if (msg == WM_INITDIALOG) {
            SetWindowLongPtrW(w, DWLP_USER, lp);
            const auto& starts = data<Starts>(w).tasks;
            SetWindowTextW(w, L"Scheduled starts");
            SetDlgItemTextW(w, FIELD_INFO, L"Choose a task to see its day and position on the timeline.");
            SetDlgItemTextW(w, IDOK, L"&Show task");
            for (const auto& t : starts) {
                auto label = wide(t.day + "   " + hhmm(*t.minute) + "     " + t.title);
                SendDlgItemMessageW(w, FIELD_RECORDS, LB_ADDSTRING, 0,
                                    reinterpret_cast<LPARAM>(label.c_str()));
            }
            SendDlgItemMessageW(w, FIELD_RECORDS, LB_SETCURSEL, 0, 0);
            center(w);
            return TRUE;
        }
        if (msg != WM_COMMAND)
            return FALSE;
        if (LOWORD(wp) == IDCANCEL) {
            EndDialog(w, IDCANCEL);
            return TRUE;
        }
        if (LOWORD(wp) == IDOK || (LOWORD(wp) == FIELD_RECORDS && HIWORD(wp) == LBN_DBLCLK)) {
            auto& state = data<Starts>(w);
            auto i = SendDlgItemMessageW(w, FIELD_RECORDS, LB_GETCURSEL, 0, 0);
            if (i >= 0 && size_t(i) < state.tasks.size())
                state.selected = state.tasks[i].id;
            EndDialog(w, IDOK);
            return TRUE;
        }
    } catch (const std::exception& e) {
        userError(w, e.what());
        EndDialog(w, IDCANCEL);
        return TRUE;
    }
    return FALSE;
}
bool modal(HWND parent, int id, DLGPROC proc, const void* payload) {
    auto result = DialogBoxParamW(GetModuleHandleW(nullptr), MAKEINTRESOURCEW(id), parent, proc,
                                  reinterpret_cast<LPARAM>(payload));
    require(result != -1, "The dialog could not open.", Error::unavailable);
    return result == IDOK;
}
} // namespace
bool confirmRemoval(HWND parent) {
    return MessageBoxW(parent, wide(tr("Delete this task and its reminder?")).c_str(),
                       wide(tr("Delete task")).c_str(),
                       MB_YESNO | MB_ICONQUESTION | MB_DEFBUTTON2) == IDYES;
}
bool editDialog(HWND parent, const Task& task, const std::function<void(const Task&, bool)>& save) {
    Edit state{task, save};
    return modal(parent, ARIA_TASK, editProc, &state);
}
std::optional<std::string> inputDialog(HWND parent, bool city, std::string value) {
    Entry e{city, std::move(value)};
    if (modal(parent, ARIA_ENTRY, inputProc, &e))
        return e.value;
    return {};
}
void focusDialog(HWND parent, const Plan& p) {
    modal(parent, ARIA_HISTORY, historyProc, &p);
}
std::optional<std::string> startsDialog(HWND parent, const std::vector<Task>& starts) {
    Starts state{starts, {}};
    modal(parent, ARIA_HISTORY, startsProc, &state);
    return state.selected;
}
std::optional<fs::path> layoutDialog(HWND parent, bool save) {
    auto check = [](HRESULT hr) {
        require(SUCCEEDED(hr), "The dialog could not open.", Error::unavailable);
    };
    IFileDialog* raw = nullptr;
    check(CoCreateInstance(save ? CLSID_FileSaveDialog : CLSID_FileOpenDialog, nullptr,
                           CLSCTX_INPROC_SERVER, IID_IFileDialog, reinterpret_cast<void**>(&raw)));
    auto release = [](IUnknown* p) { p->Release(); };
    std::unique_ptr<IFileDialog, decltype(release)> dialog(raw, release);
    FILEOPENDIALOGOPTIONS flags = 0;
    check(dialog->GetOptions(&flags));
    check(dialog->SetOptions(flags | FOS_FORCEFILESYSTEM | FOS_NOCHANGEDIR | FOS_PATHMUSTEXIST |
                             FOS_DONTADDTORECENT | (save ? FOS_OVERWRITEPROMPT : FOS_FILEMUSTEXIST)));
    auto label = wide(tr("Aria layout preset"));
    COMDLG_FILTERSPEC filter{label.c_str(), L"*.json"};
    check(dialog->SetFileTypes(1, &filter));
    check(dialog->SetDefaultExtension(L"json"));
    check(dialog->SetTitle(wide(tr(save ? "Export layout..." : "Import layout...")).c_str()));
    if (save)
        check(dialog->SetFileName(L"Aria-layout.json"));
    auto hr = dialog->Show(parent);
    if (hr == HRESULT_FROM_WIN32(ERROR_CANCELLED))
        return {};
    check(hr);
    IShellItem* item = nullptr;
    check(dialog->GetResult(&item));
    std::unique_ptr<IShellItem, decltype(release)> selected(item, release);
    PWSTR name = nullptr;
    check(selected->GetDisplayName(SIGDN_FILESYSPATH, &name));
    std::unique_ptr<wchar_t, decltype(&CoTaskMemFree)> path(name, CoTaskMemFree);
    return fs::path(path.get());
}
void userError(HWND parent, const char* text) {
    std::string error = text;
    if (chinese && error.rfind("Plan left untouched. ", 0) == 0)
        error = tr("Plan left untouched. ") + tr(error.substr(std::string("Plan left untouched. ").size()));
    MessageBoxW(parent, wide(tr(error)).c_str(), L"Aria", MB_OK | MB_ICONINFORMATION);
}
} // namespace aria
