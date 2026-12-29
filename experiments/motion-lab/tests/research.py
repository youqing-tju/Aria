"""Audit offline research links, IDs, independent filters and the actual inspector."""
import argparse
import json
from pathlib import Path
from statistics import median

from playwright.sync_api import expect, sync_playwright
from browser import LAB, DESKTOP, check_axe, entry, no_overflow, wait_idle


def read(file):
    return json.loads((LAB / file).read_text(encoding="utf-8"))


ROWS = sorted((row for path in (LAB / "collection/studies").glob("*.json") for row in read(path)),
              key=lambda row: row["no"])
SOURCES = read("collection/sources.json")
DATA = read("evidence/assessment.json")["studies"]
RELEASES = read("evidence/releases.json")["pointerup_to_draw_ms"]
AXES = ["visual", "motion", "interaction", "performance"]
LIMITS = [(8, 1, 17), (17, 2, 20), (25, 4, 25), (34, 6, 34), (50, 9, 42), (67, 12, 51),
          (85, 16, 67), (100, 24, 85), (150, 33, 100)]


def value(row, axis):
    if axis != "performance":
        return row["review"][axis]["value"]
    raw = DATA[row["id"]]
    times = list(map(median, zip(*raw["trials"])))
    return next((10 - i for i, bounds in enumerate(LIMITS)
                 if all(x <= y for x, y in zip(times[:3], bounds))), 1)


def ids(page):
    return page.locator("#gallery .caption").evaluate_all("els => els.map(el => el.dataset.id)")


def verify_content(page, args):
    assert ids(page) == [row["id"] for row in ROWS]
    work = SOURCES["implementation"]
    page.locator(".caption").first.click()
    for i, row in enumerate(ROWS):
        name = row["id"]
        if i:
            page.click("#next")
        page.wait_for_function("id => AriaMotion.samples()[id]?.rendered > 0", arg=name)
        assert page.url.endswith("#" + name)
        assert page.evaluate("Object.keys(AriaMotion.samples())") == [name]
        audit = page.locator("#review").evaluate("""root => ({
          id:root.dataset.id, text:root.innerText, title:root.querySelector("#record-title").innerText,
          links:[...root.querySelectorAll("a")].map(a => a.href),
          tags:[...root.querySelectorAll(".token")].map(t => t.dataset.tag),
          credits:[...root.querySelectorAll(".citation")].map(el => [el.dataset.role, el.dataset.source]),
          scores:[...root.querySelectorAll(".observation")].map(el => [
            el.dataset.axis, el.querySelector(".grade").innerText
          ]),
          metrics:root.querySelector("#metrics").textContent
        })""")
        assert name == audit["id"] and "#" + name in audit["title"]
        assert work["licenseUrl"] in audit["links"]
        assert work["project"] + "/commit/" + row["introduced"] in audit["links"]
        source = work["project"] + "/blob/" + work["revision"] + "/" + work["folder"] + "/" + row["source"]
        assert source in audit["links"], name
        assert page.locator("#sources a").first.get_attribute("href") == source.split("#")[0], name
        assert audit["tags"] == [k + ":" + tag for k, tags in row["tags"].items() for tag in tags], name
        assert audit["credits"] == [[role, key] for role, keys in row["references"].items() for key in keys]
        for _, key in audit["credits"]:
            ref = SOURCES["references"][key]
            for attr in ("url", "preview", "code", "terms"):
                if attr in ref:
                    assert ref[attr] in audit["links"], (name, attr, ref[attr])
            assert ref["creator"] in audit["text"] and ref["license"] in audit["text"], name
        if "inspiration" not in row["references"]:
            assert "No specific external design inspiration verified" in audit["text"]
        assert audit["scores"] == [[k, f"{value(row, k)} / 10"] for k in AXES], name
        for key in AXES[:3]:
            assert row["review"][key]["note"] in audit["text"], name
        assert row["review"]["limitation"] in audit["text"]
        first, draw, gap, settled, _ = map(median, zip(*DATA[name]["trials"]))
        for stat in (first, draw, gap):
            assert f"{stat} ms" in audit["text"], (name, stat)
        assert f"{settled} ms" in audit["metrics"] and "0 draws at rest" in audit["metrics"], name
        assert f"median of {median(RELEASES[name])} ms" in audit["metrics"], name
        if i in (0, 4, 23, 34, 83, len(ROWS) - 1):
            page.click("#review-jump")
            expect(page.locator("#record-title")).to_be_focused()
            page.click("#baseline summary")
            expect(page.locator("#readiness")).to_contain_text("Browser study only")
            page.click("#trace-evidence summary")
            expect(page.locator("#metrics")).to_be_visible()
            no_overflow(page)
            if not i:
                check_axe(page, args.axe, "credits and evidence")
            page.click("#return-preview")
            expect(page.locator("#stage .surface")).to_be_focused()
    page.keyboard.press("Escape")
    assert page.evaluate("Object.keys(AriaMotion.samples()).length") == 0
    print("PASS", len(ROWS), "inspector records, links, tags, observations and score evidence", flush=True)


