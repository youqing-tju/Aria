"""Verify the offline theme guide, links, local comparisons and reversible navigation."""
import argparse
import json
import re
from pathlib import Path
from statistics import median
from urllib.parse import urlsplit

from playwright.sync_api import expect, sync_playwright
from browser import LAB, DESKTOP, check_axe, entry, no_overflow, summaries, wait_idle
from research import AXES, DATA, ROWS, value


THEMES = json.loads((LAB / "collection/themes.json").read_text(encoding="utf-8"))
INDEX = {item["id"]: item for item in THEMES}
RELATED = set(key for row in THEMES for key in row["related"])
WATCH = """() => {
  window.stills = 0;
  const encode = HTMLCanvasElement.prototype.toDataURL;
  HTMLCanvasElement.prototype.toDataURL = function (...args) {
    if (this.width === 328 && this.height === 205 && args[0] === 'image/jpeg') ++window.stills;
    return encode.apply(this, args);
  };
}"""


def github_type(row):
    # Count only links in structured fields. A mention in a credit cannot provide a file.
    urls = [row["preview"], row["source"], row["license"].get("terms"), *(e["url"] for e in row["evidence"])]
    links = [urlsplit(url) for url in urls if url]
    paths = [link.path for link in links if link.hostname == "github.com"]
    if any(re.match(r"^/[^/]+/[^/]+/blob/[0-9a-f]{40}/[^/]", path) for path in paths):
        return "pinned"
    if any(re.match(r"^/[^/]+/[^/]+", path) for path in paths):
        return "project"
    if paths or any(link.hostname == "gist.github.com" for link in links):
        return "other"
    return "none"


def theme_ids(page):
    return page.locator("#theme-results button").evaluate_all("els => els.map(el => el.dataset.reference)")


def current(page, theme):
    expect(page.locator("#theme-guide")).to_be_visible()
    expect(page.locator("#theme-entry")).to_have_attribute("data-theme-id", theme)
    expect(page.locator("#theme-title")).to_have_text(INDEX[theme]["title"])
    page.wait_for_function("id => location.hash === '#theme/' + id", arg=theme, timeout=2000)


def ready(page):
    # A slow render can defer the second and third JPEG to the next frame.
    page.wait_for_function("""() => {
        const images = [...document.querySelectorAll('.theme-studies img')];
        return images.length && images.every(img => img.complete &&
            img.naturalWidth === 328 && img.naturalHeight === 205);
    }""")


def local_images(page):
    page.click("#atlas")
    images = {}
    cards = page.locator("#gallery article")
    for i in range(0, cards.count(), 4):
        cards.nth(i).scroll_into_view_if_needed()
        page.wait_for_function("""i => [...document.querySelectorAll('#gallery img')].slice(i,i+4)
            .every(el => el.naturalWidth === 328)""", arg=i)
        for key, src in cards.evaluate_all("""(els, i) => els.slice(i,i+4).map(card =>
            [card.querySelector('.caption').dataset.id, card.querySelector('img').src])""", i):
            if key in RELATED:
                images[key] = src
    assert set(images) == RELATED
    page.click("#list")
    assert not summaries(page)
    return images


LOCAL = {row["id"]: row for row in ROWS}


