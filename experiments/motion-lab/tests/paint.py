"""Probe the collection at parameter limits and intermediate poses in Chromium."""

import argparse
from playwright.sync_api import sync_playwright
from browser import LAB, entry

CHECK = """group => {
  const A = AriaMotion;
  const canvas = document.createElement("canvas");
  canvas.width = 240;
  canvas.height = 150;
  const raw = canvas.getContext("2d", { alpha: false, willReadFrequently: true });
  let depth = 0, current = "", frames = 0;
  // Canvas silently ignores some invalid numbers. Fail the test before they reach it.
  const c = new Proxy(raw, {
    get(target, key) {
      const v = target[key];
      if (typeof v !== "function") return v;
      return (...args) => {
        if (key === "save") depth++;
        if (key === "restore") depth--;
        if (args.some(x => typeof x === "number" && !Number.isFinite(x))) {
          throw Error(current + " invalid argument to " + key);
        }
        return v.apply(target,args);
      };
    },
    set(target,key,value) {
      if (typeof value === "number" && !Number.isFinite(value)) throw Error(current + " " + key);
      target[key] = value;
      return true;
    }
  });
  const labels = new Set();
  const first = new Set();
  const cases = A.catalog.filter(s=>!group || s.group === group);
  for(const spec of cases) {
    const id = spec.id;
    for(const [skin,tokens] of Object.entries(A.skins[id])) {
      for(const end of ["min","max"]) {
        current = id + " " + skin + " " + end;
        const settings = Object.fromEntries(Object.entries(spec.parameters).map(([key,p])=>[key,p[end]]));
        const model = A.models.create(id,settings);
        model.tune();
        let cache = {};
        function draw() {
          const signal = { lag: "follower", tail: "follower", p: "pressure", kick: "impact" };
          const s = new Proxy(model.state(), {
            get(target, key) {
              if (!spec.original && signal[key] && !spec.signals.includes(signal[key]))
                throw Error(current + " needs " + signal[key]);
              return target[key];
            }
          });
          c.save();
          c.scale(0.5,0.5);
          A.views[id](c,s,settings,tokens,cache);
          c.restore();
          if(depth !== 0) throw Error(current + " unbalanced transform state");
          frames++;
        }
        draw();
        const initial = canvas.toDataURL();
        if(!labels.has(id)) {
          if(first.has(initial)) throw Error("Identical initial frame in " + current);
          labels.add(id);
          first.add(initial);
        }
        model.activate();
        for (let i=0;i<8;i++) {
          model.advance(0.05,false);
          draw();
          if(i === 3) model.activate();
        }
        if(!spec.original) {
          model.apply(0);
          model.advance(0,true);
          draw();
          const low = canvas.toDataURL();
          model.apply(spec.max);
          model.advance(0,true);
          draw();
          if(low===canvas.toDataURL()) throw Error(current + " identical extreme states");
          // Test every label for choices and a sample of the full continuous range.
          const stride=Math.max(1,Math.ceil(spec.max/12));
          for(let j=0;j<=spec.max;j+=stride) {
            model.apply(j);
            model.advance(0,true);
            draw();
          }
          model.down({x:40,y:20,inside:true});
          model.move({x:313,y:148,dx:273,dy:128,vx:1400,inside:true,moved:true});
          model.advance(0.06,false);
          draw();
          model.cancel();
          model.advance(0,true);
          draw();
          // A retuned renderer with a warm cache must match a fresh mount.
          settings.detail = spec.parameters.detail[end === "min" ? "max" : "min"];
          model.tune();
          draw();
          const warm = canvas.toDataURL();
          cache = {};
          draw();
          if (warm !== canvas.toDataURL()) throw Error(current + " stale cached geometry");
        }
      }
    }
  }
  return {count:cases.length,frames,distinct:first.size};
}"""


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--entry", default=str(LAB / "index.html"))
    parser.add_argument("--executable")
    parser.add_argument("--group")
    args = parser.parse_args()
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=args.executable)
        page = browser.new_page()
        page.goto(entry(args.entry))
        result = page.evaluate(CHECK, args.group)
        browser.close()
    assert result["count"] == result["distinct"] > 0, result
    print("PASS both palettes, parameter bounds, finite paths and render diversity", result)


if __name__ == "__main__":
    main()