def verify_filters(page, args):
    page.fill("#search", "sergi zal")
    assert ids(page) == ["eclipse"]
    page.fill("#search", "origin:original")
    assert ids(page) == [s["id"] for s in ROWS if s["relationship"] == "original"]
    page.fill("#search", "original")
    assert ids(page) == [s["id"] for s in ROWS[:6]]
    page.fill("#search", "")
    for facet, tags in read("collection/tags.json").items():
        for tag in tags:
            page.fill("#search", facet + ":" + tag)
            assert ids(page) == [r["id"] for r in ROWS if tag in r["tags"][facet]], (facet, tag)
    page.fill("#search", "")
    page.click("#filter-button")
    page.select_option("#filter-origin", "independent")
    expect(page.locator("#draft-count")).to_have_text("5 studies")
    page.keyboard.press("Escape")
    assert len(ids(page)) == len(ROWS)
    page.click("#filter-button")
    expect(page.locator("#filter-origin")).to_have_value("")
    page.click("#cutoffs summary")
    check_axe(page, args.axe, "filter dialog")
    page.fill("#find-tag", "nothing-like-this")
    expect(page.locator("#tag-empty")).to_be_visible()
    page.fill("#find-tag", "pixel")
    page.press("#find-tag", "Enter")
    expect(page.locator('input[name="style"][value="pixel"]')).to_be_focused()
    page.fill("#find-tag", "")
    for tag in ("pixel", "glass"):
        page.check(f'input[name="style"][value="{tag}"]')
    page.check('input[name="interaction"][value="drag"]')
    selected = [r["id"] for r in ROWS if {"pixel", "glass"}.intersection(r["tags"]["style"])
                and "drag" in r["tags"]["interaction"]]
    expect(page.locator("#draft-count")).to_have_text(f"{len(selected)} studies")
    page.click("#apply-filters")
    assert ids(page) == selected
    page.select_option("#category", "Pixels")
    assert ids(page) == [r["id"] for r in ROWS if r["group"] == "Pixels" and r["id"] in selected]
    page.click("#forget-filters")
    assert len(ids(page)) == 10
    page.select_option("#category", "")
    for axis in AXES:
        page.select_option("#sort-by", axis)
        for sign in (-1, 1):
            expected = sorted(ROWS, key=lambda r: (sign * value(r, axis), r["no"]))
            assert ids(page) == [r["id"] for r in expected], axis
            assert str(value(expected[0], axis)) + " / 10" in page.locator(".hint").first.inner_text()
            if sign == -1:
                page.locator(".caption").first.click()
                page.click("#next")
                assert page.url.endswith("#" + expected[1]["id"]), axis
                page.keyboard.press("Escape")
                page.click("#direction-order")
        page.click("#filter-button")
        page.select_option(f'select[name="min-{axis}"]', "9")
        page.click("#apply-filters")
        assert ids(page) == [r["id"] for r in expected if value(r, axis) >= 9], axis
        page.click("#forget-filters")
    page.click("#filter-button")
    page.select_option('select[name="min-visual"]', "unknown")
    page.click("#apply-filters")
    assert ids(page) == []
    page.click("#clear-filters")
    assert ids(page) == [r["id"] for r in ROWS]
    for name in ("functional", "playful", "decorative"):
        page.click("#filter-button")
        page.select_option("#filter-intent", name)
        page.click("#apply-filters")
        assert ids(page) == [r["id"] for r in ROWS if r["intent"] == name]
    page.click("#forget-filters")
    page.click("#filter-button")
    page.select_option("#filter-origin", "independent")
    page.select_option('select[name="min-visual"]', "9")
    page.select_option('select[name="min-motion"]', "9")
    page.click("#apply-filters")
    assert ids(page) == [r["id"] for r in ROWS if r["relationship"] == "independent" and
                         min(value(r, "visual"), value(r, "motion")) >= 9]
    page.click("#filter-button")
    page.click("#reset-draft")
    page.click("#apply-filters")
    assert len(ids(page)) == len(ROWS)
    print("PASS controlled tags, creator search, origins, intent, combinations, both sort directions,"
          " thresholds, unknown, cancel, reset and ordered navigation", flush=True)


