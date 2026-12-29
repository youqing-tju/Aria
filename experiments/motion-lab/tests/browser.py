"""Exercise the user entry point in Chromium. No web server or build is required."""

import argparse
import json
from pathlib import Path

from playwright.sync_api import expect, sync_playwright

LAB = Path(__file__).resolve().parents[1]
IDS = ["eclipse", "keycap", "orbit", "timeline", "bloom", "pocket"]
FIRST = ["Day", "Ready", "Write", "10:15", "Complete", "Tucked"]
SECOND = ["Night", "Focusing", "Read", "11:15", "Reopened", "Open"]
DESKTOP = {"width": 1440, "height": 1040}


def entry(path):
    return path if path.startswith(("http://", "https://", "file:")) else Path(path).resolve().as_uri()


def surface(page, study):
    return page.locator(f'.surface[data-study="{study}"]')


def summaries(page):
    return page.evaluate("AriaMotion.samples()")


def wait_idle(page):
    page.wait_for_function(
        "Object.values(AriaMotion.samples()).every(x => !x.pending)", timeout=8000
    )


def expect_states(page, states):
    for study, value in zip(IDS, states, strict=True):
        expect(surface(page, study)).to_have_attribute("data-value", value)


def project(control, x, y):
    rect = control.bounding_box()
    return (rect["x"] + x * rect["width"] / 480, rect["y"] + y * rect["height"] / 300)


def drag(page, study, start, end, cancel=False):
    control = surface(page, study)
    control.scroll_into_view_if_needed()
    page.mouse.move(*project(control, *start))
    page.mouse.down()
    page.mouse.move(*project(control, *end), steps=7)
    if cancel:
        page.keyboard.press("Escape")
    page.mouse.up()


def no_overflow(page):
    assert page.evaluate("""() => [document.documentElement, ...document.querySelectorAll(
        "dialog[open], dialog[open] .tuning, main, header")].every(e => e.scrollWidth <= e.clientWidth + 1)""")


def check_axe(page, script, name):
    if not script:
        return
    if not page.evaluate("typeof axe !== 'undefined'"):
        page.add_script_tag(path=script)
    result = page.evaluate("""async () => {
      const {violations, incomplete} = await axe.run(document, {
        runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"] }
      });
      return { violations: violations.map(v => [v.id, v.nodes.map(n => n.target)]),
               incomplete: incomplete.map(v => v.id) };
    }""")
    print("Accessibility", name, result)
    assert not result["violations"], result


def gallery(page, args):
    page.goto(args.url)
    page.wait_for_function("Object.values(AriaMotion.samples()).every(x => x.rendered > 0)")
    expect(page.locator("#gallery canvas")).to_have_count(6)
    assert page.evaluate("""() => {
        const ids = [...document.querySelectorAll("[id]")].map(el => el.id);
        return ids.length === new Set(ids).size;
    }"""), "Duplicate IDs can disconnect buttons and their handlers"
    expect_states(page, FIRST)
    no_overflow(page)
    check_axe(page, args.axe, "gallery")
    if args.output:
        page.screenshot(path=args.output / "gallery.png", full_page=True)
    before = summaries(page)
    page.wait_for_timeout(400)
    assert before == summaries(page), "Idle gallery is drawing"
    page.locator("#play-all").click()
    expect_states(page, SECOND)
    wait_idle(page)
    assert all(v["intervals"] > 0 for v in summaries(page).values())
    if args.output:
        page.screenshot(path=args.output / "alternate.png", full_page=True)
    page.locator("#theme").click()
    expect(page.locator("html")).to_have_attribute("data-theme", "dark")
    check_axe(page, args.axe, "dark")
    page.locator("#notes-button").click()
    expect(page.locator("#notebook")).to_be_visible()
    assert not any(v["present"] for v in summaries(page).values())
    check_axe(page, args.axe, "field notes")
    page.keyboard.press("Escape")
    page.locator("#theme").click()
    print("PASS gallery, two themes, notes, all controls, idle")


