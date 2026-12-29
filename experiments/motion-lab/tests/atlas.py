"""Check on-demand Atlas previews, filtering, selection and narrow displays."""

import argparse
from pathlib import Path
from playwright.sync_api import expect, sync_playwright
from browser import DESKTOP, LAB, entry, no_overflow, wait_idle, check_axe

# Count thumbnail encodes, including off-DOM canvases. Do not drive a test RAF loop.
INSTRUMENT = """() => {
  window.encodes = window.canvases = 0;
  const create = document.createElement.bind(document);
  document.createElement = (tag, ...args) => {
    if (tag === 'canvas') window.canvases++;
    return create(tag, ...args);
  };
  const original = HTMLCanvasElement.prototype.toDataURL;
  HTMLCanvasElement.prototype.toDataURL = function(...args) {
    if (args[0] === 'image/jpeg') window.encodes++;
    return original.apply(this, args);
  };
}"""

AUDIT = """() => {
  const issues = [];
  const intersects = (a,b) => a.x < b.right - 0.5 && a.right > b.left + 0.5 &&
    a.y < b.bottom - 0.5 && a.bottom > b.y + 0.5;
  for (const card of document.querySelectorAll("article")) {
    const pin = card.querySelector(".pin").getBoundingClientRect();
    for (const el of card.querySelectorAll(".name,.group,.hint,.index,.launch,.slot")) {
      const range = document.createRange();
      range.selectNodeContents(el);
      const rects = el.matches(".slot,.launch") ? [el.getBoundingClientRect()] : range.getClientRects();
      for (const r of rects) {
        if (!r.width) continue;
        if (intersects(r,pin) || r.right > card.getBoundingClientRect().right + 2)
          issues.push(card.querySelector(".name").textContent + " " + el.className);
      }
    }
  }
  return issues;
}"""


def opened(page, name):
    expect(page.locator("#stage .surface")).to_have_attribute("data-study", name)
    page.wait_for_function("id => AriaMotion.samples()[id]?.rendered > 0", arg=name)
    assert page.evaluate("Object.keys(AriaMotion.samples())") == [name]


def capture_all(page, size):
    # Scroll the real viewport. Newly exposed rows must decode exactly once.
    for row in range(0, size, 4):
        page.locator(".atlas article").nth(row).evaluate("el => el.scrollIntoView({block:'center'})")
        page.wait_for_function("""i => [...document.querySelectorAll('.atlas img')].slice(i,i+4)
            .every(img => img.complete && img.naturalWidth === 328)""", arg=row)
    assert page.evaluate("encodes") == size
    assert page.evaluate("new Set([...document.querySelectorAll('.atlas img')].map(i => i.src)).size") == size
    page.wait_for_timeout(400)
    assert page.evaluate("encodes") == size
    assert page.evaluate("Object.keys(AriaMotion.samples()).length") == 0
    allocated = page.evaluate("canvases")
    # One output buffer plus the original renderers' layers, including two skies.
    assert 1 <= allocated <= 9, allocated
    print("Canvas allocations during the 100-thumbnail traversal", allocated, flush=True)


