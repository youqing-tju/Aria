#include "locale/text.hpp"
// MSAA simple children expose the owner-drawn controls without extra windows.
#include "desktop.hpp"
#include "ui/access.hpp"
#include <oleacc.h>
#include <cmath>
#include <new>

namespace aria {
namespace {
HRESULT stringValue(BSTR* out, const std::string& value) {
    if (!out)
        return E_POINTER;
    *out = nullptr;
    if (value.empty())
        return S_FALSE;
    auto text = wide(value);
    *out = SysAllocStringLen(text.c_str(), UINT(text.size()));
    return *out ? S_OK : E_OUTOFMEMORY;
}
HRESULT number(VARIANT* out, LONG value) {
    if (!out)
        return E_POINTER;
    VariantInit(out);
    out->vt = VT_I4;
    out->lVal = value;
    return S_OK;
}
} // namespace
class AccessProvider final : public IAccessible {
    LONG refs = 1;
    std::weak_ptr<Desktop*> target;
    Desktop* owner() const {
        auto link = target.lock();
        return link ? *link : nullptr;
    }
    static LONG count(const Desktop& d) { return d.accessibleCount(); }
    static ui::Description describe(const Desktop& d, int index) {
        if (!index)
            return {"Aria, " + d.day + ", " + d.view().clock, {}};
        if (d.tucked())
            return {tr("Show Aria"), "Enter"};
        if (d.editor.active())
            return ui::describeEditor(d.editor, index - 1);
        return ui::describe(d.layout, d.layout.hits[index - 1], d.view());
    }
    template <class Func> HRESULT child(VARIANT id, Func&& f) const noexcept {
        auto d = owner();
        if (!d)
            return CO_E_OBJNOTCONNECTED;
        if (id.vt != VT_I4 || id.lVal < 0 || id.lVal > count(*d))
            return E_INVALIDARG;
        try {
            return f(*d, int(id.lVal));
        } catch (...) {
            return E_FAIL;
        }
    }
    HRESULT queue(VARIANT id, bool focusOnly) {
        return child(id, [&](Desktop& d, int i) -> HRESULT {
            if (!i || d.busy() || d.guarded || !IsWindowEnabled(d.window))
                return S_FALSE;
            if (focusOnly && GetForegroundWindow() != d.window)
                return S_FALSE;
            // Modal actions run after the COM call. A stale child index never
            // acts on a different task following a concurrent CLI update.
            return PostMessageW(d.window, accessMessage, i | (focusOnly ? 0x10000u : 0u),
                                d.layoutGeneration)
                       ? S_OK
                       : E_FAIL;
        });
    }