def verify_reviews(page, row, first, axe):
    panel = page.locator(".theme-reviews")
    assert not panel.locator("dl").count()
    summary = panel.locator("summary")
    if first:
        # A real Tab step establishes keyboard modality in every engine.
        page.locator(".theme-studies button").last.focus()
        page.keyboard.press("Tab")
        expect(summary).to_be_focused()
        page.keyboard.press("Enter")
    else:
        summary.click()
    menu = panel.get_by_role("combobox", name="Dimension")
    expect(menu).to_have_value("interaction" if first else "performance")
    if first:
        assert summary.evaluate("s => s.matches(':focus-visible') && parseFloat(getComputedStyle(s).outlineOffset) < 0")
    assert "Unknown on all four dimensions" in panel.locator(".theme-scope").inner_text()
    assert menu.locator("option").evaluate_all("opts => opts.map(o => o.value)") == AXES
    for axis in AXES:
        menu.select_option(axis)
        grades = panel.locator("dl > div").evaluate_all("""items => items.map(item =>
            ["strong", ".grade", "dd"].map(selector => item.querySelector(selector).innerText))""")
        assert len(grades) == len(row["related"])
        for (name, grade, note), sid in zip(grades, row["related"], strict=True):
            study = LOCAL[sid]
            assert (name, grade) == (study["name"], f"{value(study, axis)} / 10"), (sid, axis)
            if axis == "performance":
                first_ms, draw, gap, *_ = map(median, zip(*DATA[sid]["trials"]))
                assert note == f"{first_ms} ms to first draw · {draw} ms draw P95 · {gap} ms gap P95."
            else:
                assert note == study["review"][axis]["note"], (sid, axis)
    assert "headless" in panel.locator(".theme-basis").inner_text()
    if first:
        check_axe(page, axe, "expanded local reviews")
    summary.press("Space")
    expect(menu).not_to_be_visible()
    assert not summaries(page)


def verify_all(page, args):
    # Always compare the packed registry and exact tag results for the whole guide.
    assert page.evaluate("AriaMotion.research.themes") == THEMES
    chosen = THEMES
    if args.changes_from:
        previous = {r["id"]: r for r in json.loads(args.changes_from.read_text(encoding="utf-8"))}
        assert previous and not (previous.keys() - INDEX.keys()), "Missing historical theme ID"
        chosen = [row for row in THEMES if row != previous.get(row["id"])]
        assert chosen, "No changed themes. Omit --changes-from for a full pass."
        print("Inspecting changed references", [row["id"] for row in chosen], flush=True)
    images = local_images(page)
    page.check("#reduced")
    page.click("#theme-library")
    assert theme_ids(page) == list(INDEX)
    for i, row in enumerate(chosen):
        key = row["id"]
        if i or row != THEMES[0]:
            page.click(f'button[data-reference="{key}"]')
        current(page, key)
        ready(page)
        record = page.locator("#theme-entry").evaluate("""root => ({
            links: [...root.querySelectorAll('a')].map(a => [a.href, a.target, a.rel]),
            tags: [...root.querySelectorAll('button.token')].map(el => el.dataset.tag),
            destination: root.querySelector(".theme-destination").dataset.sourceType,
            text: root.innerText,
            comparisons: [...root.querySelectorAll('.theme-studies button')].map(el =>
                [el.dataset.study, el.querySelector('img').src])
        })""")
        assert record["destination"] == github_type(row), key
        assert record["comparisons"] == [[sid, images[sid]] for sid in row["related"]], key
        urls = [row["preview"], row["source"]]
        if "terms" in row["license"]:
            urls.append(row["license"]["terms"])
        urls.extend(e["url"] for e in row["evidence"])
        assert record["links"] == [[url, "_blank", "noreferrer noopener"] for url in urls], key
        assert record["tags"] == [facet + ":" + tag for facet, ids in row["tags"].items() for tag in ids]
        for text in [key, row["title"], *row["creators"], row["observe"], row["mechanism"], row["connection"],
                     row["license"]["code"], row["license"]["media"], row["license"]["scope"],
                     row["reviewed"], row.get("checkNote", ""), row.get("advisory", "")]:
            assert text in record["text"], (key, text)
        assert ("Live page unavailable" in record["text"]) == (row["previewCheck"] == "author-link")
        assert page.locator("#theme-guide canvas").count() == 0
        assert not summaries(page)
        no_overflow(page)
        if not i:
            check_axe(page, args.axe, "theme guide")
        verify_reviews(page, row, not i, args.axe)
        for j, study in enumerate(row["related"]):
            trigger = page.locator(f'.theme-studies button[data-study="{study}"]')
            trigger.click()
            expect(page.locator("#stage .surface")).to_have_attribute("data-study", study)
            page.wait_for_function("id => AriaMotion.samples()[id]?.present", arg=study)
            assert page.url.endswith("#" + study)
            assert list(summaries(page)) == [study]
            assert page.locator("#theme-comparisons button").evaluate_all(
                "els => els.map(el => el.dataset.themeId)") == [r["id"] for r in THEMES if study in r["related"]]
            if not i and not j:
                check_axe(page, args.axe, "local comparison over guide")
            page.click("#reset-study")
            before = page.locator("#result").inner_text()
            page.click("#play-study")
            wait_idle(page)
            assert page.locator("#result").inner_text() != before, study
            if not j:
                page.click("#previous")
                assert page.url.endswith("#" + row["related"][-1])
                page.click("#next")
                assert page.url.endswith("#" + study)
            page.keyboard.press("Escape")
            current(page, key)
            expect(trigger).to_be_focused()
            assert not summaries(page)
    count = sum(len(row["related"]) for row in chosen)
    distinct = {sid for row in chosen for sid in row["related"]}
    print("PASS", len(chosen), "theme records,", count, "preview and inspector round trips,",
          len(distinct), "distinct local studies with matching Atlas highlights", flush=True)


