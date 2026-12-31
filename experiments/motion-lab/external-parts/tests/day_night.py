"""Compare the licensed Day Night Toggle poses in the portable index."""
import argparse
from pathlib import Path
import re
import sys

from playwright.sync_api import expect, sync_playwright

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from pack import build


def settled(control, night, reduced):
    expect(control).to_have_attribute("aria-checked", str(night).lower())
    # Read the final scene, independent of the current phase of the decorative sparkles.
    result = control.evaluate("""async button => {
        const doc = button.ownerDocument;
        await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
        const finite = doc.getAnimations().filter(a => a.effect.getTiming().iterations !== Infinity);
        await Promise.allSettled(finite.map(a => a.finished));
        const opacity = s => getComputedStyle(button.querySelector(s)).opacity;
        const rect = s => button.querySelector(s).getBoundingClientRect();
        const box = button.getBoundingClientRect(), disk = rect('.knob');
        return {
            sky: opacity('.sky-night'),
            sun: opacity('.sun'),
            side: (disk.x + disk.width/2 - box.x) / box.width > .5,
            cloudsBelow: ['.cloud-1','.cloud-2','.cloud-3'].map(s => rect(s).top > box.bottom - 1),
            running: doc.getAnimations().filter(a => a.playState === 'running').length,
            reduced: matchMedia('(prefers-reduced-motion: reduce)').matches,
        };
    }""")
    assert result["reduced"] == reduced, result
    if reduced:
        assert result["running"] == 0, result
    result.pop("running")
    result.pop("reduced")
    assert result == {"sky": str(int(night)), "sun": str(int(not night)),
                      "side": night, "cloudsBelow": [night] * 3}, result
    return result


def check(browser, args, reduced):
    context = browser.new_context(viewport={"width": 980, "height": 780}, offline=args.engine != "webkit",
                                  reduced_motion="reduce" if reduced else "no-preference")
    context.route(re.compile(r"^https?://"), lambda route: route.abort())
    errors = []
    page = context.new_page()
    page.set_default_timeout(5000)
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("request", lambda r: errors.append(r.url) if not r.url.startswith("file:") else None)
    page.goto(args.packed.resolve().as_uri() + "#hamzeh-day-night")
    frame = page.locator(".frame iframe")
    expect(frame).to_have_count(0)
    page.locator(".sample summary").click()
    control = page.frame_locator(".frame iframe").get_by_role("switch")
    expect(frame).to_be_in_viewport(ratio=0.98)
    expect(control).to_be_visible()
    expect(page.frame_locator(".frame iframe").locator("body")).to_have_class("is-night")
    poses = [settled(control, True, reduced)]
    control.click()
    control.press("Space")
    control.press("Enter")
    poses.append(settled(control, False, reduced))
    control.press("Space")
    poses.append(settled(control, True, reduced))
    assert poses[0] == poses[-1]
    page.locator("#list a").first.click()
    expect(frame).to_have_count(0)
    assert len(page.frames) == 1
    assert not errors, errors
    context.close()
    return poses


if __name__ == "__main__":
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("packed", type=Path)
    cli.add_argument("--engine", choices=("chromium", "firefox", "webkit"), default="chromium")
    cli.add_argument("--executable")
    args = cli.parse_args()
    assert args.packed.read_bytes() == build().encode()
    with sync_playwright() as pw:
        browser = getattr(pw, args.engine).launch(executable_path=args.executable)
        normal = check(browser, args, False)
        reduced = check(browser, args, True)
        assert normal == reduced
        print("PASS", args.engine, browser.version, "normal and reduced night/day/night, reversal, teardown")
        browser.close()
