"""Exercise the public local entry points. Never follow outgoing links."""
import argparse
from base64 import b64decode
import re
from pathlib import Path
import sys

from playwright.sync_api import expect, sync_playwright

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from pack import ROOT, build, records


DATA = records()


def ids(page):
    return page.locator("#list a").evaluate_all("links => links.map(a => a.hash.slice(1))")


def expected(subset):
    return [w["id"] for w in subset]


def fits(page):
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), page.url


def check_work(page, work):
    expect(page.locator("h2")).to_have_text(work["title"])
    expect(page.locator("#list [aria-current]")).to_have_attribute("href", "#" + work["id"])
    links = page.locator("#entry a:not(.notice)").evaluate_all("""anchors => anchors.map(a =>
        [a.getAttribute('href'), a.target, a.rel])""")
    assert links == [[url, "_blank", "noopener noreferrer"]
                     for url in [work["demo"]] + [p[1] for p in work["sources"]]]
    text = page.locator("#entry").text_content()
    for value in [work["clue"], work["saw"], work["terms"], work["access"], work["fit"],
                  work["test"], work["checked"], *[pair[0] for pair in work["by"]]]:
        assert value in text, (work["id"], value)
    assert page.locator(".tags button").all_text_contents() == work["tags"]
    assert page.locator(".value").all_text_contents() == [
        "Unknown" if score is None else f"{score} / 10" for score, _ in work["review"].values()]
    assert page.locator(".scores dd").all_text_contents() == [v[1] for v in work["review"].values()]
    fits(page)


def check_excerpt(page, work):
    meta = work["asset"]
    frame = page.locator(".frame iframe")
    summary = page.locator(".sample summary")
    summary.press("Enter")
    expect(frame).to_be_in_viewport(ratio=0.98)
    expect(frame).to_be_visible()
    expect(frame).to_have_attribute("sandbox", "allow-scripts")
    expect(frame).to_have_attribute("title", work["title"] + " by " + meta["author"])
    if frame.get_attribute("srcdoc"):
        assert frame.get_attribute("srcdoc").encode() == (ROOT / meta["file"]).read_bytes()
    else:
        assert frame.get_attribute("src") == meta["file"]
    switch = page.frame_locator(".frame iframe").get_by_role("switch")
    expect(switch).to_have_accessible_name("Night mode")
    expect(switch).to_have_attribute("aria-checked", "true")
    expect(switch).to_be_visible()
    assert switch.evaluate("s => s.getBoundingClientRect().width <= s.ownerDocument.documentElement.clientWidth")
    switch.click()
    expect(switch).to_have_accessible_name("Day mode")
    expect(switch).to_have_attribute("aria-checked", "false")
    switch.press("Space")
    expect(switch).to_have_attribute("aria-checked", "true")
    switch.press("Enter")
    expect(switch).to_have_attribute("aria-checked", "false")
    summary.press("Space")
    expect(frame).to_have_count(0)
    expect(summary).to_have_text("Try licensed excerpt")
    summary.click()
    expect(switch).to_have_attribute("aria-checked", "true")
    page.evaluate("window.dispatchEvent(new Event('pagehide'))")
    expect(frame).to_have_count(0)
    expect(summary).to_have_text("Try licensed excerpt")


def check_preview(page, work):
    """A named image appears by request, changes pose and leaves no idle surface."""
    sample = page.locator(".sample")
    assert sample.count() == int("asset" in work)
    assert page.locator("#entry img, #entry iframe").count() == 0
    if "asset" not in work:
        return
    meta = work["asset"]
    notice = page.locator(".notice")
    if notice.locator("pre").count():
        assert notice.locator("pre").text_content() == (ROOT / meta["license"]).read_text()
    else:
        assert notice.get_attribute("href") == meta["license"]
    if meta["file"].endswith(".html"):
        check_excerpt(page, work)
        return
    summary = sample.locator("summary")
    summary.press("Enter")
    img = sample.locator("img")
    expect(img).to_be_visible()
    expect(img).to_have_js_property("complete", True)
    assert img.evaluate("i => i.naturalWidth") > 0
    source = img.get_attribute("src")
    if source.startswith("data:"):
        assert b64decode(source.split(",", 1)[1]) == (ROOT / meta["file"]).read_bytes()
    else:
        assert source == meta["file"]
    frames = set()
    for delay in (0, 51, 83, 106):
        page.wait_for_timeout(delay)
        frames.add(img.screenshot(animations="allow"))
        if len(frames) >= 2:
            break
    assert len(frames) > 1, work["id"]
    summary.press("Space")
    expect(img).to_have_count(0)
    expect(summary).to_have_text("Play original SVG")
    summary.click()
    expect(img).to_be_visible()
    page.evaluate("window.dispatchEvent(new Event('pagehide'))")
    expect(img).to_have_count(0)
    expect(summary).to_have_text("Play original SVG")


def axe(page, source):
    if not source:
        return
    if not page.evaluate("typeof axe === 'object'"):
        page.add_script_tag(content=source.read_text(encoding="utf-8"))
    failures = page.evaluate("""async () => {
      const report = await axe.run(document, {runOnly: {type:'tag', values:[
        'wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}});
      return report.violations.map(v => [v.id, v.nodes.map(n=>n.target)]);
    }""")
    print("axe", page.viewport_size, failures, flush=True)
    assert not failures


