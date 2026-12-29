"""Repeat direct pointer gestures on the offline inspector, including outliers."""
import argparse
import json
from pathlib import Path
from statistics import median
from playwright.sync_api import sync_playwright
from assess import digest, INSTRUMENT
from browser import DESKTOP, LAB, entry, wait_idle
from direct import CASES, gesture


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--entry", default=str(LAB / "index.html"))
    parser.add_argument("--executable")
    parser.add_argument("--output", type=Path, required=True)
    parser.add_argument("--repeats", type=int, default=5)
    args = parser.parse_args()
    if args.output.exists() or args.repeats < 1:
        parser.error("Choose a fresh file and positive repeat count")
    errors = []
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=args.executable)
        page = browser.new_page(viewport=DESKTOP, device_scale_factor=1, reduced_motion="no-preference")
        page.set_default_timeout(9000)
        page.on("pageerror", lambda exc: errors.append(exc.stack))
        page.on("requestfailed", lambda req: errors.append(req.url))
        page.goto(entry(args.entry))
        page.click("#list")
        assert list(CASES) == page.locator(".caption").evaluate_all("els => els.map(s => s.dataset.id)")
        page.evaluate(INSTRUMENT)
        page.locator(".caption").first.click()
        host = page.locator("#stage .surface")
        rows = {}
        data = {"engine_sha256": digest(), "chromium": browser.version, "viewport": DESKTOP,
                "dpr": 1, "rate": 1, "pointerup_to_draw_ms": rows}
        for i, (name, points) in enumerate(CASES.items()):
            if i:
                page.click("#next")
            page.wait_for_function("id => AriaMotion.samples()[id]?.rendered > 0", arg=name)
            assert host.get_attribute("data-study") == name
            assert page.evaluate("AriaMotion.policy.rate === 1 && !AriaMotion.policy.reduced")
            readings = []
            for _ in range(args.repeats):
                page.click("#reset-study")
                wait_idle(page)
                page.evaluate("clockSample.first = clockSample.start = null")
                before = host.get_attribute("data-value")
                gesture(page, None, host, points)
                page.wait_for_function("clockSample.start !== null && clockSample.first !== null")
                duration = page.evaluate("clockSample.first - clockSample.start")
                assert host.get_attribute("data-value") != before
                assert page.evaluate("clockSample.changes === 1") and duration >= 0, name
                readings.append(round(duration, 2))
                wait_idle(page)
                assert not errors, errors
            rows[name] = readings
            print(i+1, name, median(readings), max(readings), flush=True)
            args.output.write_text(json.dumps(data, indent=2) + "\n", encoding="utf-8")
        browser.close()
    print("PASS", len(rows), "controls and", len(rows)*args.repeats, "direct gestures")


if __name__ == "__main__":
    main()