def verify_search(page):
    page.select_option("#theme-kind", "scene")
    assert theme_ids(page) == [item["id"] for item in THEMES if item["kind"] == "scene"]
    page.fill("#theme-search", "ferrari")
    assert theme_ids(page) == ["canvas-cycle"]
    page.select_option("#theme-kind", "system")
    expect(page.locator("#theme-empty")).to_be_visible()
    expect(page.locator("#theme-next")).to_be_disabled()
    assert not theme_ids(page)
    assert not page.locator("#theme-entry img").count()
    page.click("#theme-clear")
    assert theme_ids(page) == list(INDEX)
    for query, match in [("touch exploration", "clock-hand-handoff"), ("createBuffer", "sand-strata"),
                         ("glyph matching", "form-minute")]:
        page.fill("#theme-search", query)
        assert match in theme_ids(page), query
    page.fill("#theme-search", "Eclipse switch")
    assert "scroll-dusk" in theme_ids(page)
    page.fill("#theme-search", "#1")
    assert theme_ids(page) == [r["id"] for r in THEMES if "eclipse" in r["related"]]
    page.fill("#theme-search", "Mochi")
    page.press("#theme-search", "Enter")
    expect(page.locator("#theme-entry")).to_be_focused()
    page.click('#theme-entry button[data-tag="style:clay"]')
    expect(page.locator("#theme-search")).to_have_value("style:clay")
    assert theme_ids(page) == [r["id"] for r in THEMES if "clay" in r["tags"]["style"]]
    pairs = sorted({(key, tag) for row in THEMES for key, tags in row["tags"].items() for tag in tags})
    for key, tag in pairs:
        page.fill("#theme-search", key + ":" + tag)
        assert theme_ids(page) == [row["id"] for row in THEMES if tag in row["tags"][key]], (key, tag)
    page.click("#theme-reset")
    nav = page.locator('#theme-results [aria-pressed="true"]')
    nav.press("Home")
    current(page, THEMES[0]["id"])
    nav.press("ArrowUp")
    current(page, THEMES[-1]["id"])
    expect(nav).to_be_focused()
    nav.press("ArrowDown")
    current(page, THEMES[0]["id"])
    nav.press("End")
    current(page, THEMES[-1]["id"])
    page.click("#theme-next")
    current(page, THEMES[0]["id"])
    page.keyboard.press("/")
    expect(page.locator("#search")).not_to_be_focused()
    page.click("#theme-guide .close")
    expect(page.locator("#theme-library")).to_be_focused()
    print("PASS", len(pairs), "theme tag queries, keyboard, creator and study search, kind and empty states", flush=True)


