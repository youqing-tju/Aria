"""Collect per-study browser evidence at 1x. Run one Chromium session without other benchmarks."""

import argparse
import hashlib
import json
import platform
import statistics
import sys
from pathlib import Path

from playwright.sync_api import sync_playwright
from browser import DESKTOP, LAB, entry, wait_idle
from direct import CASES, gesture

INSTRUMENT = """() => {
  window.clockSample = { start:null, first:null, last:null, changes:0 };
  const timer = clockSample;
  const mark = () => {
    timer.changes = 0;
    timer.start = performance.now();
    timer.first = timer.last = null;
  };
  document.querySelector('#play-study').addEventListener('click', mark, true);
  document.querySelector('#stage').addEventListener('pointerup', mark, true);
  document.querySelector('#stage').addEventListener('aria-motion-change', () => timer.changes++);
  for (const spec of AriaMotion.catalog) {
    const draw = AriaMotion.views[spec.id];
    AriaMotion.views[spec.id] = (...args) => {
      draw(...args);
      if (timer.start !== null) {
        timer.last = performance.now();
        timer.first ??= timer.last;
      }
    };
  }
  window.pixels = () => document.querySelector('#stage .surface canvas').toDataURL();
}"""

READ = """() => {
  const {start, first, last, changes} = clockSample;
  const records = Object.values(AriaMotion.samples());
  if (!start || first === null || !last || changes !== 1 || records.length !== 1)
    throw Error(JSON.stringify(clockSample));
  const s = records[0];
  if (!s.present || s.pending || s.intervals < 2 || s.draws >= 240)
    throw Error(JSON.stringify(s));
  return [first-start, s.drawP95, s.intervalP95, last-start, s.draws];
}"""


def digest():
    files = ["motion.js", "domain.js", "catalog.js", "models.js", "studio.js", "skins.js", "paint.js", "runtime.js"]
    paths = [LAB / "src" / name for name in files]
    for group in ["studies", "views"]:
        paths.extend((LAB / "src" / group).glob("*.js"))
    data = hashlib.sha256()
    for path in sorted(paths):
        data.update(path.name.encode())
        data.update(path.read_bytes())
    return data.hexdigest()


def collect(page, name, repeats):
    host = page.locator("#stage .surface")
    page.wait_for_function("id => AriaMotion.samples()[id]?.rendered > 0", arg=name)
    assert host.get_attribute("data-study") == name
    assert page.evaluate("AriaMotion.policy.rate === 1 && !AriaMotion.policy.reduced")
    trials = []
    for _ in range(repeats):
        page.click("#reset-study")
        wait_idle(page)
        page.click("#play-study")
        wait_idle(page)
        values = page.evaluate(READ)
        trials.append([round(v, 2) for v in values])
    stable = page.evaluate("AriaMotion.samples()")
    page.wait_for_timeout(220)
    assert stable == page.evaluate("AriaMotion.samples()"), ("idle", name)
    page.evaluate("window.expected = pixels()")
    expected_label = host.get_attribute("data-value")
    page.evaluate("AriaMotion.policy.setReduced(true)")
    page.click("#reset-study")
    wait_idle(page)
    page.click("#play-study")
    wait_idle(page)
    assert host.get_attribute("data-value") == expected_label
    assert page.evaluate("expected === pixels() && clockSample.changes === 1")
    page.click("#reset-study")
    wait_idle(page)
    page.evaluate("AriaMotion.policy.setReduced(false)")
    wait_idle(page)
    gesture(page, None, host, CASES[name])
    page.wait_for_function("clockSample.first !== null")
    response = page.evaluate("clockSample.first - clockSample.start")
    assert page.evaluate("clockSample.changes === 1"), name
    # Exercise suspension while the direct interaction is still fresh.
    page.evaluate("dispatchEvent(new PageTransitionEvent('pagehide'))")
    frozen = page.evaluate("AriaMotion.samples()")
    assert not frozen[name]["pending"] and not frozen[name]["present"]
    page.wait_for_timeout(95)
    assert frozen == page.evaluate("AriaMotion.samples()")
    page.evaluate("dispatchEvent(new PageTransitionEvent('pageshow'))")
    page.wait_for_function("id => AriaMotion.samples()[id].present", arg=name)
    return {"trials": trials, "release_ms": round(response, 2), "idle_draws": 0,
            "hidden_draws": 0, "reduced_pixels": True}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--entry", default=str(LAB / "index.html"))
    parser.add_argument("--executable")
    parser.add_argument("--output", type=Path, required=True)
    parser.add_argument("--repeats", type=int, default=3)
    parser.add_argument("--only", help="Comma-separated study numbers for calibration")
    args = parser.parse_args()
    if args.output.exists() or args.repeats < 1:
        parser.error("Choose a fresh file and a positive repeat count")
    errors = []
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=args.executable)
        page = browser.new_page(viewport=DESKTOP, device_scale_factor=1, reduced_motion="no-preference")
        page.set_default_timeout(9000)
        page.on("pageerror", lambda exc: errors.append(exc.stack))
        page.on("requestfailed", lambda req: errors.append(req.url))
        page.goto(entry(args.entry))
        page.click("#list")
        if args.only:
            page.fill("#search", args.only)
        ids = page.locator(".caption").evaluate_all("els => els.map(el => el.dataset.id)")
        assert ids and (args.only or ids == list(CASES))
        page.evaluate(INSTRUMENT)
        page.locator(".caption").first.click()
        data = {
            "environment": {"browser": "Chromium " + browser.version, "system": platform.system(),
                            "arch": platform.machine(), "viewport": DESKTOP, "dpr": 1,
                            "rate": 1, "headless": True, "controllers": 1},
            "engine_sha256": digest(),
            "trial_columns": ["click_to_draw_ms", "draw_p95_ms", "gap_p95_ms", "settled_ms", "draws"],
            "idle_window_ms": 220, "synthetic_pagehide_ms": 95, "studies": {}
        }
        for i, name in enumerate(ids):
            if i:
                page.click("#next")
            row = collect(page, name, args.repeats)
            assert not errors, errors
            data["studies"][name] = row
            print(i+1, name, [statistics.median(v) for v in zip(*row["trials"])], file=sys.stderr, flush=True)
            args.output.write_text(json.dumps(data, indent=2) + "\n", encoding="utf-8")
        browser.close()
    print("PASS", len(ids), "isolated controls and", len(ids)*args.repeats, "timed commands")


if __name__ == "__main__":
    main()
