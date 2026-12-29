"""Exercise an explicit on-canvas gesture for each study with a mouse and touch."""

import argparse
from playwright.sync_api import expect, sync_playwright
from browser import DESKTOP, LAB, entry, project, wait_idle, no_overflow

# Inputs are in the 480 x 300 reference space. Two coordinates tap. Four drag.
# The default expected result for a drag is the high stop. A tap advances once.
CASES = {
    "eclipse": (174, 119, 308, 117), "keycap": (240, 144), "orbit": (108, 126),
    "timeline": (438, 184), "bloom": (240, 128), "pocket": (417, 147, 235, 165),
    "seal": (282, 156), "rocker": (357, 149), "zip": (105, 145, 396, 145),
    "membrane": (130, 150, 368, 150), "cord": (291, 192, 291, 254), "guard": (240, 160),
    "ticket": (286, 83, 286, 183), "clasp": (135, 148, 211, 148), "heart": (240, 198, 240, 54),
    "detent": (240, 63, 286, 234), "silk": (176, 165, 433, 165),
    "elastic": (240, 158, 428, 158), "carry": (142, 181, 142, 85),
    "prism": (140, 208, 418, 208), "bracket": (302, 160, 420, 160),
    "curve": (240, 198, 240, 57), "anchor": (240, 150, 368, 222), "constellation": (198, 110),
    "hinge": (142, 148, 362, 148), "hero": (240, 201, 240, 55), "portal": (129, 119),
    "shutter": (106, 147, 315, 147), "peel": (396, 261, 126, 65), "glyph": (240, 148),
    "fan": (205, 146, 388, 146), "compare": (166, 150, 447, 150),
    "concertina": (127, 170, 363, 170), "cohort": (99, 149, 398, 149),
    "ribbon": (240, 61, 240, 261), "handoff": (130, 157, 352, 157),
    "bento": (240, 140, 355, 140), "receipt": (240, 95, 240, 228),
    "cascade": (155, 100, 301, 100), "lasso": (107, 143, 366, 143),
    "archive": (241, 93, 241, 235), "dock": (164, 150, 408, 150), "wrap": (134, 145, 376, 145),
    "direction": (97, 113, 398, 113), "chapter": (150, 132, 387, 132),
    "tide": (236, 206, 236, 58), "pendulum": (155, 130, 333, 130),
    "alphabet": (397, 61, 397, 256), "underline": (101, 105, 398, 105),
    "minimap": (380, 96, 380, 244), "tunnel": (368, 141, 101, 141),
    "line": (240, 116, 240, 250), "echo": (363, 251, 132, 251),
    "finish": (244, 250, 403, 250), "hush": (241, 137), "beacon": (287, 86),
    "validation": (115, 148), "notices": (338, 150, 123, 150), "carbon": (241, 142),
    "download": (240, 75, 240, 230), "proof": (240, 146), "medal": (235, 125),
    "gyro": (85, 148, 391, 148), "globe": (146, 148, 335, 148),
    "cradle": (89, 146, 345, 146), "scale": (240, 106, 240, 240),
    "bounce": (68, 134, 404, 134), "vessels": (165, 151, 382, 151),
    "cable": (333, 80, 421, 80), "gears": (111, 145, 399, 145),
    "lift": (240, 160, 240, 60), "packing": (225, 140, 408, 140),
    "courier": (87, 191, 390, 191), "dither": (161, 140, 442, 140),
    "pathfinder": (73, 145, 400, 145), "automaton": (240, 113, 240, 258),
    "loom": (95, 157, 390, 157), "flipdot": (101, 143, 365, 143),
    "voxel": (113, 183, 394, 183), "nap": (235, 141), "mosaic": (80, 154, 426, 154),
    "weather": (112, 147, 388, 147), "lantern": (120, 148, 439, 148),
    "aurora": (92, 108, 452, 108), "wiper": (95, 136, 398, 136),
    "sunroom": (103, 148, 437, 148), "vista": (397, 146, 88, 146),
    "breeze": (125, 162, 456, 162), "contours": (158, 150, 415, 242),
    "steep": (241, 68, 241, 239), "kaleidoscope": (240, 44, 246, 269),
    "bridge": (160, 160, 443, 160), "plotter": (119, 143, 443, 143),
    "marking": (240, 150, 240, 244), "focus": (125, 147, 374, 147),
    "hourglass": (240, 86, 240, 253), "level": (140, 163, 240, 163),
    "walker": (82, 186, 417, 186), "triad": (168, 146, 287, 252),
    "whale": (132, 155, 436, 155),
}
TARGET = {
    "eclipse": "Night", "keycap": "Focusing", "orbit": "Break",
    "timeline": "12:00", "bloom": "Reopened", "pocket": "Open",
    "beacon": 2, "notices": 1, "marking": 3, "level": 15,
}


