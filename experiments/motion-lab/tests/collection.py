"""Check the browsable collection through the same HTML entry and controls as a user."""

import argparse
from pathlib import Path
from playwright.sync_api import expect, sync_playwright
from browser import DESKTOP, LAB, entry, surface, project, wait_idle, no_overflow, check_axe


def catalogue(page):
    return page.evaluate("""() => AriaMotion.catalog.map((s, i) => ({
        id:s.id, name:s.name, group:s.group, index:i, role:s.role, original:!!s.original,
        knobs:Object.keys(s.parameters), skins:Object.keys(AriaMotion.skins[s.id])
    }))""")


def browse(page, specs, args):
    size = len(specs)
    assert len({s["id"] for s in specs}) == len({s["name"] for s in specs}) == size
    expect(page.locator("#count")).to_have_text(str(size))
    page.locator("#list").click()
    expect(page.locator("#gallery .caption")).to_have_count(size)
    assert page.evaluate("Object.keys(AriaMotion.samples()).length === 0")
    check_axe(page, args.axe, "list")
    for group in sorted({s["group"] for s in specs}):
        page.select_option("#category", group)
        ids = page.locator(".caption").evaluate_all("els => els.map(el => el.dataset.id)")
        assert ids == [s["id"] for s in specs if s["group"] == group], group
    page.fill("#search", "nonsense-missing-study")
    expect(page.locator("#empty")).to_be_visible()
    page.click("#clear-filters")
    page.fill("#search", "#" + str(size))
    expect(page.locator(".caption")).to_have_count(1)
    expect(page.locator(".caption")).to_have_attribute("data-id", specs[-1]["id"])
    page.fill("#search", "original")
    expect(page.locator(".caption")).to_have_count(6)
    page.fill("#search", "eclipse")
    expect(page.locator(".caption").first).to_have_attribute("data-id", "eclipse")
    page.fill("#search", "")
    page.locator("article .pin").last.click()
    page.locator("article .pin").first.click()
    page.click("#saved")
    expect(page.locator(".caption")).to_have_count(2)
    page.locator(".caption").first.click()
    page.click("#next")
    expect(page.locator("#stage .surface")).to_have_attribute("data-study", specs[-1]["id"])
    page.click("#next")
    expect(page.locator("#stage .surface")).to_have_attribute("data-study", "eclipse")
    page.click("#bookmark")
    page.keyboard.press("Escape")
    expect(page.locator(".caption")).to_have_count(1)
    page.click("#saved")
    page.click("#tiles")
    for i in range(0, size, 6):
        if i:
            page.click("#next-page")
        ids = page.evaluate("Object.keys(AriaMotion.samples())")
        assert ids == [s["id"] for s in specs[i:i+6]], ids
    page.select_option("#page", "0")
    expect(page.locator("#gallery canvas")).to_have_count(6)
    page.locator(".caption").last.click()
    page.click("#next")
    expect(page.locator("#stage .surface")).to_have_attribute("data-study", specs[6]["id"])
    assert len(page.evaluate("AriaMotion.samples()")) <= 6
    page.keyboard.press("Escape")
    page.click("#list")
    print("PASS categories, search, stars, empty state, step across pages, lazy mount", flush=True)


