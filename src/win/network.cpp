#include "network.hpp"
#include <winhttp.h>
#include <roapi.h>
#include <winstring.h>
#include <windows.devices.geolocation.h>
#include <wrl/client.h>
#include <atomic>
#include <mutex>
#include <thread>

namespace aria {
namespace {
struct Http {
    HINTERNET handle;
    explicit Http(HINTERNET h) : handle(h) {
        require(h != nullptr, "Weather connection unavailable", Error::unavailable);
    }
    ~Http() { WinHttpCloseHandle(handle); }
    Http(const Http&) = delete;
    Http& operator=(const Http&) = delete;
    operator HINTERNET() const { return handle; }
};
std::string fetchWeather(Service endpoint, const std::string& path, const std::atomic_bool& stopped) {
    auto check = [&](bool success) {
        require(!stopped && success, "Weather unavailable", Error::unavailable);
    };
    check(true);
    auto host = endpoint == Service::forecast ? L"api.open-meteo.com" : L"geocoding-api.open-meteo.com";
    Http session(WinHttpOpen(L"AriaDesktop/1.0", WINHTTP_ACCESS_TYPE_AUTOMATIC_PROXY, WINHTTP_NO_PROXY_NAME,
                             WINHTTP_NO_PROXY_BYPASS, 0));
    check(WinHttpSetTimeouts(session, 3000, 3500, 3500, 4000));
    Http connection(WinHttpConnect(session, host, INTERNET_DEFAULT_HTTPS_PORT, 0));
    Http request(WinHttpOpenRequest(connection, L"GET", wide(path).c_str(), nullptr, WINHTTP_NO_REFERER,
                                    WINHTTP_DEFAULT_ACCEPT_TYPES,
                                    WINHTTP_FLAG_SECURE | WINHTTP_FLAG_ESCAPE_DISABLE));
    DWORD features = WINHTTP_DISABLE_REDIRECTS | WINHTTP_DISABLE_COOKIES | WINHTTP_DISABLE_AUTHENTICATION;
    check(WinHttpSetOption(request, WINHTTP_OPTION_DISABLE_FEATURE, &features, sizeof(features)));
    check(WinHttpSendRequest(request, WINHTTP_NO_ADDITIONAL_HEADERS, 0, WINHTTP_NO_REQUEST_DATA, 0, 0, 0));
    check(WinHttpReceiveResponse(request, nullptr));
    DWORD status = 0, bytes = sizeof(status);
    check(WinHttpQueryHeaders(request, WINHTTP_QUERY_STATUS_CODE | WINHTTP_QUERY_FLAG_NUMBER,
                              WINHTTP_HEADER_NAME_BY_INDEX, &status, &bytes, WINHTTP_NO_HEADER_INDEX) &&
          status == 200);
    char chunk[4096];
    std::string response;
    const auto deadline = GetTickCount64() + 10000;
    do {
        check(GetTickCount64() < deadline && WinHttpReadData(request, chunk, sizeof chunk, &bytes));
        check(response.size() + bytes <= 131072);
        response.append(chunk, bytes);
    } while (bytes);
    return response;
}

namespace geo = ABI::Windows::Devices::Geolocation;
namespace foundation = ABI::Windows::Foundation;
using Microsoft::WRL::ComPtr;
} // namespace
// MinGW exposes the geolocation interfaces but omits this static method.
// Only the ABI prefix required by RequestAccessAsync is declared here.
constexpr GUID locatorStaticsIID = {
    0x9a8e7571, 0x2df5, 0x4591, {0x9f, 0x87, 0xeb, 0x5f, 0xd8, 0x94, 0xe9, 0xb7}};
struct AccessOperation : IInspectable {
    virtual HRESULT STDMETHODCALLTYPE put_Completed(IUnknown*) = 0;
    virtual HRESULT STDMETHODCALLTYPE get_Completed(IUnknown**) = 0;
    virtual HRESULT STDMETHODCALLTYPE GetResults(int*) = 0;
};
struct LocatorStatics : IInspectable {
    virtual HRESULT STDMETHODCALLTYPE RequestAccessAsync(AccessOperation**) = 0;
};
namespace {
void geoCheck(HRESULT hr) {
    require(SUCCEEDED(hr), "Windows location unavailable. Check location permissions or enter a city.",
            Error::unavailable);
}
struct LocationName {
    HSTRING name = nullptr;
    LocationName() {
        constexpr wchar_t cls[] = L"Windows.Devices.Geolocation.Geolocator";
        geoCheck(WindowsCreateString(cls, static_cast<UINT32>(std::size(cls) - 1), &name));
    }
    ~LocationName() { WindowsDeleteString(name); }
};
} // namespace

struct WeatherJob::Work {
    std::atomic_bool stopped{false};
    std::mutex lock;
    std::optional<Weather> result;
};
WeatherJob::~WeatherJob() {
    cancel();
}
void WeatherJob::cancel() {
    // A synchronous WinHTTP call may finish within its bounded timeout. A canceled
    // generation cannot start the next request, mutate the cache or publish to the UI.
    if (task) {
        std::lock_guard<std::mutex> guard(task->lock);
        task->stopped = true;
    }
    task.reset();
}
void WeatherJob::start(HWND target, const Weather& weather, Seconds at) {
    cancel();
    auto state = std::make_shared<Work>();
    std::thread([state, target, weather, at] {
        auto result = updateWeather(weather, at, [&](Service host, const std::string& path) {
            return fetchWeather(host, path, state->stopped);
        });
        std::lock_guard<std::mutex> guard(state->lock);
        if (!state->stopped) {
            state->result = std::move(result);
            PostMessageW(target, weatherMessage, 0, 0);
        }
    }).detach();
    task = std::move(state);
}
std::optional<Weather> WeatherJob::take() {
    if (!task)
        return {};
    auto state = task;
    std::lock_guard<std::mutex> guard(state->lock);
    if (!state->result)
        return {};
    task.reset();
    return std::move(state->result);
}
struct LocationRequest::Impl {
    ComPtr<AccessOperation> permission;
    ComPtr<geo::IGeolocator> locator;
    ComPtr<foundation::IAsyncOperation<geo::Geoposition*>> position;
    ComPtr<IAsyncInfo> progress;
    ULONGLONG started = GetTickCount64();
    ~Impl() {
        if (progress)
            progress->Cancel();
    }
};
LocationRequest::LocationRequest() : impl(std::make_unique<Impl>()) {
    LocationName cls;
    ComPtr<LocatorStatics> service;
    void* factory = nullptr;
    geoCheck(RoGetActivationFactory(cls.name, locatorStaticsIID, &factory));
    service.Attach(static_cast<LocatorStatics*>(factory));
    geoCheck(service ? S_OK : E_NOINTERFACE);
    geoCheck(service->RequestAccessAsync(impl->permission.GetAddressOf()));
    geoCheck(impl->permission.As(&impl->progress));
}
LocationRequest::~LocationRequest() = default;
std::optional<Place> LocationRequest::poll() {
    auto& w = *impl;
    require(GetTickCount64() - w.started < (w.permission ? 60000ULL : 15000ULL),
            "Location timed out. Enter a city instead.", Error::unavailable);
    AsyncStatus status{};
    geoCheck(w.progress->get_Status(&status));
    if (status == AsyncStatus::Started)
        return {};
    require(status == AsyncStatus::Completed, "Location canceled or denied. Enter a city instead.",
            Error::unavailable);
    if (w.permission) {
        int access = 0;
        geoCheck(w.permission->GetResults(&access));
        require(access == 1, "Location permission denied. Enter a city instead.", Error::unavailable);
        w.permission.Reset();
        w.progress.Reset();
        LocationName cls;
        ComPtr<IInspectable> instance;
        geoCheck(RoActivateInstance(cls.name, &instance));
        geoCheck(instance.As(&w.locator));
        geoCheck(w.locator->put_DesiredAccuracy(geo::PositionAccuracy_Default));
        // One fix only. Bound the wait in poll() and never subscribe to movement.
        w.started = GetTickCount64();
        geoCheck(w.locator->GetGeopositionAsync(w.position.GetAddressOf()));
        geoCheck(w.position.As(&w.progress));
        return {};
    }
    ComPtr<geo::IGeoposition> pos;
    ComPtr<geo::IGeocoordinate> coord;
    geoCheck(w.position->GetResults(pos.GetAddressOf()));
    geoCheck(pos->get_Coordinate(coord.GetAddressOf()));
    double latitude = 0, longitude = 0;
    geoCheck(coord->get_Latitude(&latitude));
    geoCheck(coord->get_Longitude(&longitude));
    w.progress.Reset();
    return coarse(latitude, longitude, "Approximate location");
}
} // namespace aria