def atlas(page, args):
    size = page.evaluate("AriaMotion.catalog.length")
    assert size == 100
    assert page.evaluate("AriaMotion.catalog.every(s => !document.getElementById(s.id))")
    page.wait_for_function('Object.values(AriaMotion.samples()).every(s => s.rendered > 0)')
    page.evaluate(INSTRUMENT)
    page.locator("#atlas").click()
    expect(page.locator(".atlas img")).to_have_count(size)
    expect(page.locator("#gallery canvas")).to_have_count(0)
    page.wait_for_function("encodes > 0")
    page.wait_for_timeout(300)
    assert 0 < page.evaluate("encodes") < size / 2
    capture_all(page, size)
    expect(page.locator("#search")).to_be_in_viewport()
    check_axe(page, args.axe, "atlas")
    # A click in the thumbnail, not just its caption, must open the inspector.
    last = page.locator(".atlas img").last.bounding_box()
    page.mouse.click(last["x"] + last["width"] / 2, last["y"] + last["height"] / 2)
    opened(page, "whale")
    page.click("#play-study")
    page.locator("#parameters input").last.press("End")
    page.locator("#skin").select_option(index=1)
    page.click("#bookmark")
    wait_idle(page)
    state = page.inner_text("#result")
    skin = page.input_value("#skin")
    end = page.locator("#parameters input").last.input_value()
    page.keyboard.press("Escape")
    expect(page.locator(".caption").last).to_be_focused()
    expect(page.locator("#gallery canvas")).to_have_count(0)
    page.keyboard.press("/")
    expect(page.locator("#search")).to_be_focused()
    page.keyboard.type("#100")
    expect(page.locator(".caption")).to_have_count(1)
    page.locator(".caption").press("Enter")
    opened(page, "whale")
    expect(page.locator("#result")).to_have_text(state)
    expect(page.locator("#skin")).to_have_value(skin)
    expect(page.locator("#parameters input").last).to_have_value(end)
    page.keyboard.press("Escape")
    page.fill("#search", "#100, 9, #35, 9, 24")
    assert page.locator(".caption .index").all_inner_texts() == ["09", "24", "35", "100"]
    page.locator("#search").press("Enter")
    opened(page, "zip")
    page.click("#previous")
    opened(page, "whale")
    page.keyboard.press("Escape")
    expect(page.locator("#search")).to_be_focused()
    page.fill("#search", "35\uFF0C100")
    expect(page.locator(".caption")).to_have_count(2)
    page.select_option("#category", "Workspace")
    expect(page.locator(".caption")).to_have_attribute("data-id", "ribbon")
    page.select_option("#category", "")
    page.fill("#search", "Eclipse switch")
    page.click("article .pin")
    page.fill("#search", "")
    page.click("#saved")
    expect(page.locator(".caption")).to_have_count(2)
    page.reload()
    page.click("#atlas")
    page.click("#saved")
    expect(page.locator(".caption")).to_have_count(2)
    page.locator("article .pin").first.click()
    expect(page.locator("article .pin")).to_be_focused()
    page.click("#saved")
    page.fill("#search", "#01")
    poses = []
    for pose in ["before", "middle", "after"]:
        page.select_option("#pose", pose)
        page.wait_for_function("document.querySelector('.atlas img')?.naturalWidth > 0")
        poses.append(page.get_attribute("article img", "src"))
    assert len(set(poses)) == 3
    page.fill("#search", "")
    # This is a synthetic lifecycle boundary. Real navigation is covered by browser.py.
    page.evaluate("""() => {
      dispatchEvent(new PageTransitionEvent("pagehide"));
      const select = document.querySelector("#pose");
      select.value = "highlights";
      select.dispatchEvent(new Event("change"));
    }""")
    page.wait_for_timeout(250)
    expect(page.locator(".atlas img[src]")).to_have_count(0)
    page.evaluate("dispatchEvent(new PageTransitionEvent('pageshow'))")
    page.wait_for_function("document.querySelector('.atlas img')?.naturalWidth > 0")
    print("PASS lazy Atlas, 100 distinct previews, idle, keyboard, saved state, poses and lifecycle", flush=True)

def history(page, args):
    page.goto(entry(args.entry))
    page.click("#list")
    page.locator(".caption").first.click()
    page.click("#next")
    opened(page, "keycap")
    page.go_back()
    expect(page.locator("#inspector")).to_be_hidden()
    page.go_forward()
    opened(page, "keycap")
    page.keyboard.press("Escape")
    expect(page.locator("#inspector")).to_be_hidden()
    page.wait_for_function("!location.hash && Object.keys(AriaMotion.samples()).length === 0")
    # Reproduce a native close followed by a new layout before its close event.
    page.evaluate("""() => {
      for (let i = 0; i < 12; i++) {
        document.querySelector('.caption').click();
        if (i % 2) document.querySelector('#inspector').close();
        else document.querySelector('#inspector .close').click();
        document.querySelector(i % 2 ? '#list' : '#atlas').click();
      }
    }""")
    page.wait_for_timeout(180)
    assert page.evaluate("!location.hash && Object.keys(AriaMotion.samples()).length === 0")
    print("PASS browser back, forward, close and immediate layout changes")


