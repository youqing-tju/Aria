"""Pass each helper's proposed box through ariactl and the shared scene renderer."""

import json
from pathlib import Path
import subprocess
import tempfile

ROOT = Path(__file__).resolve().parents[2]
BUILD = ROOT / "build"
CARDS = ("ticket", "scroll", "bubble", "file")
MOTION = ("glide", "spark", "spring", "quiet")


def invoke(*args, code=0):
    result = subprocess.run(args, cwd=ROOT, timeout=30, capture_output=True, text=True)
    if result.returncode != code:
        raise RuntimeError((args, result.returncode, result.stdout, result.stderr))
    return result.stdout


def proposal(binary, layout, handle, dx, dy):
    pool = layout["components"]["pool"]
    slots = pool.get("slots", {})
    theme = layout["global"]
    args = [round(value * 10) for value in pool["box"]]
    args += [handle, dx, dy, CARDS.index(theme["tasks"]),
             -1 if pool["preset"] is None else pool["preset"],
             CARDS.index(slots["tasks"]) if "tasks" in slots else -1,
             MOTION.index(theme["motion"]),
             MOTION.index(slots["motion"]) if "motion" in slots else -1, 1]
    output = list(map(int, invoke(binary, *map(str, args)).split()))
    if len(output) != 7 or output[4:6] != [2, 0]:
        raise ValueError(f"Expected bubble and inherited glide from {binary.name}: {output}")
    return ",".join(f"{v/10:.1f}" for v in output[:4])


def check(folder, reference, language):
    def layout(*args, code=0):
        return json.loads(invoke(BUILD / "ariactl", "--data-dir", folder / "profile",
                                 "layout", *args, code=code))

    binary = BUILD / "language-spike" / (language + "-pool")
    folder.mkdir()
    default = layout("show")["layout"]["components"]
    target = json.loads((reference / "custom-layout.json").read_text())
    # Keep the reference's styles and start the pool at the shipped position.
    for key in ("pool", "poolPage"):
        target["components"][key]["box"] = default[key]["box"]
    source = folder / "start.json"
    source.write_text(json.dumps(target))
    state = layout("apply", "--file", source, "--rev", "0")
    for gesture in [(0, 0, -3360), (6, 0, -20)]:
        box = proposal(binary, state["layout"], *gesture)
        rev = str(state["revision"])
        state = layout("set", "pool", "--box", box, "--rev", rev)
        layout("set", "pool", "--box", "8,548,368,126", "--rev", rev, code=3)
        if layout("show") != state:
            raise RuntimeError("Stale proposal replaced the newer layout")
    preset = folder / "result.json"
    layout("export", "--file", preset)
    if json.loads(preset.read_text()) != json.loads((reference / "custom-layout.json").read_text()):
        raise RuntimeError("The exported layout differs from the fixture")
    invoke(BUILD / "preview", folder, "--layout", preset)
    for scene in ("custom-layout", "layout-editor", "layout-lens"):
        for suffix in (".svg", "-zh.svg"):
            name = scene + suffix
            if (folder / name).read_bytes() != (reference / name).read_bytes():
                raise RuntimeError(f"{language} scene mismatch: {name}")
    print(f"PASS {language} move and resize, stale writes rejected, preset and six scenes match")


if __name__ == "__main__":
    with tempfile.TemporaryDirectory(prefix="aria-pool-") as temp:
        root = Path(temp)
        invoke(BUILD / "preview", root / "reference")
        for implementation in ("cpp", "blood", "grace"):
            check(root / implementation, root / "reference", implementation)