def gestures(page, args):
    page.goto(args.url)
    drag(page, "eclipse", (174, 119), (308, 117), cancel=True)
    expect(surface(page, "eclipse")).to_have_attribute("aria-checked", "false")
    wait_idle(page)
    drag(page, "eclipse", (174, 119), (308, 117))
    expect(surface(page, "eclipse")).to_have_attribute("aria-checked", "true")
    surface(page, "eclipse").press("ArrowLeft")
    expect(surface(page, "eclipse")).to_have_attribute("aria-checked", "false")
    drag(page, "keycap", (240, 150), (521, 150))
    key = surface(page, "keycap")
    expect(key).to_have_attribute("aria-pressed", "false")
    key.focus()
    page.keyboard.down("Space")
    page.wait_for_timeout(130)
    expect(key).to_have_attribute("aria-pressed", "false")
    page.keyboard.up("Space")
    expect(key).to_have_attribute("aria-pressed", "true")
    page.mouse.click(*project(surface(page, "orbit"), 108, 126))
    expect(surface(page, "orbit")).to_have_attribute("data-value", "Break")
    wait_idle(page)
    drag(page, "orbit", (240, 180), (105, 180))
    expect(surface(page, "orbit")).to_have_attribute("data-value", "Write")
    ruler = surface(page, "timeline")
    ruler.press("Home")
    expect(ruler).to_have_attribute("aria-valuetext", "08:00")
    ruler.press("ArrowRight")
    expect(ruler).to_have_attribute("aria-valuetext", "08:05")
    ruler.press("End")
    expect(ruler).to_have_attribute("aria-valuetext", "12:00")
    wait_idle(page)
    drag(page, "timeline", (417, 60), (165, 68), cancel=True)
    expect(ruler).to_have_attribute("aria-valuetext", "12:00")
    # The cancel spring must return before measuring a new one-hour drag.
    wait_idle(page)
    drag(page, "timeline", (417, 60), (318, 66))
    expect(ruler).to_have_attribute("aria-valuetext", "11:00")
    for _ in range(3):
        surface(page, "bloom").click()
    expect(surface(page, "bloom")).to_have_attribute("aria-pressed", "false")
    drag(page, "pocket", (417, 147), (235, 165))
    expect(surface(page, "pocket")).to_have_attribute("aria-expanded", "true")
    surface(page, "pocket").press("ArrowRight")
    expect(surface(page, "pocket")).to_have_attribute("aria-expanded", "false")
    wait_idle(page)
    print("PASS keyboard, direct manipulation, cancellation, capture, release and reversal")


def inspector(page, args):
    page.goto(args.url)
    page.locator("#search").fill("original")
    page.locator(".caption").first.click()
    expect(page.locator("#inspector")).to_be_visible()
    for index, study in enumerate(IDS):
        expect(page.locator("#stage .surface")).to_have_attribute("data-study", study)
        assert page.url.endswith("#" + study)
        if index == 0:
            check_axe(page, args.axe, "inspector")
        page.locator("#parameters input").first.press("End")
        page.locator("#parameters input").last.press("Home")
        page.locator("#skin").select_option(index=1)
        page.locator("#speed").select_option("0.5")
        expect(page.locator('[data-rate="0.5"]')).to_have_attribute("aria-pressed", "true")
        page.locator("#speed").select_option("1")
        page.locator('[aria-controls="design"]').click()
        assert page.locator("#sources a").count() > 0
        if index == 0:
            check_axe(page, args.axe, "design notes")
        page.locator("#copy").click()
        page.wait_for_function("document.querySelector('#copy-status').textContent.length > 0")
        if page.locator("#fallback").is_visible():
            preset = json.loads(page.locator("#fallback").input_value())
        else:
            preset = json.loads(page.evaluate("navigator.clipboard.readText()"))
        assert preset["id"] == study and preset["skin"] == page.locator("#skin").input_value()
        assert len(preset["parameters"]) == 2
        page.locator('[aria-controls="timeline-trace"]').click()
        page.locator("#play-study").click()
        page.wait_for_selector("#scrub:enabled", timeout=5000)
        saved = surface(page, study).get_attribute("data-value")
        frames = int(page.locator("#scrub").get_attribute("max")) + 1
        assert 2 <= frames <= 240, frames
        page.locator("#scrub").press("Home")
        expect(page.locator("#still")).to_be_visible()
        page.locator("#scrub").press("ArrowRight")
        expect(surface(page, study)).to_have_attribute("data-value", saved)
        if index == 0:
            check_axe(page, args.axe, "trace")
        page.locator("#live").click()
        expect(page.locator("#still")).to_be_hidden()
        page.locator("#reset-study").click()
        expect(surface(page, study)).to_have_attribute("data-value", FIRST[index])
        no_overflow(page)
        page.locator("#next").click()
    expect(page.locator("#stage .surface")).to_have_attribute("data-study", "eclipse")
    page.locator("#previous").click()
    expect(page.locator("#stage .surface")).to_have_attribute("data-study", "pocket")
    page.keyboard.press("Escape")
    expect(page.locator("#gallery .surface")).to_have_count(6)
    expect(page.locator(".caption").first).to_be_focused()
    assert "#" not in page.url
    page.goto(args.url + "#timeline")
    expect(page.locator("#stage .surface")).to_have_attribute("role", "slider")
    page.locator(".close").first.click()
    expect(page.locator("#gallery .surface")).to_have_count(6)
    print("PASS controls, palettes, playback, copy, trace, navigation, focus return")