def verify_refinement(page, args):
    page.click("#theme-library")
    details = page.locator("#theme-refine")
    details.locator("summary").press("Enter")
    expect(details).to_have_attribute("open", "")
    rights, checks, order = [page.locator("#theme-" + k) for k in ("rights", "check", "order")]
    destination = page.locator("#theme-destination")
    for field, key in ((rights, lambda t: t["license"]["status"]), (checks, lambda t: t["previewCheck"]),
                       (destination, github_type)):
        choices = field.locator("option").evaluate_all("els => els.map(el => el.value)")
        assert choices[0] == "" and sorted(choices[1:]) == sorted({key(t) for t in THEMES})
        for value in choices[1:]:
            field.select_option(value)
            assert theme_ids(page) == [t["id"] for t in THEMES if key(t) == value]
        field.select_option("")
    for query, match in [
        ("repo:METAFIZZY/ZDOG site:zzz.dog style:character", "pivot-pose"),
        ("repo:janobarnard", "mood-cast"),
        ("site:codepen.io site:dribbble.com", "parcel-confirmation"),
        ("metafizzy/zdog", "pivot-pose"),
        (INDEX["route-stack"]["source"], "route-stack"),
    ]:
        page.fill("#theme-search", query)
        assert match in theme_ids(page), query
    page.fill("#theme-search", "site:ithub.com")
    assert not theme_ids(page)
    page.fill("#theme-search", "repo:aaroniker")
    assert "parcel-confirmation" not in theme_ids(page)
    destination.select_option("other")
    page.fill("#theme-search", "site:github.com site:dribbble.com")
    assert "parcel-confirmation" in theme_ids(page)
    page.fill("#theme-search", "repo:metafizzy/zdog")
    expect(page.locator("#theme-empty")).to_be_visible()
    page.click("#theme-clear")
    assert destination.input_value() == "" and theme_ids(page) == list(INDEX)
    # Use a specific overlap, then verify an empty intersection is reversible.
    rights.select_option("permissive")
    checks.select_option("interaction")
    page.select_option("#theme-kind", "system")
    page.fill("#theme-search", "Tobias Ahlin")
    assert theme_ids(page) == ["spinkit-tempo"]
    page.click('#theme-entry button[data-tag="technology:css"]')
    assert theme_ids(page) == [t["id"] for t in THEMES if t["kind"] == "system" and
                               t["license"]["status"] == "permissive" and t["previewCheck"] == "interaction"
                               and "css" in t["tags"]["technology"]]
    page.fill("#theme-search", "Tobias Ahlin")
    checks.select_option("author-link")
    expect(page.locator("#theme-empty")).to_be_visible()
    page.click("#theme-clear")
    assert all(f.input_value() == "" for f in [rights, checks, order])
    assert theme_ids(page) == list(INDEX)
    for value in ("title", "creator"):
        order.select_option(value)
        expected = page.evaluate("""([rows, by]) => {
          const collator = new Intl.Collator("en");
          const prop = t => by === "creator" ? t.creators[0] : t.title;
          return ["scene","system"].flatMap(kind =>
            rows.filter(t => t.kind === kind).sort((a, b) =>
              collator.compare(prop(a), prop(b)) || collator.compare(a.id, b.id)).map(t => t.id));
        }""", [THEMES, value])
        assert theme_ids(page) == expected
        assert page.locator("#theme-pick option").evaluate_all("opts => opts.map(o => o.value)") == expected
        nav = page.locator('#theme-results [aria-pressed="true"]')
        nav.press("End")
        current(page, expected[-1])
        nav.press("ArrowDown")
        current(page, expected[0])
        page.click("#theme-prev")
        current(page, expected[-1])
    rights.select_option("copyleft")
    expect(page.locator("#theme-active")).to_have_text("· 2 active")
    check_axe(page, args.axe, "theme evidence controls")
    details.locator("summary").click()
    page.click("#theme-guide .close")
    page.click("#theme-library")
    assert rights.input_value() == "copyleft" and order.input_value() == "creator"
    assert "pixel-departures" in theme_ids(page)
    page.click("#theme-reset")
    expect(page.locator("#theme-active")).to_be_empty()
    assert theme_ids(page) == list(INDEX)
    page.click("#theme-guide .close")
    print("PASS code, playback and GitHub evidence, site and repository queries, combined tags, both group orders and reset", flush=True)