  public:
    explicit AccessProvider(const std::shared_ptr<Desktop*>& d) : target(d) {}
    HRESULT STDMETHODCALLTYPE QueryInterface(REFIID id, void** out) override {
        if (!out)
            return E_POINTER;
        *out = nullptr;
        if (id != IID_IUnknown && id != IID_IDispatch && id != IID_IAccessible)
            return E_NOINTERFACE;
        *out = static_cast<IAccessible*>(this);
        AddRef();
        return S_OK;
    }
    ULONG STDMETHODCALLTYPE AddRef() override { return InterlockedIncrement(&refs); }
    ULONG STDMETHODCALLTYPE Release() override {
        auto n = InterlockedDecrement(&refs);
        if (!n)
            delete this;
        return n;
    }
    HRESULT STDMETHODCALLTYPE GetTypeInfoCount(UINT* out) override {
        if (!out)
            return E_POINTER;
        *out = 1;
        return S_OK;
    }
    HRESULT STDMETHODCALLTYPE GetTypeInfo(UINT index, LCID locale, ITypeInfo** out) override {
        if (!out)
            return E_POINTER;
        *out = nullptr;
        if (index)
            return DISP_E_BADINDEX;
        ITypeLib* lib = nullptr;
        auto hr = LoadRegTypeLib(LIBID_Accessibility, 1, 1, locale, &lib);
        if (FAILED(hr))
            return hr;
        hr = lib->GetTypeInfoOfGuid(IID_IAccessible, out);
        lib->Release();
        return hr;
    }
    HRESULT STDMETHODCALLTYPE GetIDsOfNames(REFIID, LPOLESTR* names, UINT n, LCID locale,
                                            DISPID* ids) override {
        ITypeInfo* info = nullptr;
        auto hr = GetTypeInfo(0, locale, &info);
        if (FAILED(hr))
            return hr;
        hr = DispGetIDsOfNames(info, names, n, ids);
        info->Release();
        return hr;
    }
    HRESULT STDMETHODCALLTYPE Invoke(DISPID member, REFIID, LCID locale, WORD flags, DISPPARAMS* args,
                                     VARIANT* result, EXCEPINFO* error, UINT* arg) override {
        ITypeInfo* info = nullptr;
        auto hr = GetTypeInfo(0, locale, &info);
        if (FAILED(hr))
            return hr;
        hr = DispInvoke(static_cast<IAccessible*>(this), info, member, flags, args, result, error, arg);
        info->Release();
        return hr;
    }
    HRESULT STDMETHODCALLTYPE get_accParent(IDispatch** out) override {
        if (!out)
            return E_POINTER;
        *out = nullptr;
        auto d = owner();
        if (!d)
            return CO_E_OBJNOTCONNECTED;
        IAccessible* outer = nullptr;
        auto hr = CreateStdAccessibleObject(d->window, OBJID_WINDOW, IID_IAccessible,
                                            reinterpret_cast<void**>(&outer));
        if (SUCCEEDED(hr))
            *out = outer;
        return hr;
    }
    HRESULT STDMETHODCALLTYPE get_accChildCount(LONG* out) override {
        if (!out)
            return E_POINTER;
        auto d = owner();
        *out = d ? count(*d) : 0;
        return d ? S_OK : CO_E_OBJNOTCONNECTED;
    }
    HRESULT STDMETHODCALLTYPE get_accChild(VARIANT id, IDispatch** out) override {
        if (!out)
            return E_POINTER;
        *out = nullptr;
        return child(id, [](Desktop&, int) { return S_FALSE; });
    }
    HRESULT STDMETHODCALLTYPE get_accName(VARIANT id, BSTR* out) override {
        return child(id, [&](Desktop& d, int i) { return stringValue(out, describe(d, i).name); });
    }
    HRESULT STDMETHODCALLTYPE get_accValue(VARIANT id, BSTR* out) override {
        return child(id, [&](Desktop& d, int i) {
            if (i && !d.tucked() && !d.editor.active() && d.layout.hits[i - 1].kind == ui::Action::weather)
                return stringValue(out, localWeather(d.prefs.weather.detail(now())));
            return stringValue(out, {});
        });
    }
    HRESULT STDMETHODCALLTYPE get_accDescription(VARIANT id, BSTR* out) override {
        return child(id, [&](Desktop& d, int i) {
            if (d.editor.active() && !d.tucked())
                return stringValue(out, i ? ""
                                          : tr("Edit layout. Tab selects a component. Arrows move it. "
                                               "Shift and arrows resize it."));
            return stringValue(out, i ? "" : tr("Schedule and focus. Tab moves between controls."));
        });
    }
    HRESULT STDMETHODCALLTYPE get_accRole(VARIANT id, VARIANT* out) override {
        return child(id, [&](Desktop& d, int i) {
            return number(out, !i                      ? ROLE_SYSTEM_CLIENT
                               : describe(d, i).toggle ? ROLE_SYSTEM_CHECKBUTTON
                                                       : ROLE_SYSTEM_PUSHBUTTON);
        });
    }
    HRESULT STDMETHODCALLTYPE get_accState(VARIANT id, VARIANT* out) override {
        return child(id, [&](Desktop& d, int i) {
            LONG state = STATE_SYSTEM_FOCUSABLE;
            if (!IsWindowVisible(d.window))
                state |= STATE_SYSTEM_INVISIBLE;
            if (!IsWindowEnabled(d.window))
                state |= STATE_SYSTEM_UNAVAILABLE;
            if (GetFocus() == d.window && d.accessibleFocus() == i)
                state |= STATE_SYSTEM_FOCUSED;
            if (d.editor.active() && !d.tucked() &&
                ((i == componentCount + int(ui::Tool::undo) + 1 && !d.editor.canUndo()) ||
                 (i == componentCount + int(ui::Tool::redo) + 1 && !d.editor.canRedo())))
                state |= STATE_SYSTEM_UNAVAILABLE;
            if (i && describe(d, i).checked)
                state |= STATE_SYSTEM_CHECKED;
            return number(out, state);
        });
    }
    HRESULT STDMETHODCALLTYPE get_accHelp(VARIANT, BSTR* out) override { return stringValue(out, {}); }
    HRESULT STDMETHODCALLTYPE get_accHelpTopic(BSTR* out, VARIANT, LONG* topic) override {
        if (!topic || !out)
            return E_POINTER;
        *topic = 0;
        *out = nullptr;
        return S_FALSE;
    }
    HRESULT STDMETHODCALLTYPE get_accKeyboardShortcut(VARIANT id, BSTR* out) override {
        return child(id, [&](Desktop& d, int i) { return stringValue(out, describe(d, i).shortcut); });
    }
    HRESULT STDMETHODCALLTYPE get_accFocus(VARIANT* out) override {
        if (!out)
            return E_POINTER;
        VariantInit(out);
        auto d = owner();
        if (!d)
            return CO_E_OBJNOTCONNECTED;
        if (GetFocus() != d->window)
            return S_FALSE;
        return number(out, d->accessibleFocus());
    }
    HRESULT STDMETHODCALLTYPE get_accSelection(VARIANT* out) override {
        if (!out)
            return E_POINTER;
        VariantInit(out);
        return S_FALSE;
    }
    HRESULT STDMETHODCALLTYPE get_accDefaultAction(VARIANT id, BSTR* out) override {
        return child(id, [&](Desktop& d, int i) {
            return stringValue(out, !i ? "" : describe(d, i).toggle ? tr("Toggle") : tr("Press"));
        });
    }
    HRESULT STDMETHODCALLTYPE accSelect(LONG flags, VARIANT id) override {
        return flags == SELFLAG_TAKEFOCUS ? queue(id, true) : E_INVALIDARG;
    }
    HRESULT STDMETHODCALLTYPE accLocation(LONG* x, LONG* y, LONG* w, LONG* h, VARIANT id) override {
        if (!x || !y || !w || !h)
            return E_POINTER;
        return child(id, [&](Desktop& d, int i) {
            RECT rect{};
            POINT origin{};
            GetClientRect(d.window, &rect);
            ClientToScreen(d.window, &origin);
            *x = origin.x;
            *y = origin.y;
            *w = rect.right;
            *h = rect.bottom;
            if (i && !d.tucked()) {
                const auto b = d.editor.active() ? ui::editorArea(d.editor, i - 1)
                                                 : d.layout.physicalArea(d.layout.hits[i - 1]);
                *x += std::lround(b.x * rect.right / ui::width);
                *y += std::lround(b.y * d.contentHeight(rect.right, rect.bottom) / ui::height);
                *w = std::lround(b.w * rect.right / ui::width);
                *h = std::lround(b.h * d.contentHeight(rect.right, rect.bottom) / ui::height);
            }
            return S_OK;
        });
    }
    HRESULT STDMETHODCALLTYPE accNavigate(LONG direction, VARIANT id, VARIANT* out) override {
        if (!out)
            return E_POINTER;
        VariantInit(out);
        return child(id, [&](Desktop& d, int i) -> HRESULT {
            if (direction == NAVDIR_FIRSTCHILD && !i)
                return number(out, 1);
            if (direction == NAVDIR_LASTCHILD && !i)
                return number(out, count(d));
            if (direction == NAVDIR_NEXT && i && i < count(d))
                return number(out, i + 1);
            if (direction == NAVDIR_PREVIOUS && i > 1)
                return number(out, i - 1);
            return S_FALSE;
        });
    }
    HRESULT STDMETHODCALLTYPE accHitTest(LONG x, LONG y, VARIANT* out) override {
        if (!out)
            return E_POINTER;
        VariantInit(out);
        auto d = owner();
        if (!d)
            return CO_E_OBJNOTCONNECTED;
        POINT p{x, y};
        RECT rect{};
        ScreenToClient(d->window, &p);
        GetClientRect(d->window, &rect);
        if (!PtInRect(&rect, p))
            return S_FALSE;
        if (d->tucked())
            return number(out, 1);
        auto point = d->point(MAKELPARAM(p.x, p.y));
        if (d->editor.active())
            return number(out, ui::editorHit(d->editor, d->layout, point) + 1);
        auto hit = d->layout.hit(point);
        for (int i = count(*d); i > 0; --i)
            if (d->layout.hits[i - 1].matches(hit))
                return number(out, i);
        return number(out, CHILDID_SELF);
    }
    HRESULT STDMETHODCALLTYPE accDoDefaultAction(VARIANT id) override { return queue(id, false); }
    HRESULT STDMETHODCALLTYPE put_accName(VARIANT, BSTR) override { return E_NOTIMPL; }
    HRESULT STDMETHODCALLTYPE put_accValue(VARIANT, BSTR) override { return E_NOTIMPL; }
};
LRESULT Desktop::accessible(WPARAM requested) {
    if (!accessTarget)
        accessTarget = std::make_shared<Desktop*>(this);
    auto provider = new (std::nothrow) AccessProvider(accessTarget);
    if (!provider)
        return 0;
    auto result = LresultFromObject(IID_IAccessible, requested, provider);
    provider->Release();
    return result;
}
} // namespace aria