def lifecycle(page, args):
    page.goto(args.url)
    page.wait_for_function("AriaMotion.samples().pocket.present")
    page.locator("#reduced").check()
    expect(page.locator("#rates button").first).to_be_disabled()
    page.locator("#play-all").click()
    expect_states(page, SECOND)
    wait_idle(page)
    assert all(v["intervals"] == 0 for v in summaries(page).values())
    page.locator("#reduced").uncheck()
    page.evaluate("window.scrollTo(0, 0)")
    page.set_viewport_size({"width": 390, "height": 650})
    page.wait_for_function("!AriaMotion.samples().pocket.present")
    frozen = summaries(page)["pocket"]["rendered"]
    page.locator("#play-all").click()
    page.wait_for_timeout(150)
    assert summaries(page)["pocket"]["rendered"] == frozen
    surface(page, "pocket").scroll_into_view_if_needed()
    page.wait_for_function("AriaMotion.samples().pocket.present")
    wait_idle(page)
    assert summaries(page)["pocket"]["rendered"] > frozen
    expect(surface(page, "pocket")).to_have_attribute("data-value", "Tucked")
    page.set_viewport_size(DESKTOP)
    page.goto(args.url)
    page.locator('[data-rate="0.25"]').click()
    page.locator("#play-all").click()
    page.wait_for_function("AriaMotion.samples().eclipse.pending")
    page.emulate_media(reduced_motion="reduce")
    expect(page.locator("#reduced")).to_be_disabled()
    expect(page.locator("#reduced")).to_be_checked()
    wait_idle(page)
    expect_states(page, SECOND)
    page.emulate_media(reduced_motion="no-preference")
    expect(page.locator("#reduced")).not_to_be_checked()
    # Capture real navigation events in the outgoing document. Only the test
    # harness uses session storage. Headless tabs can all report "visible".
    page.evaluate("""() => {
      for (const name of ["pagehide", "visibilitychange"]) {
        window.addEventListener(name, () => {
          sessionStorage.setItem(name, JSON.stringify([document.hidden, AriaMotion.samples()]));
        });
      }
    }""")
    page.locator("#play-all").click()
    page.wait_for_function("AriaMotion.samples().eclipse.pending")
    page.reload()
    events = page.evaluate("""() => ["pagehide", "visibilitychange"].map(
      event => JSON.parse(sessionStorage.getItem(event)))""")
    assert events[1][0]
    for _, event in events:
        assert all(not row["present"] and not row["pending"] for row in event.values())
    print("PASS user and system motion policy, offscreen pause/resume, pagehide, visibilitychange")


