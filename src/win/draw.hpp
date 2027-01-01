#pragma once
#include "ui/scene.hpp"
#include <windows.h>
#include <memory>

namespace aria {
class Surface {
    struct Impl;
    std::unique_ptr<Impl> impl;

  public:
    Surface(fs::path assets, fs::path packs);
    ~Surface();
    void trim();
    void draw(HDC target, RECT client, RECT update, const ui::Scene& scene, bool tab);
};
} // namespace aria
