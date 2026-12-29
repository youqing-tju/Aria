"""Report process, V8 and draw samples from an isolated Chromium instance."""

import argparse
import json
import platform
import statistics
import time
from pathlib import Path

import psutil
from playwright.sync_api import sync_playwright

from browser import DESKTOP, LAB, entry, summaries, wait_idle

MIB = 1024 * 1024


def sample(browser_session, page_session):
    processes = browser_session.send("SystemInfo.getProcessInfo")["processInfo"]
    cpu, rss = {}, 0
    for process in processes:
        pid = process["id"]
        try:
            rss += psutil.Process(pid).memory_info().rss
            cpu[pid] = process["cpuTime"]
        except psutil.NoSuchProcess:
            continue
    heap = page_session.send("Runtime.getHeapUsage")["usedSize"]
    return {"time": time.monotonic(), "cpu": cpu, "rss": rss / MIB, "heap": heap / MIB}


def profile(browser, url, mode, repetitions):
    context = browser.new_context(viewport=DESKTOP, device_scale_factor=1,
                                  reduced_motion="reduce" if mode == "reduced" else "no-preference")
    page = context.new_page()
    page.goto(url)
    page.wait_for_function("Object.values(AriaMotion.samples()).every(x => x.rendered > 0)")
    wait_idle(page)
    root = browser.new_browser_cdp_session()
    tab = context.new_cdp_session(page)
    button = None
    if mode == "single":
        button = page.locator('[data-study="eclipse"]')
    elif mode != "idle":
        button = page.locator("#play-all")
    # Move the pointer before measurement to avoid an incidental key hover.
    page.mouse.move(3, 3)
    page.wait_for_timeout(350)
    page.evaluate("AriaMotion.clearSamples()")
    before = summaries(page)
    start = sample(root, tab)
    observations = [start]
    for _ in range(repetitions):
        if button:
            button.click()
        page.wait_for_timeout(1100)
        observations.append(sample(root, tab))
    wait_idle(page)
    end = sample(root, tab)
    observations.append(end)
    after = summaries(page)
    wall = end["time"] - start["time"]
    shared = set(start["cpu"]) & set(end["cpu"])
    cpu_seconds = sum(end["cpu"][pid] - start["cpu"][pid] for pid in shared)
    by_study = {}
    for name, data in after.items():
        count = data["rendered"] - before[name]["rendered"]
        if count:
            by_study[name] = {
                "draws": count,
                "draw_p95_ms": round(data["drawP95"], 3),
                "interval_p95_ms": (round(data["intervalP95"], 3) if data["intervals"] else None),
            }
    result = {
        "seconds": round(wall, 2),
        "matched_processes": len(shared),
        "pid_churn": start["cpu"].keys() != end["cpu"].keys(),
        "cpu_seconds": round(cpu_seconds, 3),
        "cpu_one_core_percent": round(100 * cpu_seconds / wall, 1),
        "rss_mib_start": round(start["rss"], 1),
        "rss_mib_high_sample": round(max(o["rss"] for o in observations), 1),
        "rss_mib_end": round(end["rss"], 1),
        "js_heap_mib_start": round(start["heap"], 2),
        "js_heap_mib_end": round(end["heap"], 2),
        "studies": by_study,
    }
    if mode == "idle":
        assert not by_study, "Idle animation was not suspended"
    if mode == "reduced":
        assert all(x["interval_p95_ms"] is None for x in by_study.values())
    root.detach()
    tab.detach()
    context.close()
    return result


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--entry", default=str(LAB / "index.html"))
    parser.add_argument("--executable", help="Optional explicit Chromium binary")
    parser.add_argument("--repetitions", type=int, default=6, help="1.1 s windows per case")
    parser.add_argument("--rounds", type=int, default=3)
    args = parser.parse_args()
    if args.rounds < 1 or args.repetitions < 1:
        parser.error("Both counts must be positive")
    rows = {mode: [] for mode in ("idle", "single", "all", "reduced")}
    with sync_playwright() as pw:
        for i in range(args.rounds):
            for mode in rows:
                # Fresh process for each case, so previous GPU caches do not transfer.
                browser = pw.chromium.launch(executable_path=args.executable)
                version = browser.version
                rows[mode].append(profile(browser, entry(args.entry), mode, args.repetitions))
                browser.close()
    medians = {
        name: statistics.median(run["cpu_one_core_percent"] for run in runs)
        for name, runs in rows.items()
    }
    print(json.dumps({
        "environment": {"chromium": version, "os": platform.system(), "machine": platform.machine(),
                        "viewport": DESKTOP, "dpr": 1, "repetitions": args.repetitions,
                        "rounds": args.rounds},
        "median_cpu_one_core_percent": medians, "runs": rows,
    }, indent=2))


if __name__ == "__main__":
    main()
