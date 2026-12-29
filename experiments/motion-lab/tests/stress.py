"""Check fast retargeting, pixel-equivalent endpoints and repeated disposal in Chromium."""

import argparse
import json
from playwright.sync_api import sync_playwright
from browser import DESKTOP, LAB, entry, wait_idle


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--entry", default=str(LAB / "index.html"))
    parser.add_argument("--executable", help="Optional explicit Chromium executable")
    args = parser.parse_args()
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=args.executable)
        page = browser.new_page(viewport=DESKTOP)
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.goto(entry(args.entry))
        page.wait_for_function("Object.values(AriaMotion.samples()).every(s => s.rendered)")
        session = page.context.new_cdp_session(page)

        def counters():
            session.send("HeapProfiler.collectGarbage")
            return session.send("Memory.getDOMCounters")

        # Compare normal and reduced hosts one policy at a time.
        # Capture the same sequence twice with no timers, data sources or external assets.
        page.evaluate("""() => {
          window.captureEndpoints = () => [...document.querySelectorAll("#gallery .surface")].map(
            host => ({ value: host.dataset.value, pixels: host.querySelector("canvas").toDataURL() }));
        }""")
        for _ in range(25):
            page.locator("#play-all").click()
        wait_idle(page)
        page.evaluate("window.afterMotion = captureEndpoints()")
        page.locator("#reduced").check()
        # Reloading creates fresh controls. Preserve only the test-owned endpoint pixels
        # in Python so the next pass starts from the same values.
        expected = page.evaluate("afterMotion")
        page.reload()
        page.wait_for_function("Object.values(AriaMotion.samples()).every(s => s.rendered)")
        page.locator("#reduced").check()
        for _ in range(25):
            page.locator("#play-all").click()
        wait_idle(page)
        actual = page.evaluate("""() => [...document.querySelectorAll("#gallery .surface")].map(
          host => ({ value: host.dataset.value, pixels: host.querySelector("canvas").toDataURL() }))""")
        assert [x["value"] for x in actual] == [x["value"] for x in expected]
        identical = [x["pixels"] == y["pixels"] for x, y in zip(expected, actual, strict=True)]
        print("Equivalent endpoints after 25 rapid commands", identical)
        assert all(identical)
        page.locator("#reduced").uncheck()

        counts = []
        for batch in range(6):
            page.evaluate("""async () => {
              for (let i = 0; i < 12; i++) {
                const specs = AriaMotion.catalog;
                const start = window.nextStudy || 0;
                window.nextStudy = (start + 6) % specs.length;
                const batch = Array.from({ length: 6 }, (_, j) => specs[(start + j) % specs.length]);
                const controls = batch.map(({ id, role }) => {
                  const element = document.createElement(role === "slider" ? "div" : "button");
                  element.style.cssText = "position:fixed;top:0;left:0;width:160px;height:100px;padding:0";
                  document.body.append(element);
                  const control = AriaMotion.mount(element, { id });
                  control.activate();
                  return { control, element };
                });
                await new Promise(resolve => requestAnimationFrame(() =>
                  requestAnimationFrame(() => requestAnimationFrame(resolve))));
                for (const { control, element } of controls) {
                  control.destroy();
                  element.remove();
                }
              }
            }""")
            page.wait_for_timeout(100)
            counts.append(counters())
        print("DOM counters after each 72 disposals", json.dumps(counts))
        assert page.evaluate("window.nextStudy") == 432 % page.evaluate("AriaMotion.catalog.length")
        assert counts[-1]["jsEventListeners"] <= counts[0]["jsEventListeners"] + 2
        assert counts[-1]["nodes"] <= counts[0]["nodes"] + 8
        assert not errors, errors
        browser.close()


if __name__ == "__main__":
    main()