def touch(browser, args, errors):
    context = browser.new_context(viewport={"width": 390, "height": 844}, has_touch=True,
                                  is_mobile=True, device_scale_factor=2)
    page = context.new_page()
    page.on("pageerror", lambda exc: errors.append(str(exc)))
    page.on("requestfailed", lambda req: errors.append((req.url, req.failure, req.resource_type)))
    page.goto(args.url)
    page.wait_for_function("AriaMotion.samples().eclipse.present")
    no_overflow(page)
    if args.output:
        page.screenshot(path=args.output / "mobile.png")
    for study, value in zip(IDS, SECOND, strict=True):
        control = surface(page, study)
        control.scroll_into_view_if_needed()
        if study == "timeline":
            page.touchscreen.tap(*project(control, 438, 184))
            value = "12:00"
        else:
            control.tap()
        expect(control).to_have_attribute("data-value", value)
    wait_idle(page)
    session = context.new_cdp_session(page)
    control = surface(page, "pocket")
    for i in range(7):
        x, y = project(control, 218 + i * 28, 148)
        session.send("Input.dispatchTouchEvent", {
            "type": "touchStart" if i == 0 else "touchMove",
            "touchPoints": [{"x": x, "y": y, "id": 1}]
        })
    session.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []})
    expect(control).to_have_attribute("aria-expanded", "false")
    # Finish the swipe before changing the emulated device size.
    wait_idle(page)
    for width in [320, 390, 600, 768, 940]:
        page.set_viewport_size({"width": width, "height": 725})
        no_overflow(page)
        page.locator(".caption").nth(3).tap()
        expect(page.locator("#inspector")).to_be_visible()
        no_overflow(page)
        if width == 320:
            check_axe(page, args.axe, "narrow dialog")
        page.locator(".close").first.tap()
        expect(page.locator("#gallery .surface")).to_have_count(6)
    context.close()
    print("PASS mobile touch, swipe, DPR 2 and width checks from 320 to 940")


def reuse(page):
    result = page.evaluate("""() => {
      const host = document.createElement("button");
      host.textContent = "Original";
      host.setAttribute("aria-label", "Original label");
      document.body.append(host);
      const before = host.outerHTML;
      const item = AriaMotion.mount(host, { id: "eclipse", skin: "Polar", parameters: { glow: 300 } });
      const values = [];
      host.addEventListener("aria-motion-change", e => values.push([e.detail.id, e.detail.value, e.detail.label]));
      item.activate();
      item.setValue(false, {instant: true});
      if (item.getValue() !== false || item.snapshot() !== "Day") throw Error("Host update failed");
      item.pause(true);
      const correct = item.config().parameters.glow === 100 && !item.sample().present;
      item.destroy();
      item.destroy();
      const restored = before === host.outerHTML;
      const second = AriaMotion.mount(host, { id: "bloom", value: false });
      second.activate();
      second.destroy();
      host.remove();
      return [correct, restored, ...values];
    }""")
    assert result == [True, True, ["eclipse", True, "Night"], ["bloom", True, "Complete"]], result
    print("PASS standalone host, settings, events, cleanup and remount")


def standalone(page):
    page.goto((LAB / "examples" / "switch.html").as_uri())
    control = page.locator("#switch")
    expect(control).to_have_attribute("aria-checked", "false")
    page.locator("#night").check()
    expect(control).to_have_attribute("aria-checked", "true")
    expect(page.locator("#count")).to_have_text("Switch events: 0")
    expect(page.locator("body[data-night]")).to_have_count(1)
    control.press("Space")
    expect(page.locator("#night")).not_to_be_checked()
    expect(page.locator("#count")).to_have_text("Switch events: 1")
    expect(page.locator("body[data-night]")).to_have_count(0)
    control.click()
    expect(page.locator("#night")).to_be_checked()
    expect(page.locator("#count")).to_have_text("Switch events: 2")
    assert page.evaluate("typeof AriaMotion.inspectorTrace === 'undefined'")
    print("PASS example host and silent checkbox updates without gallery scripts")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--entry", default=str(LAB / "index.html"))
    parser.add_argument("--executable", help="Local Chromium executable instead of Playwright's default")
    parser.add_argument("--output", type=Path, help="Optional screenshot folder outside the checkout")
    parser.add_argument("--axe", help="Optional local axe.min.js for a packed or HTTP entry")
    args = parser.parse_args()
    if args.output:
        args.output.mkdir(parents=True, exist_ok=True)
    args.url = entry(args.entry)
    errors = []
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=args.executable)
        print("Chromium", browser.version)
        context = browser.new_context(viewport=DESKTOP, permissions=["clipboard-read", "clipboard-write"])
        page = context.new_page()
        page.set_default_timeout(5000)
        page.on("pageerror", lambda exc: errors.append(str(exc)))
        page.on("requestfailed", lambda req: errors.append((req.url, req.failure, req.resource_type)))
        for fn in [gallery, gestures, inspector, lifecycle]:
            fn(page, args)
        reuse(page)
        if args.url == (LAB / "index.html").as_uri():
            standalone(page)
        touch(browser, args, errors)
        browser.close()
    assert not errors, errors
    print("PASS no page errors or failed requests")


if __name__ == "__main__":
    main()
