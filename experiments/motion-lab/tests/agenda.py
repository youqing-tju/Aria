"""Verify that a full-day sample host only persists explicit, valid proposals."""

import argparse
from playwright.sync_api import expect, sync_playwright
from browser import LAB, entry, no_overflow
from direct import gesture


def run(page, reduced):
    page.goto(entry(str(LAB / "examples/agenda.html")))
    page.emulate_media(reduced_motion="reduce" if reduced else "no-preference")
    page.wait_for_function("preview.sample().rendered > 0")
    no_overflow(page)
    old = page.evaluate("day")
    assert old["items"][2]["start"] == 617
    ruler = page.locator("#ruler")
    apply = page.locator("#apply")
    expect(ruler).to_have_attribute("aria-valuetext", "10:15")
    expect(apply).to_be_disabled()
    # The host preserves the exact minute even when the adapter visibly rounds.
    page.evaluate("""() => {
      window.changes = [];
      document.addEventListener("aria-motion-change", e => changes.push(e.detail.value));
    }""")
    page.select_option("#step", "10")
    assert page.evaluate("changes") == [620]
    expect(ruler).to_have_attribute("aria-valuetext", "10:20")
    expect(apply).to_be_disabled()
    ruler.press("ArrowRight")
    expect(apply).to_be_enabled()
    page.select_option("#skin", "Plum")
    expect(apply).to_be_disabled()
    ruler.press("End")
    expect(apply).to_be_enabled()
    page.click("#cancel")
    expect(apply).to_be_disabled()
    gesture(page, None, ruler, (301, 60, 187, 60), cancel=True)
    expect(apply).to_be_disabled()
    assert page.evaluate("day") == old

    ruler.press("Home")
    ruler.press("PageUp")
    expect(page.locator("#proposal")).to_contain_text("overlaps")
    expect(apply).to_be_disabled()
    assert page.evaluate("day") == old
    ruler.press("PageUp")
    expect(page.locator("#proposal")).to_have_text("Proposed start 10:00")
    expect(apply).to_be_enabled()
    assert page.evaluate("day") == old
    apply.click()
    old["items"][2]["start"] = 600
    assert page.evaluate("day") == old
    expect(page.locator("#agenda [data-id=write] strong")).to_have_text("10:00")
    expect(apply).to_be_disabled()
    page.select_option("#step", "15")
    ruler.press("End")
    page.click("#cancel")
    page.wait_for_function("!preview.sample().pending")
    assert page.evaluate("day") == old
    print("PASS exact minutes, range, tune event, cancel, validation and explicit Apply. Reduced", reduced)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--executable")
    args = parser.parse_args()
    errors = []
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=args.executable)
        for width in (1060, 375):
            page = browser.new_page(viewport={"width": width, "height": 940})
            page.set_default_timeout(6000)
            page.on("pageerror", lambda exc: errors.append(str(exc)))
            page.on("requestfailed", lambda req: errors.append((req.url, req.failure)))
            run(page, width == 375)
            page.close()
        browser.close()
    assert not errors, errors


if __name__ == "__main__":
    main()