def embedded(page, args):
    path = Path(args.entry)
    if not path.is_file():
        return
    source = path.read_text(encoding="utf-8")
    if '<script src="' in source:
        return
    page.goto("about:blank")
    page.set_content('<iframe style="width:1190px;height:908px" sandbox="allow-scripts"></iframe>')
    page.locator("iframe").evaluate("(frame, html) => { frame.srcdoc = html; }", source)
    frame = page.frame_locator("iframe")
    frame.locator("#list").click()
    frame.locator(".caption").first.click()
    frame.locator("#next").click()
    expect(frame.locator("#study-name")).to_have_text("Focus key")
    frame.locator("#bookmark").click()
    frame.locator("#copy").click()
    expect(frame.locator("#fallback")).to_be_visible()
    frame.locator("#inspector .close").click()
    frame.locator("#saved").click()
    expect(frame.locator("#stage .surface")).to_have_count(0)
    expect(frame.locator(".caption")).to_have_count(1)
    expect(frame.locator(".caption")).to_have_attribute("data-id", "keycap")
    print("PASS opaque frame, clipboard fallback, local stars, navigation and cleanup")


def widths(page):
    for layout in ["atlas", "list"]:
        page.click("#" + layout)
        for w in (320, 340, 360, 370, 375, 390, 412, 480, 500, 620, 621, 680,
                  750, 770, 800, 860, 930, 931, 960, 1024, 1110, 1280, 1440):
            page.set_viewport_size({"width": w, "height": 860})
            no_overflow(page)
            issues = page.evaluate(AUDIT)
            assert not issues, (layout, w, issues)
    for w in (320, 375, 390, 751, 780, 960, 1440):
        page.set_viewport_size({"width": w, "height": 860})
        page.locator(".caption").first.click()
        opened(page, "eclipse")
        issues = page.evaluate("""() => {
          const issues = [];
          for (const s of AriaMotion.catalog) {
            if (location.hash !== "#" + s.id) throw Error("Skipped " + s.id);
            for (const el of document.querySelectorAll(
              ".dialog-head,dialog[open],dialog[open] .tuning,.dialog-head h2")) {
              if (el.scrollWidth > el.clientWidth+1) issues.push(s.name);
            }
            document.querySelector("#next").click();
          }
          return issues;
        }""")
        assert not issues, (w, issues)
        page.keyboard.press("Escape")
        expect(page.locator("#inspector")).to_be_hidden()
    print("PASS 23 widths × 100 captions in both layouts, 700 fast inspector steps", flush=True)


def touch(page):
    page.tap("#atlas")
    page.fill("#search", "Pendulum bookmark")
    page.wait_for_function("document.querySelector('.atlas img')?.naturalWidth > 0")
    thumb = page.locator(".atlas img").bounding_box()
    page.touchscreen.tap(thumb["x"] + thumb["width"] / 2, thumb["y"] + thumb["height"] / 2)
    opened(page, "pendulum")
    page.tap("#stage .surface")
    wait_idle(page)
    expect(page.locator("#result")).to_have_text("Right page")
    page.tap("#bookmark")
    page.tap("#inspector .close")
    expect(page.locator("article .pin")).to_have_attribute("aria-pressed", "true")
    print("PASS mobile thumbnail, touch activation and saved state")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--entry", default=str(LAB / "index.html"))
    parser.add_argument("--executable")
    parser.add_argument("--axe", type=Path)
    args = parser.parse_args()
    errors = []
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=args.executable)
        for mobile in (False, True):
            page = browser.new_page(
                viewport={"width": 375, "height": 812} if mobile else DESKTOP,
                has_touch=mobile, is_mobile=mobile, device_scale_factor=2 if mobile else 1)
            page.set_default_timeout(7500)
            page.on("pageerror", lambda exc: errors.append(exc.stack))
            page.on("requestfailed", lambda req: errors.append((req.url, req.failure)))
            page.goto(entry(args.entry))
            if mobile:
                touch(page)
            else:
                atlas(page, args)
                widths(page)
                history(page, args)
                embedded(page, args)
            assert not errors, errors
            page.close()
        browser.close()


if __name__ == "__main__":
    main()
