#include "locale/text.hpp"
#include "draw.hpp"
#include <objidl.h>
#include <gdiplus.h>
#include <algorithm>
#include <cmath>
#include <map>

namespace aria {
namespace {
namespace gd = Gdiplus;
gd::Color rgb(ui::Color c) {
    return gd::Color(0xff000000u | c);
}
void rounded(gd::GraphicsPath& path, gd::RectF r, float radius) {
    float d = std::min({r.Width, r.Height, radius * 2});
    if (d <= 0) {
        path.AddRectangle(r);
        return;
    }
    path.AddArc(r.X, r.Y, d, d, 180, 90);
    path.AddArc(r.GetRight() - d, r.Y, d, d, 270, 90);
    path.AddArc(r.GetRight() - d, r.GetBottom() - d, d, d, 0, 90);
    path.AddArc(r.X, r.GetBottom() - d, d, d, 90, 90);
    path.CloseFigure();
}
const wchar_t* family(ui::Font font) {
    if (chinese && font != ui::Font::mono)
        return L"Microsoft YaHei UI";
    if (font == ui::Font::mono)
        return L"Consolas";
    if (font == ui::Font::serif)
        return L"Georgia";
    return L"Segoe UI";
}
} // namespace
struct Surface::Impl {
    fs::path assets, packs;
    HDC memory = nullptr;
    HBITMAP bitmap = nullptr;
    HGDIOBJ old = nullptr;
    int width = 0, height = 0;
    std::map<std::string, std::unique_ptr<gd::Bitmap>> art;
    std::map<std::tuple<int, int, int>, std::unique_ptr<gd::Font>> fonts;
    void release() {
        if (memory) {
            SelectObject(memory, old);
            DeleteObject(bitmap);
            DeleteDC(memory);
        }
        memory = nullptr;
        width = height = 0;
    }
    ~Impl() { release(); }
    void size(HDC target, int w, int h) {
        if (w == width && h == height && memory)
            return;
        release();
        memory = CreateCompatibleDC(target);
        bitmap = CreateCompatibleBitmap(target, w, h);
        if (!memory || !bitmap) {
            if (memory)
                DeleteDC(memory);
            if (bitmap)
                DeleteObject(bitmap);
            memory = nullptr;
            throw Failure(Error::unavailable, "Cannot create a display surface");
        }
        old = SelectObject(memory, bitmap);
        width = w;
        height = h;
    }
    gd::Bitmap* image(const std::string& key) {
        auto found = art.find(key);
        if (found != art.end())
            return found->second.get();
        // The view only selects built-in stems or fixed numeric pack entries.
        const bool personal = key.size() == 5 && key.substr(0, 4) == "pack";
        auto base = personal ? packs : assets;
        auto file = base / ((personal ? key.substr(4) : key) + ".png");
        auto bitmap = std::make_unique<gd::Bitmap>(file.c_str(), FALSE);
        if (bitmap->GetLastStatus() != gd::Ok || !bitmap->GetWidth() || !bitmap->GetHeight() ||
            (personal && (bitmap->GetWidth() != 48 || bitmap->GetHeight() != 48))) {
            if (personal)
                return image("friend" + key.substr(4));
            throw Failure(Error::unavailable, "A theme image is missing or damaged");
        }
        return art.emplace(key, std::move(bitmap)).first->second.get();
    }
    gd::Font* font(const ui::Primitive& p) {
        int flags = (p.bold ? gd::FontStyleBold : 0) | (p.struck ? gd::FontStyleStrikeout : 0);
        auto key = std::make_tuple(int(p.font), int(p.size * 10), flags);
        // Resizing can visit hundreds of distinct text sizes. Bound the cache even
        // during a very long editing session and reuse ordinary sizes between paints.
        if (fonts.size() >= 96 && !fonts.count(key))
            fonts.clear();
        auto& face = fonts[key];
        if (!face) {
            face = std::make_unique<gd::Font>(family(p.font), p.size, flags, gd::UnitPixel);
            if (face->GetLastStatus() != gd::Ok)
                face = std::make_unique<gd::Font>(gd::FontFamily::GenericSansSerif(), p.size, flags,
                                                  gd::UnitPixel);
        }
        return face.get();
    }
    void paint(gd::Graphics& g, const ui::Primitive& p) {
        const auto b = p.box;
        gd::RectF r(b.x, b.y, b.w, b.h);
        gd::SolidBrush brush(rgb(p.color));
        if (p.shape == ui::Shape::text) {
            gd::StringFormat fmt;
            fmt.SetFormatFlags(gd::StringFormatFlagsNoWrap);
            fmt.SetTrimming(gd::StringTrimmingEllipsisCharacter);
            fmt.SetLineAlignment(gd::StringAlignmentCenter);
            fmt.SetAlignment(p.align == ui::Align::left     ? gd::StringAlignmentNear
                             : p.align == ui::Align::center ? gd::StringAlignmentCenter
                                                            : gd::StringAlignmentFar);
            auto w = wide(p.value);
            require(g.DrawString(w.c_str(), int(w.size()), font(p), r, &fmt, &brush) == gd::Ok,
                    "Text drawing failed", Error::unavailable);
        } else if (p.shape == ui::Shape::image) {
            auto* artImage = image(p.value);
            gd::ImageAttributes attributes;
            attributes.SetWrapMode(gd::WrapModeTileFlipXY);
            g.SetInterpolationMode(p.pixel ? gd::InterpolationModeNearestNeighbor
                                           : gd::InterpolationModeHighQualityBicubic);
            g.SetPixelOffsetMode(gd::PixelOffsetModeHalf);
            g.DrawImage(artImage, r, 0.f, 0.f, float(artImage->GetWidth()), float(artImage->GetHeight()),
                        gd::UnitPixel, &attributes);
            g.SetPixelOffsetMode(gd::PixelOffsetModeDefault);
        } else if (p.shape == ui::Shape::line) {
            gd::Pen pen(rgb(p.color), p.stroke);
            pen.SetLineCap(gd::LineCapRound, gd::LineCapRound, gd::DashCapRound);
            g.DrawLine(&pen, b.x, b.y, b.x + b.w, b.y + b.h);
        } else if (p.shape == ui::Shape::ellipse) {
            if (p.stroke > 0) {
                gd::Pen pen(rgb(p.color), p.stroke);
                g.DrawEllipse(&pen, r);
            } else
                g.FillEllipse(&brush, r);
        } else {
            if (!p.radius && !p.stroke && p.color == p.end) {
                g.SetSmoothingMode(gd::SmoothingModeNone);
                g.FillRectangle(&brush, r);
                g.SetSmoothingMode(gd::SmoothingModeAntiAlias);
                return;
            }
            gd::GraphicsPath path;
            rounded(path, r, p.radius);
            if (p.stroke > 0) {
                gd::Pen pen(rgb(p.color), p.stroke);
                g.DrawPath(&pen, &path);
            } else if (p.color != p.end) {
                gd::LinearGradientBrush gradient(r, rgb(p.color), rgb(p.end),
                                                 gd::LinearGradientModeVertical);
                gradient.SetWrapMode(gd::WrapModeTileFlipY);
                g.FillPath(&gradient, &path);
            } else
                g.FillPath(&brush, &path);
        }
    }
};
Surface::Surface(fs::path assets, fs::path packs) : impl(std::make_unique<Impl>()) {
    impl->assets = std::move(assets);
    impl->packs = std::move(packs);
}
Surface::~Surface() = default;
void Surface::trim() {
    impl->release();
    impl->art.clear();
    impl->fonts.clear();
}
void Surface::draw(HDC target, RECT client, RECT update, const ui::Scene& scene, bool tab) {
    if (client.right <= 0 || client.bottom <= 0)
        return;
    if (impl->width != client.right || impl->height != client.bottom)
        update = client;
    impl->size(target, client.right, client.bottom);
    const float sx = float(client.right) / (tab ? 20 : ui::width);
    const float sy = float(client.bottom) / (tab ? 80 : ui::height);
    {
        gd::Graphics g(impl->memory);
        g.SetPageUnit(gd::UnitPixel);
        g.SetSmoothingMode(gd::SmoothingModeAntiAlias);
        g.SetTextRenderingHint(gd::TextRenderingHintClearTypeGridFit);
        g.SetClip(
            gd::Rect(update.left, update.top, update.right - update.left, update.bottom - update.top));
        g.ScaleTransform(sx, sy);
        for (auto& op : scene.items) {
            auto b = op.box;
            if ((std::min(b.y, b.y + b.h) - 4) * sy > update.bottom ||
                (std::max(b.y, b.y + b.h) + 4) * sy < update.top ||
                (std::min(b.x, b.x + b.w) - 4) * sx > update.right ||
                (std::max(b.x, b.x + b.w) + 4) * sx < update.left)
                continue;
            impl->paint(g, op);
        }
    }
    require(BitBlt(target, update.left, update.top, update.right - update.left, update.bottom - update.top,
                   impl->memory, update.left, update.top, SRCCOPY) != 0,
            "Display transfer failed", Error::unavailable);
}
} // namespace aria