def filters(page):
    page.locator("#more summary").click()
    count = 0
    # Previewing a result must not exhaust a browser's history API write limit.
    initial = page.url.split("#", 1)
    chosen = next((w for w in DATA if len(initial) > 1 and w["id"] == initial[1]), None)
    for field in ("category", "tag", "rights", "sourceType", "test"):
        select = page.locator("#" + field)
        options = select.locator("option").evaluate_all("os=>os.map(o=>o.value).slice(1)")
        values = sorted({v for w in DATA for v in (w["tags"] if field == "tag" else [w[field]])})
        assert sorted(options) == values
        for value in values:
            select.select_option(value)
            subset = [w for w in DATA if (value in w["tags"] if field == "tag" else value == w[field])]
            assert ids(page) == expected(subset), (field, value)
            if chosen not in subset:
                chosen = None
            assert page.url == initial[0] + ("#" + chosen["id"] if chosen else ""), (field, value, page.url)
            count += 1
        select.select_option("")
    for option, suffix in (("Offline original", ".svg"), ("Licensed excerpt", ".html"), ("Links only", None)):
        page.locator("#availability").select_option(option)
        subset = (w for w in DATA if ("asset" not in w if not suffix else
                  w.get("asset", {}).get("file", "").endswith(suffix)))
        assert ids(page) == expected(subset)
        count += 1
    page.locator("#availability").select_option("")
    page.locator("#order").select_option("rating")
    for key in DATA[0]["review"]:
        page.locator("#dimension").select_option(key)
        ordered = sorted(DATA, key=lambda w: -(w["review"][key][0] if w["review"][key][0] is not None else -1))
        assert ids(page) == expected(ordered)
        for limit in ("9", "0", "unknown"):
            page.locator("#threshold").select_option(limit)
            def accept(work):
                score = work["review"][key][0]
                return score is None if limit == "unknown" else score is not None and score >= int(limit)
            assert ids(page) == expected(filter(accept, ordered))
        page.locator("#threshold").select_option("")
    page.locator("#order").select_option("recent")
    assert ids(page) == expected(reversed(DATA))
    page.locator("#order").select_option("name")
    names = page.locator("#list .name").all_text_contents()
    assert page.evaluate("ns => ns.every((n,i)=>!i || n.localeCompare(ns[i-1],'en') >= 0)", names)
    page.locator("#clear").click()
    page.locator("#query").fill("KUKOV metal")
    page.locator("#category").select_option("Dial")
    assert "react-dial-knob" in ids(page)
    page.locator("#tag").select_option("hit-testing")
    assert ids(page) == []
    expect(page.locator("#entry h2")).to_have_text("No matches")
    assert page.locator("#entry a").count() == 0
    page.locator("#clear").click()
    page.locator("#query").fill("xjw")
    assert "#" not in page.url
    page.locator("#query").press("Enter")
    expect(page.locator("#entry")).to_be_focused()
    assert page.url.endswith("#" + DATA[0]["id"])
    check_work(page, DATA[0])
    page.locator("#clear").click()
    assert "#" not in page.url
    expect(page.locator("#query")).to_be_focused()
    page.locator(".tags button").first.click()
    assert page.locator("#tag").input_value() == DATA[0]["tags"][0]
    page.locator("#clear").click()
    return count


def run(browser, file, args):
    errors, network = [], []
    # Playwright WebKit 26.5 rejects file: navigations with offline emulation.
    # Block HTTP(S) in every engine and also fail on any non-file request.
    context = browser.new_context(offline=args.engine != "webkit", viewport={"width": 1280, "height": 840})
    context.route(re.compile(r"^https?://"), lambda route: route.abort())
    page = context.new_page()
    page.set_default_timeout(4500)
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("request", lambda r: network.append(r.url) if not r.url.startswith("file:") else None)
    url = file.resolve().as_uri()
    page.goto(url)
    assert ids(page) == expected(DATA)
    assert page.evaluate("works") == DATA
    for work in DATA:
        page.locator('#list a[href="#' + work["id"] + '"]').click()
        check_work(page, work)
        check_preview(page, work)
        assert page.url.endswith("#" + work["id"])
    page.go_back()
    check_work(page, DATA[-2])
    page.go_forward()
    check_work(page, DATA[-1])
    count = filters(page)
    axe(page, args.axe)
    page.goto(url + "#" + DATA[-1]["id"])
    page.reload()
    check_work(page, DATA[-1])
    page.set_viewport_size({"width": 320, "height": 740})
    page.locator("#more summary").click()
    fits(page)
    axe(page, args.axe)
    for work in DATA:
        page.locator('#list a[href="#' + work["id"] + '"]').press("Enter")
        check_work(page, work)
        expect(page.locator("#entry")).to_be_focused()
        expect(page.locator("#entry h2")).to_be_in_viewport()
        check_preview(page, work)
        page.locator(".return").click()
        expect(page.locator("#list a[aria-current]")).to_be_focused()
    assert not errors and not network, (errors, network)
    print("PASS", file.name, len(DATA), "works at both widths,", count,
          "facet values, 4 dimensions, links, keyboard, history, no network", flush=True)
    context.close()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("packed", type=Path)
    parser.add_argument("--engine", choices=("chromium", "firefox", "webkit"), default="chromium")
    parser.add_argument("--executable")
    parser.add_argument("--axe", type=Path)
    parser.add_argument("--packed-only", action="store_true")
    args = parser.parse_args()
    assert args.packed.read_bytes() == build().encode("utf-8")
    with sync_playwright() as pw:
        browser = getattr(pw, args.engine).launch(executable_path=args.executable)
        print(args.engine, browser.version, flush=True)
        if not args.packed_only:
            run(browser, ROOT / "index.html", args)
        run(browser, args.packed, args)
        browser.close()
