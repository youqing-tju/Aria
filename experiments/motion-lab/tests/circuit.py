"""Interrupt commands on every tile page and compare reduced-motion pixels."""

import argparse
from playwright.sync_api import sync_playwright
from browser import DESKTOP, LAB, entry, wait_idle, summaries

# One physical click plus four bursts of six DOM clicks. Each burst interrupts
# a motion in progress. The lifecycle event is synthetic and sent mid-flight.
BURSTS = """async () => {
  const frame = () => new Promise(resolve => requestAnimationFrame(resolve));
  const button = document.querySelector("#play-all");
  for (let burst = 0; burst < 4; burst++) {
    await frame();
    await frame();
    for (let i = 0; i < 6; i++) button.click();
    await frame();
    if (burst === 1) {
      dispatchEvent(new PageTransitionEvent("pagehide"));
      const frozen = AriaMotion.samples();
      if (Object.values(frozen).some(s => s.present || s.pending))
        throw Error("Hidden study still active");
      await frame();
      await frame();
      if (JSON.stringify(frozen) !== JSON.stringify(AriaMotion.samples()))
        throw Error("Hidden study advanced");
      dispatchEvent(new PageTransitionEvent("pageshow"));
    }
  }
}"""

# Keep only checksums and labels outside the page. Compare the actual RGBA buffers.
CHECKSUMS = """async () => {
  const records = {};
  for (const surface of document.querySelectorAll("#gallery .surface")) {
    const c = surface.querySelector("canvas");
    const pixels = c.getContext("2d").getImageData(0,0,c.width,c.height).data;
    const hash = await crypto.subtle.digest("SHA-256", pixels);
    records[surface.dataset.study] = {
      value: surface.dataset.value, width: c.width, height: c.height,
      digest: Array.from(new Uint8Array(hash))
    };
  }
  return records;
}"""


def run(page, url, reduced, expected=None):
    page.emulate_media(reduced_motion="reduce" if reduced else "no-preference")
    page.goto(url)
    page.wait_for_function("v => AriaMotion.policy.reduced === v", arg=reduced)
    names = page.evaluate("AriaMotion.catalog.map(s => s.id)")
    assert len(names) == len(set(names)) == 100
    pages = page.locator("#page option").count()
    recorded = {}
    for i in range(pages):
        if i:
            page.click("#next-page")
        page.wait_for_function("Object.values(AriaMotion.samples()).every(s => s.present && s.rendered)")
        assert list(summaries(page)) == names[6*i:6*i+6]
        page.click("#play-all")
        page.evaluate(BURSTS)
        wait_idle(page)
        settled = summaries(page)
        assert all((s["intervals"] == 0) == reduced for s in settled.values()), settled
        page.wait_for_timeout(130)
        assert settled == summaries(page), "Paint after rest"
        result = page.evaluate(CHECKSUMS)
        assert result and len(result) <= 6
        if expected:
            for name, state in result.items():
                assert state == expected[name], (name, state, expected[name])
        recorded.update(result)
        print("PASS", "reduced" if reduced else "normal", i+1, list(result), flush=True)
    assert list(recorded) == names
    return recorded


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--entry", default=str(LAB / "index.html"))
    parser.add_argument("--executable")
    args = parser.parse_args()
    errors = []
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=args.executable)
        page = browser.new_page(viewport=DESKTOP)
        page.set_default_timeout(8000)
        page.on("pageerror", lambda exc: errors.append(str(exc)))
        page.on("requestfailed", lambda req: errors.append((req.url, req.failure)))
        url = entry(args.entry)
        expected = run(page, url, False)
        run(page, url, True, expected)
        browser.close()
    assert not errors, errors
    print("PASS 25 rapid commands per study under each policy, 100 equal RGBA endpoints, suspend and idle")


if __name__ == "__main__":
    main()
