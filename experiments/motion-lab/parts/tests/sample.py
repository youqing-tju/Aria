"""Measure three isolated keyboard activations per part from the actual offline entrance."""
import argparse
import hashlib
import json
import math
import platform
from pathlib import Path

from playwright.sync_api import sync_playwright
from check import CASES, CURRENT, DESKTOP, PARTS, clear, control, select, settle, watch

ARM = """() => {
  window.frames = [];
  window.started = null;
  document.addEventListener('keydown', () => { started = performance.now(); }, {capture:true, once:true});
}"""


def p95(data):
    return sorted(data)[math.ceil(.95*len(data))-1]


def digest(file):
    return hashlib.sha256(file.read_bytes()).hexdigest()


def measure(page, key):
    select(page, key)
    trials = []
    settle_times = []
    idle_draws = []
    cmd = "End" if CASES[key][0]=="slider" else "Enter"
    for _ in range(3):
        clear(page)
        locator = control(page,key)
        locator.focus()
        page.evaluate(ARM)
        locator.press(cmd)
        settle(page)
        start, frames = page.evaluate("[started,frames]")
        assert start is not None and len(frames) >= 3, (key,start,frames)
        assert frames[0][0] >= start
        draw = [end-begin for begin,end,_ in frames]
        gaps = [b[0]-a[0] for a,b in zip(frames,frames[1:])]
        trials.append([round(frames[0][1]-start,3),round(p95(draw),3),round(p95(gaps),3),len(frames)])
        settle_times.append(round(frames[-1][1]-start,3))
        page.wait_for_timeout(250)
        idle_draws.append(page.evaluate("frames.length") - len(frames))
    normal = page.evaluate(CURRENT+".snapshot()")
    clear(page)
    page.check("#quiet")
    control(page,key).press(cmd)
    settle(page)
    same = normal == page.evaluate(CURRENT+".snapshot()")
    page.uncheck("#quiet")
    clear(page)
    control(page,key).press(cmd)
    assert page.evaluate(CURRENT+".running")
    page.evaluate("window.dispatchEvent(new Event('pagehide'))")
    count = page.evaluate(CURRENT+".draws")
    page.wait_for_timeout(250)
    hidden = page.evaluate(CURRENT+".draws")-count
    page.evaluate("window.dispatchEvent(new Event('pageshow'))")
    clear(page)
    assert max(idle_draws)==0 and hidden==0 and same, (key,idle_draws,hidden,same)
    return {"input":cmd+" on "+CASES[key][1],"trials":trials,"settledMs":settle_times,
            "idleDraws":idle_draws,"pagehideDraws":hidden,"reducedPixels":same,
            "pieceHash":digest(PARTS/"pieces"/(key+".js"))}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--entry",type=Path,default=PARTS/"index.html")
    parser.add_argument("--output",type=Path,required=True)
    parser.add_argument("--executable")
    parser.add_argument("--only",help="Comma-separated IDs")
    args = parser.parse_args()
    issues=[]
    keys=args.only.split(",") if args.only else list(CASES)
    result={
        "viewport":DESKTOP, "scale":1, "rate":1,
        "platform":platform.system()+" "+platform.machine(),
        "runtimeHash":digest(PARTS/"runtime.js"),
        "columns":["dispatchToFirstDrawMs","drawP95Ms","drawStartGapP95Ms","drawCount"],
        "samples":{}
    }
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=args.executable)
        result["engine"]="Headless Chromium "+browser.version
        context=browser.new_context(viewport=DESKTOP,device_scale_factor=1,reduced_motion="no-preference")
        watch(context,issues)
        page=context.new_page()
        page.goto(args.entry.resolve().as_uri())
        page.wait_for_selector("#mount [data-part]")
        page.wait_for_function("""() => [...document.querySelectorAll('#parts img[src]')].every(img=>img.complete)""")
        session=context.new_cdp_session(page)
        session.send("Performance.enable")

        def snapshot():
            values={x["name"]:x["value"] for x in session.send("Performance.getMetrics")["metrics"]}
            return {k:values[k] for k in ["TaskDuration","JSHeapUsedSize","Timestamp"]}

        disk = (PARTS/"runtime.js").read_text().strip()
        for key in keys:
            factory=(PARTS/"pieces"/(key+".js")).read_text().split("AriaParts.install(",1)[1].strip()
            runtime=disk[disk.index("(function bootParts"):].split("})();")[0]
            # Compare the runtime and installer returned by the actual in-page exporter.
            actual=page.evaluate("key=>AriaParts.source(key)",key)
            assert runtime in actual and factory in actual, "Packed source differs from checkout"
        result["pageBefore"]=snapshot()
        for key in keys:
            sample=measure(page,key)
            result["samples"][key]=sample
            print(key,sample["trials"],flush=True)
        result["pageAfter"]=snapshot()
        context.close()
        browser.close()
    assert not issues,issues
    with args.output.open("x",encoding="utf-8") as f:
        json.dump(result,f,indent=2)
        f.write("\n")


if __name__=="__main__":
    main()
