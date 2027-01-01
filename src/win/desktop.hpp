#pragma once
#include "dialog.hpp"
#include "draw.hpp"
#include "network.hpp"
#include "resources.h"
#include <shellapi.h>

namespace aria {
enum Timer : UINT_PTR {
    clockTimer = 1,
    animationTimer,
    attentionTimer,
    checkTimer,
    reloadTimer,
    locationTimer,
    lensTimer,
    verifyTimer,
    dockTimer,
    hintTimer
};
constexpr UINT trayMessage = WM_APP + 40, foregroundMessage = WM_APP + 41, revealMessage = WM_APP + 42;
constexpr UINT barMessage = WM_APP + 45;
constexpr UINT accessMessage = WM_APP + 43;
struct Menu;
class AccessProvider;
struct Display {
    std::string id;
    Area work;
    double scale = 1;
};
class Desktop {
  public:
    Desktop(fs::path folder, fs::path resources);
    int run(const std::wstring& className);

  private:
    friend class AccessProvider;
    std::shared_ptr<Desktop*> accessTarget;
    unsigned layoutGeneration = 0;
    LRESULT accessible(WPARAM requested);
    std::optional<ui::Contrast> contrastColors() const;
    ui::View view() const;
    HWND window = nullptr;
    HICON icon = nullptr;
    UINT taskbarCreated = 0;
    bool initialized = false, dragWindow = false, guarded = false, highContrast = false;
    bool settingsWritable = true, systemMotion = true, raised = false, listening = false;
    bool painted = false, verifying = false, registered = false, positioning = false, locked = false;
    ULONGLONG shellUntil = 0;
    ULONGLONG retryAfter = 0;
    bool blocked() const;
    bool visibleBanner();
    void verify();
    void arrangeBar();
    void releaseBar();
    void shape();
    LONG contentHeight(LONG width, LONG height) const {
        return registered ? std::min(height, width * ui::height / ui::width) : height;
    }
    void mode(int value);
    bool deferred = false, following = true;
    int timedPage = 0, poolPage = 0, keyboardIndex = -1;
    int modalLevel = 0;
    ULONGLONG startedEffect = 0;
    std::optional<Seconds> nextAlarm;
    std::string today, day, hint;
    std::vector<Task> attention;
    ui::Point down{};
    ui::Hit press{}, hover{};
    Task heldTask;
    std::optional<ui::Drag> drag;
    ui::Effect effect;
    ui::Layout layout;
    ui::Editor editor;
    bool pendingLayoutReload = false, componentWritable = true;
    void updateLayout(const std::function<void()>& action);
    void saveLayout(const Components& next);
    void reloadLayout();
    void resumeLayoutReload();
    void toggleLayoutEditor();
    void editComponentMenu(POINT point);
    void inspectComponent();
    int accessibleCount() const {
        return tucked() ? 1 : editor.active() ? ui::editorChildCount : int(layout.hits.size());
    }
    int accessibleFocus() const {
        if (tucked())
            return 1;
        if (editor.active() && editor.selected)
            return int(*editor.selected) + 1;
        return keyboardIndex + 1;
    }
    void layoutFiles(bool save);
    void editorTool(ui::Tool tool);
    void selectComponent(Component id);
    void invalidateComponent(Component id, float padding);
    fs::path base;
    Store store;
    Plan plan;
    std::array<Theme, 4> themes;
    std::optional<Pack> pack;
    Preferences prefs;
    Surface surface;
    WeatherJob weather;
    std::unique_ptr<LocationRequest> location;

    bool tucked() const { return prefs.anchor.edge != Edge::none; }
    bool reduced() const { return prefs.reduceMotion || !systemMotion || highContrast; }
    bool resting() const { return guarded || tucked(); }
    bool busy() const {
        return modalLevel > 0 || dragWindow || editor.grabbed() || press.kind != ui::Action::none ||
               bool(drag);
    }
    bool hasCompanion() const {
        return !highContrast && (prefs.theme[Slot::backdrop] == Style::academy ||
                                 editor.current()[Component::companion].visualOverride());
    }
    void readLanguage();
    void readSettings();
    void saveSettings();
    void preferencesChanged();
    void accessibilitySettings();
    void tray(bool add);
    void restorePlacement();
    void placeWindow(const Display& monitor);
    void savePosition(bool allowTuck);
    void tuck(Edge side);
    void reveal();
    void refresh();
    void apply(Plan updated);
    void reload();
    void showDay(const std::string& date);
    void showTask(const Task& task);
    void tick();
    void armClock();
    void setGuarded(bool value);
    void lower();
    void notify(std::vector<Task> batch);
    void message(std::string label);
    void repaint();
    void repaintTasks();
    void paint();
    void scheduleWeather(bool manual = false);
    void pollLocation();
    void animate(const std::string& id, bool completed = false);
    void endAnimation();
    void chooseTheme(const Theme& theme);
    void selectCompanion(int index);
    void change(const Task& task, const Change& patch);
    void edit(Task task);
    void remove(const Task& task);
    void command(int id, const Task& selected);
    void popup(ui::Action type, const std::string& id, POINT point);
    void activate(const ui::Hit& hit);
    void wheel(int direction, ui::Point point);
    void key(WPARAM key);
    ui::Point point(LPARAM coordinates) const;
    void pointerDown(ui::Point point);
    void pointerMove(ui::Point point);
    void pointerUp(ui::Point point);
    void cancelGrab();
    LRESULT messageProc(UINT msg, WPARAM wp, LPARAM lp);
    static LRESULT CALLBACK callback(HWND hwnd, UINT msg, WPARAM wp, LPARAM lp);
    struct Interaction {
        Desktop& window;
        explicit Interaction(Desktop& app) : window(app) { ++window.modalLevel; }
        ~Interaction() {
            if (--window.modalLevel == 0 && IsWindow(window.window)) {
                window.resumeLayoutReload();
                PostMessageW(window.window, foregroundMessage, 0, 0);
            }
        }
    };
};
Display currentMonitor(HWND hwnd);
bool fullscreen();
} // namespace aria