def verify_burst(page):
    page.click("#theme-library")
    start = theme_ids(page).index(page.locator("#theme-entry").get_attribute("data-theme-id"))
    hops = 155
    count = page.evaluate("""n => {
      const replace = history.replaceState;
      let writes = 0;
      history.replaceState = function (...args) {
        ++writes;
        return replace.apply(this, args);
      };
      try {
        for (let i = 0; i < n; ++i) document.querySelector('#theme-next').click();
      } finally {
        history.replaceState = replace;
      }
      return writes;
    }""", hops)
    assert count < hops // 2, count
    current(page, THEMES[(start + hops) % len(THEMES)]["id"])
    # Open a local demo before the last selection has been written.
    page.evaluate("""() => {
        document.querySelector('#theme-next').click();
        document.querySelector('.theme-studies button').click();
    }""")
    target = THEMES[(start + hops + 1) % len(THEMES)]
    assert page.url.endswith("#" + target["related"][0])
    page.go_back()
    current(page, target["id"])
    page.evaluate("""() => {
        document.querySelector('#theme-next').click();
        document.querySelector('#theme-guide .close').click();
    }""")
    page.wait_for_function("!location.hash")
    page.wait_for_timeout(300)
    assert page.evaluate("!location.hash && !document.querySelector('#theme-guide').open")
    print("PASS", hops, "rapid theme choices, final link, immediate preview, browser back and close", flush=True)


def verify_navigation(page, args):
    page.fill("#search", "sergi zal")
    page.select_option("#sort-by", "motion")
    page.locator("#gallery .pin").first.click()
    page.click("#saved")
    page.click("#theme-library")
    page.click('[data-reference="mochi-clay"]')
    page.locator(".theme-studies button").first.click()
    page.click("#bookmark")
    expect(page.locator("#bookmark")).to_have_attribute("aria-pressed", "true")
    page.go_back()
    current(page, "mochi-clay")
    expect(page.locator("#inspector")).not_to_be_visible()
    page.go_forward()
    expect(page.locator("#review")).to_have_attribute("data-id", "keycap")
    page.click("#inspector .close")
    current(page, "mochi-clay")
    page.click("#theme-guide .close")
    expect(page.locator("#search")).to_have_value("sergi zal")
    expect(page.locator("#sort-by")).to_have_value("motion")
    expect(page.locator("#saved")).to_have_attribute("aria-pressed", "true")
    expect(page.locator("#saved")).to_have_text("Saved 2")
    expect(page.locator("#gallery .caption")).to_have_count(1)
    page.locator("#gallery .caption").click()
    page.click("#review-jump")
    page.click('#theme-comparisons [data-theme-id="scroll-dusk"]')
    current(page, "scroll-dusk")
    page.keyboard.press("Escape")
    page.fill("#search", "")
    expect(page.locator("#gallery .caption")).to_have_count(2)
    page.click("#saved")
    page.uncheck("#reduced")
    page.click("#tiles")
    page.click("#play-all")
    page.click("#theme-library")
    page.wait_for_function("Object.values(AriaMotion.samples()).every(v => !v.present && !v.pending)")
    ready(page)
    counts = summaries(page), page.evaluate("stills")
    page.wait_for_timeout(240)
    assert counts == (summaries(page), page.evaluate("stills"))
    page.evaluate("""() => {
        window.dispatchEvent(new Event('pagehide'));
        for (let i=0;i<25;i++) document.querySelector('#theme-next').click();
    }""")
    page.wait_for_timeout(160)
    assert counts == (summaries(page), page.evaluate("stills"))
    page.evaluate("window.dispatchEvent(new Event('pageshow'))")
    ready(page)
    page.keyboard.press("Escape")
    wait_idle(page)
    assert page.locator("#theme-guide img").count() == 0
    assert page.locator("#gallery canvas").count() == 6
    page.goto(entry(args.entry) + "#theme/retro-desktop")
    current(page, "retro-desktop")
    page.reload()
    current(page, "retro-desktop")
    page.keyboard.press("Escape")
    expect(page.locator("#theme-guide")).not_to_be_visible()
    print("PASS deep links, history, filters, saved state, reverse links, covered, idle and page suspension", flush=True)