def study(page, item):
    name = item["id"]
    page.locator('.caption[data-id="' + name + '"]').click()
    control = surface(page, name)
    expect(control).to_be_visible()
    page.wait_for_function("id => AriaMotion.samples()[id]?.rendered > 0", arg=name)
    assert list(page.evaluate("AriaMotion.samples()")) == [name]
    expect(page.locator("#study-name")).to_have_text(item["name"])
    expect(page.locator("#study-group")).to_have_text(item["group"])
    assert page.url.endswith("#" + name)
    no_overflow(page)
    expect(page.locator("#parameters input")).to_have_count(len(item["knobs"]))
    expect(page.locator("#skin option")).to_have_count(len(item["skins"]))
    assert len(item["skins"]) >= 2
    page.click("#reset-study")
    wait_idle(page)
    old = control.get_attribute("data-value")
    page.evaluate("""() => {
      window.capture = () => document.querySelector('#stage .surface canvas').toDataURL();
      window.initialImage = capture();
      window.commits = [];
      document.querySelector('#stage .surface').addEventListener('aria-motion-change',
        e => window.commits.push(e.detail));
    }""")
    page.click("#play-study")
    wait_idle(page)
    after = control.get_attribute("data-value")
    assert after and after != old, (name, old, after)
    assert page.evaluate("window.endpoint = capture(); endpoint !== initialImage"), name
    assert page.evaluate("commits.length === 1 && commits[0].label === document.querySelector('#result').textContent")
    assert page.evaluate("Object.values(AriaMotion.samples())[0].intervals > 1"), name
    page.click('[aria-controls="timeline-trace"]')
    expect(page.locator("#scrub")).to_be_enabled()
    assert page.evaluate("""() => {
      const input = document.querySelector('#scrub');
      input.value = Math.floor(input.max / 2);
      input.dispatchEvent(new Event('input'));
      return !document.querySelector('#still').hidden && commits.length === 1 &&
        !document.querySelector('#trace-curve').getAttribute('d').includes('NaN');
    }"""), name
    page.click("#live")
    page.click('[aria-controls="controls"]')
    # Compare actual pixels from the same renderer after instantaneous settlement.
    page.evaluate("AriaMotion.policy.setReduced(true)")
    page.click("#reset-study")
    page.click("#play-study")
    wait_idle(page)
    assert page.evaluate("endpoint === capture()"), (name, "policy endpoint mismatch")
    expect(control).to_have_attribute("data-value", after)
    page.click("#reset-study")
    wait_idle(page)
    control.focus()
    control.press("PageUp" if name == "timeline" else "Enter")
    wait_idle(page)
    expect(control).to_have_attribute("data-value", after)
    # Escape while captured must not close the dialog or publish a command.
    count = page.evaluate("commits.length")
    page.mouse.move(*project(control, 178, 125))
    page.mouse.down()
    page.mouse.move(*project(control, 327, 224), steps=3)
    page.keyboard.press("Escape")
    page.mouse.up()
    expect(page.locator("#inspector")).to_be_visible()
    expect(control).to_have_attribute("data-value", after)
    assert page.evaluate("commits.length") == count
    page.select_option("#skin", item["skins"][1])
    page.locator("#parameters input").last.press("End")
    wait_idle(page)
    assert page.evaluate("capture() !== endpoint"), (name, "palette")
    if not item["original"]:
        expect(control).to_have_attribute("data-value", after)
        assert page.evaluate("commits.length") == count
    page.evaluate("AriaMotion.policy.setReduced(false)")
    page.click('[aria-controls="design"]')
    for selector in ["#principle", "#action", "#use"]:
        assert len(page.inner_text(selector)) >= 23, (name, selector)
    assert page.locator("#sources a").first.get_attribute("href").endswith(".js")
    page.keyboard.press("Escape")
    page.wait_for_function("Object.keys(AriaMotion.samples()).length === 0")
    print("PASS", item["index"] + 1, name, old, "->", after, flush=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--entry", default=str(LAB / "index.html"))
    parser.add_argument("--executable")
    parser.add_argument("--engine", choices=("chromium", "firefox", "webkit"), default="chromium")
    parser.add_argument("--group", help="Limit detailed interaction checks to one category")
    parser.add_argument("--fast", action="store_true", help="Double the simulation rate for development checks")
    parser.add_argument("--axe", type=Path)
    args = parser.parse_args()
    errors = []
    with sync_playwright() as pw:
        browser = getattr(pw, args.engine).launch(executable_path=args.executable)
        print("Engine", args.engine, browser.version, flush=True)
        page = browser.new_page(viewport=DESKTOP)
        page.set_default_timeout(6000)
        page.on("pageerror", lambda exc: errors.append(str(exc)))
        page.on("requestfailed", lambda req: errors.append((req.url, req.failure)))
        page.goto(entry(args.entry))
        specs = catalogue(page)
        browse(page, specs, args)
        chosen = [s for s in specs if not args.group or s["group"] == args.group]
        assert chosen
        if args.group:
            page.select_option("#category", args.group)
        if args.fast:
            page.evaluate("AriaMotion.policy.setRate(2)")
        for spec in chosen:
            study(page, spec)
            assert not errors, errors
        # Check the last deep link on a fresh document and confirm the view is idle.
        page.goto(entry(args.entry) + "#" + chosen[-1]["id"])
        page.reload()
        expect(page.locator("#stage .surface")).to_have_attribute("data-study", chosen[-1]["id"])
        page.wait_for_function("Object.values(AriaMotion.samples()).some(s => s.present && s.rendered)")
        wait_idle(page)
        settled = page.evaluate("AriaMotion.samples()")
        page.wait_for_timeout(350)
        assert settled == page.evaluate("AriaMotion.samples()")
        browser.close()
    assert not errors, errors
    print("PASS", len(chosen), "study interactions, equivalent pixels, keyboard, cancel, trace, idle")


if __name__ == "__main__":
    main()
