"""Survey all tile pages and browse modes in fresh, headless Chromium sessions."""

import argparse
import hashlib
import json
from pathlib import Path
import platform
import statistics
from playwright.sync_api import sync_playwright
from browser import DESKTOP, LAB, entry, wait_idle, summaries
from measure import sample


def interval(points):
    first, last = points[0], points[-1]
    dt = last["time"] - first["time"]
    common = set.intersection(*(set(p["cpu"]) for p in points))
    cpu = sum(last["cpu"][pid] - first["cpu"][pid] for pid in common)
    return {
        "seconds": round(dt, 3),
        "shared_processes": len(common),
        "pid_churn": any(set(p["cpu"]) != common for p in points),
        "cpu_seconds": round(cpu, 3),
        "cpu_one_core_percent": round(100 * cpu / dt, 1),
        "rss_mib": [round(f(v["rss"] for v in points), 1) for f in (min, max)],
        "used_heap_mib": [round(f(v["heap"] for v in points), 2) for f in (min, max)],
    }


def settled(page):
    page.wait_for_function("Object.values(AriaMotion.samples()).every(s => s.present && s.rendered)")
    wait_idle(page)


def profile(pw, args, mode):
    browser = pw.chromium.launch(executable_path=args.executable)
    page = browser.new_page(viewport=DESKTOP, device_scale_factor=1,
                            reduced_motion="reduce" if mode == "reduced" else "no-preference")
    root = browser.new_browser_cdp_session()
    tab = page.context.new_cdp_session(page)
    errors = []
    page.on("pageerror", lambda exc: errors.append(str(exc)))
    page.on("requestfailed", lambda req: errors.append((req.url, req.failure)))
    page.set_default_timeout(10000)
    page.goto(entry(args.entry))
    page.mouse.move(3, 3)
    settled(page)
    page.wait_for_timeout(350)

    def take():
        return sample(root, tab)

    def idle():
        before = summaries(page)
        images = page.locator("#gallery img[src]").count()
        guide = page.locator("#theme-guide img[src]").count()
        points = [take()]
        for _ in range(3):
            page.wait_for_timeout(800)
            points.append(take())
        assert images == page.locator("#gallery img[src]").count()
        assert guide == page.locator("#theme-guide img[src]").count()
        assert before == summaries(page)
        return {**interval(points), "controllers": len(before), "images": images, "theme_images": guide,
                "extra_study_draws": 0}

    data = {"chromium": browser.version}
    if mode == "browse":
        data["tiles_at_rest"] = idle()
        page.click("#list")
        page.wait_for_timeout(350)
        data["list_at_rest"] = idle()
        points = [take()]
        page.click("#atlas")
        for i in range(0, 100, 4):
            page.locator(".atlas article").nth(i).evaluate("el => el.scrollIntoView({block:'center'})")
            page.wait_for_function("""i => [...document.querySelectorAll('.atlas img')].slice(i,i+4)
              .every(img => img.complete && img.naturalWidth === 328)""", arg=i)
            points.append(take())
        data["atlas_traversal"] = interval(points)
        page.wait_for_timeout(350)
        data["atlas_at_rest"] = idle()
        assert data["atlas_at_rest"]["images"] == 100
        page.click("#list")
        page.wait_for_timeout(350)
        data["back_to_list"] = idle()
        if page.locator("#theme-library").count():
            points = [take()]
            page.click("#theme-library")
            count = page.locator("#theme-results button").count()
            for i in range(count):
                if i:
                    page.click("#theme-next")
                page.wait_for_function("""() => {
                    const images = [...document.querySelectorAll(".theme-studies img")];
                    return images.length && images.every(el => el.complete && el.naturalWidth === 328);
                }""")
                points.append(take())
            data["theme_traversal"] = {**interval(points), "references": count}
            page.wait_for_timeout(350)
            data["theme_at_rest"] = idle()
            page.click("#theme-guide .close")
            page.locator(".caption").first.click()
            page.click("#review-jump")
            page.click("#trace-evidence summary")
            wait_idle(page)
            page.wait_for_timeout(350)
            data["review_at_rest"] = idle()
    else:
        points, by_id = [take()], {}
        for i in range(page.locator("#page option").count()):
            if i:
                page.click("#next-page")
                settled(page)
            page.evaluate("AriaMotion.clearSamples()")
            page.click("#play-all")
            wait_idle(page)
            for name, row in summaries(page).items():
                assert row["draws"] and row["present"] and not row["pending"], (name, row)
                assert bool(row["intervals"]) == (mode == "normal"), (name, row)
                by_id[name] = [row["draws"], round(row["drawP95"], 3),
                               round(row["intervalP95"], 3) if row["intervals"] else None]
            points.append(take())
        assert len(by_id) == 100
        data["traversal"] = interval(points)
        data["study_metrics"] = by_id
        data["last_page_at_rest"] = idle()
    browser.close()
    assert not errors, errors
    return data


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--entry", default=str(LAB / "index.html"))
    parser.add_argument("--executable")
    parser.add_argument("--rounds", type=int, default=3)
    args = parser.parse_args()
    if args.rounds < 1:
        parser.error("Use at least one round")
    rows = {mode: [] for mode in ("normal", "reduced", "browse")}
    with sync_playwright() as pw:
        for _ in range(args.rounds):
            for mode, runs in rows.items():
                runs.append(profile(pw, args, mode))
    median = statistics.median
    summary = {}
    for mode, runs in rows.items():
        summary[mode] = {}
        for key, value in runs[0].items():
            if not isinstance(value, dict) or "seconds" not in value:
                continue
            summary[mode][key] = {
                "seconds": median(run[key]["seconds"] for run in runs),
                "cpu_one_core_percent": median(run[key]["cpu_one_core_percent"] for run in runs),
                "rss_mib_high_sample": median(run[key]["rss_mib"][1] for run in runs),
                "used_heap_mib_high_sample": median(run[key]["used_heap_mib"][1] for run in runs),
            }
    print(json.dumps({
        "environment": {"os": platform.system(), "machine": platform.machine(),
                        "viewport": DESKTOP, "dpr": 1, "rounds": args.rounds,
                        "entry_sha256": hashlib.sha256(Path(args.entry).read_bytes()).hexdigest()
                        if Path(args.entry).is_file() else None},
        "study_metrics_columns": ["draw_count", "draw_p95_ms", "frame_gap_p95_ms"],
        "median": summary, "runs": rows,
    }, indent=2))


if __name__ == "__main__":
    main()