def verify_responsive(page, args):
    page.tap("#theme")
    for width, height in [(320, 736), (375, 812), (405, 760), (417, 760), (700, 438),
                          (750, 840), (751, 780), (950, 820), (1220, 900)]:
        page.set_viewport_size({"width": width, "height": height})
        no_overflow(page)
        if width < 400:
            assert page.evaluate("""Math.abs(document.querySelector('#theme-library').getBoundingClientRect().y -
                document.querySelector('#filter-button').getBoundingClientRect().y) < 4""")
        page.tap("#theme-library")
        if width <= 750:
            page.select_option("#theme-pick", "boat-ink")
        else:
            page.tap('[data-reference="boat-ink"]')
        current(page, "boat-ink")
        page.locator(".guide-note").scroll_into_view_if_needed()
        page.tap("#theme-next")
        current(page, "scroll-dusk")
        page.tap(".theme-reviews summary")
        page.select_option(".theme-reviews select", "performance")
        expect(page.locator(".theme-reviews dd")).to_have_count(3)
        no_overflow(page)
        assert page.evaluate("""[...document.querySelectorAll(
           '#theme-guide,#theme-body,#theme-entry,#theme-tools,.theme-studies,.theme-links,#theme-index,' +
           '.theme-reviews,.theme-reviews label,.theme-reviews dt,.theme-reviews dd'
           )].every(e => e.scrollWidth <= e.clientWidth+1)"""), width
        if width == 375:
            check_axe(page, args.axe, "touch theme guide")
        page.tap(".theme-reviews summary")
        page.locator(".theme-studies button").first.tap()
        expect(page.locator("#stage .surface")).to_have_attribute("data-study", "eclipse")
        page.tap("#inspector .close")
        current(page, "scroll-dusk")
        page.tap("#theme-guide .close")
    page.tap("#theme-library")
    page.tap("#theme-refine summary")
    for width, height in [(320, 640), (500, 390), (751, 510), (950, 640), (1220, 900)]:
        page.set_viewport_size({"width": width, "height": height})
        if width > 750:
            page.fill("#theme-search", "UNESCO")
            expect(page.locator("#theme-search")).to_be_in_viewport(ratio=0.98)
            page.fill("#theme-search", "")
        page.select_option("#theme-destination", github_type(INDEX["baobab-rooms"]))
        page.select_option("#theme-rights", "unknown")
        page.select_option("#theme-order", "title")
        if width <= 750:
            page.select_option("#theme-pick", "baobab-rooms")
        else:
            page.tap('[data-reference="baobab-rooms"]')
        current(page, "baobab-rooms")
        assert page.evaluate("""[...document.querySelectorAll(
           '#theme-guide,#theme-body,#theme-entry,#theme-tools,#theme-refine,.theme-fields,#theme-index'
           )].every(e => e.scrollWidth <= e.clientWidth+1)"""), width
        page.tap("#theme-reset")
        assert theme_ids(page) == list(INDEX)
    page.tap("#theme-guide .close")
    print("PASS touch comparison, expanded evidence controls and dark layout from 320 to 1220 CSS pixels", flush=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--entry", default=str(LAB / "index.html"))
    parser.add_argument("--executable")
    parser.add_argument("--engine", choices=("chromium", "firefox", "webkit"), default="chromium")
    parser.add_argument("--axe", type=Path)
    parser.add_argument("--changes-from", type=Path,
                        help="Limit comparison round trips to changes from an earlier themes.json")
    args = parser.parse_args()
    with sync_playwright() as pw:
        browser = getattr(pw, args.engine).launch(executable_path=args.executable)
        print("Engine", args.engine, browser.version, flush=True)
        errors = []
        for touch in (False, True):
            page = browser.new_page(viewport=DESKTOP, has_touch=touch)
            page.set_default_timeout(6500)
            page.on("pageerror", lambda exc: errors.append(exc.stack))
            page.on("requestfailed", lambda req: errors.append(req.url))
            page.on("request", lambda req: errors.append(req.url) if req.url.startswith(("https:", "http:"))
                    and not args.entry.startswith(("https:", "http:")) else None)
            page.goto(entry(args.entry))
            page.evaluate(WATCH)
            if touch:
                verify_responsive(page, args)
            else:
                verify_all(page, args)
                verify_search(page)
                verify_refinement(page, args)
                verify_burst(page)
                verify_navigation(page, args)
            page.close()
        browser.close()
        assert not errors, errors
    print("PASS no unexpected requests or script errors")


if __name__ == "__main__":
    main()