def gesture(page, session, control, points, cancel=False):
    start = project(control, *points[:2])
    if len(points) == 2:
        (page.touchscreen.tap if session else page.mouse.click)(*start)
        return
    end = project(control, *points[2:])
    if not session:
        page.mouse.move(*start)
        page.mouse.down()
        page.mouse.move(*end, steps=4)
        if cancel:
            page.keyboard.press("Escape")
        page.mouse.up()
        return
    for i in range(5):
        x, y = [a + (b-a)*i/4 for a, b in zip(start, end)]
        session.send("Input.dispatchTouchEvent", {
            "type": "touchStart" if i == 0 else "touchMove",
            "touchPoints": [{"x": x, "y": y, "id": 1}]
        })
    session.send("Input.dispatchTouchEvent", {
        "type": "touchCancel" if cancel else "touchEnd", "touchPoints": []
    })


def run(page, url, mobile, group, errors):
    page.goto(url)
    page.click("#list")
    if group:
        page.select_option("#category", group)
    session = page.context.new_cdp_session(page) if mobile else None
    studies = page.evaluate("""group => {
      window.events = [];
      document.addEventListener("aria-motion-change", e => events.push(e.detail));
      return AriaMotion.catalog.filter(s => !group || s.group === group)
        .map(s => ({ id:s.id, group:s.group, max:s.max }));
    }""", group)
    assert studies
    if not group:
        assert list(CASES) == [s["id"] for s in studies]
    page.locator(".caption").first.click()
    mode = "touch" if mobile else "mouse"
    for index, spec in enumerate(studies):
        name = spec["id"]
        points = CASES[name]
        if index:
            page.click("#next")
        control = page.locator("#stage .surface")
        expect(control).to_have_attribute("data-study", name)
        page.wait_for_function("id => AriaMotion.samples()[id]?.rendered > 0", arg=name)
        no_overflow(page)
        old = control.get_attribute("data-value")
        if len(points) == 4 and (mobile or index % 5 == 0):
            gesture(page, session, control, points, cancel=True)
            expect(control).to_have_attribute("data-value", old)
            assert page.evaluate("events.length") == index, (name, "cancel emitted an event")
            assert not control.get_attribute("data-dragging"), name
            wait_idle(page)
        gesture(page, session, control, points)
        events = page.evaluate("events.slice(-2)")
        assert page.evaluate("events.length") == index + 1, (mode, name, events, old)
        assert not control.get_attribute("data-dragging"), name
        latest = events[-1]
        expected = TARGET.get(name, spec.get("max") if len(points) == 4 else 1)
        result = latest["label"] if isinstance(expected, str) else latest["value"]
        assert expected == result, (mode, name, expected, latest)
        assert latest["id"] == name and latest["label"] != old
        expect(page.locator("#result")).to_have_text(latest["label"])
        assert not errors, errors
        if index % 10 == 9 or index == len(studies)-1:
            print("PASS", mode, index+1, name, latest["label"], flush=True)
    wait_idle(page)
    page.keyboard.press("Escape")
    expect(page.locator("#inspector")).to_be_hidden()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--entry", default=str(LAB / "index.html"))
    parser.add_argument("--group")
    parser.add_argument("--executable")
    parser.add_argument("--mode", choices=["mouse", "touch", "both"], default="both")
    args = parser.parse_args()
    errors = []
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=args.executable)
        for mobile in (False, True):
            if (mobile and args.mode == "mouse") or (not mobile and args.mode == "touch"):
                continue
            page = browser.new_page(
                viewport={"width": 390, "height": 844} if mobile else DESKTOP,
                has_touch=mobile, is_mobile=mobile, device_scale_factor=2 if mobile else 1,
                reduced_motion="reduce" if mobile else "no-preference")
            page.set_default_timeout(7500)
            page.on("pageerror", lambda exc: errors.append(str(exc)))
            page.on("requestfailed", lambda req: errors.append((req.url, req.failure)))
            run(page, entry(args.entry), mobile, args.group, errors)
            page.close()
        browser.close()
    assert not errors, errors


if __name__ == "__main__":
    main()
