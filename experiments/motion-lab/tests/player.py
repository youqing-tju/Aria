"""Round-trip all exported presets through the standalone, on-demand host."""

import argparse
import json
from playwright.sync_api import expect, sync_playwright
from browser import DESKTOP, LAB, entry, no_overflow

# The separate browser test checks the native clipboard. Capture only writes by
# the gallery in this test so one hundred exports do not replace a user's clipboard.
EXPORT = """async () => {
  const copied = [];
  Object.defineProperty(navigator, "clipboard", { value: {
    async writeText(text) { copied.push(JSON.parse(text)); }
  }});
  document.querySelector("#list").click();
  document.querySelector(".caption").click();
  for (const spec of AriaMotion.catalog) {
    const skin = document.querySelector("#skin");
    skin.selectedIndex = 1;
    skin.dispatchEvent(new Event("change"));
    const input = document.querySelector("#parameters input:last-of-type");
    input.value = input.max;
    input.dispatchEvent(new Event("input"));
    document.querySelector("#copy").click();
    await Promise.resolve();
    if (copied.at(-1).id !== spec.id || copied.at(-1).skin !== skin.value)
      throw Error("Preset order changed");
    document.querySelector("#next").click();
  }
  return copied;
}"""


def run(page, presets):
    page.goto(entry(str(LAB / "examples/player.html")))
    page.wait_for_function("typeof current !== 'undefined' && current?.sample().rendered > 0")
    expect(page.locator("#name")).to_have_text("Ribbon reorder")
    assert page.evaluate("Object.keys(AriaMotion.views).length === 9")
    assert page.evaluate("document.querySelectorAll('script[src*=studies]').length === 1")
    assert page.evaluate("!document.querySelector('script[src*=gallery]')")
    for i, expected in enumerate(presets):
        name = expected["id"]
        page.fill("#preset", json.dumps(expected))
        page.click("#load")
        page.wait_for_function("!document.querySelector('#load').disabled")
        assert not page.inner_text("#error"), (name, page.inner_text("#error"))
        assert json.loads(page.input_value("#preset")) == expected
        page.wait_for_function("current.sample().rendered > 0")
        expect(page.locator("#slot > *")).to_have_attribute("data-study", name)
        expect(page.locator("canvas")).to_have_count(1)
        before = page.inner_text("#result")
        page.click("#play")
        page.wait_for_function("!current.sample().pending")
        assert page.inner_text("#result") != before, (name, before)
        if i % 20 == 19:
            print("PASS", i+1, "preset exports, mounts and activations", flush=True)
    assert page.evaluate("document.querySelectorAll('script[src*=studies]').length === 10")
    assert page.evaluate("document.querySelectorAll('script[src*=views]').length === 6")
    scripts = page.locator("script[src]").count()
    invalid = ["{", "[]", '{"id": "missing"}', '{"id": "whale", "skin": "missing"}',
               '{"id": "ribbon", "parameters": {"period": "wrong type"}}',
               '{"id": "unknown.js"}', '{"id": "ribbon", "source": "unknown.js"}']
    for value in invalid:
        page.fill("#preset", value)
        page.click("#load")
        expect(page.locator("#error")).not_to_be_empty()
        expect(page.locator("#name")).to_have_text("Starlight ferry")
        assert page.locator("script[src]").count() == scripts
    page.click("#example")
    expect(page.locator("#name")).to_have_text("Ribbon reorder")
    for w in (320, 375, 730, 731, 960):
        page.set_viewport_size({"width": w, "height": 890})
        no_overflow(page)
    print("PASS lazy scripts, rejected inputs, previous mount, defaults and narrow displays")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--entry", default=str(LAB / "index.html"))
    parser.add_argument("--executable")
    args = parser.parse_args()
    errors = []
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=args.executable)
        page = browser.new_page(viewport=DESKTOP, reduced_motion="reduce")
        page.set_default_timeout(8000)
        page.on("pageerror", lambda exc: errors.append(exc.stack))
        page.on("requestfailed", lambda req: errors.append((req.url, req.failure)))
        page.goto(entry(args.entry))
        presets = page.evaluate(EXPORT)
        assert len(presets) == 100
        run(page, presets)
        browser.close()
    assert not errors, errors


if __name__ == "__main__":
    main()