def verify_sizes(page, args):
    page.click("#tiles")
    page.click("#play-all")
    page.click("#filter-button")
    page.wait_for_function("Object.values(AriaMotion.samples()).every(v => !v.present && !v.pending)")
    before = page.evaluate("AriaMotion.samples()")
    page.wait_for_timeout(220)
    assert before == page.evaluate("AriaMotion.samples()")
    page.keyboard.press("Escape")
    wait_idle(page)
    page.click("#list")
    for width in (320, 375, 540, 620, 750, 751, 820, 943, 1280):
        page.set_viewport_size({"width": width, "height": 730})
        page.click("#filter-button")
        no_overflow(page)
        page.select_option("#filter-origin", "independent")
        page.click("#apply-filters")
        no_overflow(page)
        page.locator(".caption").first.click()
        page.click("#review-jump")
        page.click("#trace-evidence summary")
        no_overflow(page)
        assert page.evaluate("""[...document.querySelectorAll('#review,#metrics,.citation,.observation,.grade')]
          .every(e => e.scrollWidth <= e.clientWidth + 1)"""), width
        page.keyboard.press("Escape")
        page.click("#forget-filters")
    page.set_viewport_size(DESKTOP)
    print("PASS paused surfaces and research controls from 320 to 1280 CSS pixels", flush=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--entry", default=str(LAB / "index.html"))
    parser.add_argument("--executable")
    parser.add_argument("--engine", choices=("chromium", "firefox", "webkit"), default="chromium")
    parser.add_argument("--axe", type=Path)
    args = parser.parse_args()
    with sync_playwright() as pw:
        browser = getattr(pw, args.engine).launch(executable_path=args.executable)
        print("Engine", args.engine, browser.version, flush=True)
        page = browser.new_page(viewport=DESKTOP)
        errors = []
        page.set_default_timeout(6000)
        page.on("pageerror", lambda exc: errors.append(exc.stack))
        page.on("requestfailed", lambda req: errors.append(req.url))
        page.on("request", lambda req: errors.append(req.url) if req.url.startswith(("https:", "http:"))
                and not args.entry.startswith(("https:", "http:")) else None)
        page.goto(entry(args.entry))
        page.click("#list")
        verify_content(page, args)
        verify_filters(page, args)
        verify_sizes(page, args)
        assert not errors, errors
        browser.close()
    print("PASS clean browser session")


if __name__ == "__main__":
    main()
