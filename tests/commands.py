"""Black-box checks. Every invocation uses an isolated, synthetic data directory."""
from concurrent.futures import ThreadPoolExecutor
from copy import deepcopy
from itertools import count
import datetime
import json
import os
from pathlib import Path
import subprocess
import sys
import tempfile

binary = Path(sys.argv[1]).resolve()
calls = count()


def invoke(*args, code=0):
    next(calls)
    result = subprocess.run([binary, "--data-dir", folder, *args], capture_output=True,
                            timeout=10, encoding="utf-8")
    data = json.loads(result.stdout)
    assert result.returncode in (code if isinstance(code, tuple) else [code]), (args, result, data)
    assert not result.stderr and data["api"] == 1
    assert data["ok"] == (result.returncode == 0)
    if result.returncode:
        assert data["code"] == result.returncode
    return data


with tempfile.TemporaryDirectory(prefix="aria-test-") as temp:
    # Deliberately set a different zone only in the standalone CLI subprocess.
    beijing = datetime.timezone(datetime.timedelta(hours=8))
    for tz in ["Etc/GMT+12", "Pacific/Kiritimati", "America/New_York"]:
        before = datetime.datetime.now(beijing).date().isoformat()
        child = subprocess.run([binary, "--data-dir", Path(temp) / "zones", "add", "--title", "Time test"],
                               check=True, text=True, timeout=10, capture_output=True, env=dict(os.environ, TZ=tz))
        next(calls)
        after = datetime.datetime.now(beijing).date().isoformat()
        assert json.loads(child.stdout)["task"]["day"] in (before, after)
    print("PASS CLI defaults to the Beijing calendar regardless of host zone")
    folder = Path(temp) / "Sample profile"
    assert not invoke("list")["tasks"]
    title = 'Draw a "map" & read \u2606 \U0001f308'
    task = invoke("add", "--title", title, "--day", "2031-04-04")["task"]
    uid = task["id"]
    assert task["at"] is None and task["revision"] == 1
    assert invoke("get", uid)["task"]["title"] == title
    assert not invoke("list", "--day", "2031-04-05")["tasks"]
    print("PASS create, read, local-day filter, Unicode and JSON quoting")
    set_time = invoke("edit", uid, "--rev", "1", "--at", "13:20")["task"]
    assert set_time["at"] == "13:20" and set_time["revision"] == 2
    invoke("edit", uid, "--rev", "1", "--at", "13:25", code=3)
    assert invoke("edit", uid, "--rev", "2", "--at", "13:20")["task"] == set_time
    changed = invoke("edit", uid, "--rev", "2", "--at", "13:25", "--done", "true")["task"]
    assert changed["done"] and changed["at"] == "13:25"
    moved = invoke("edit", uid, "--rev", "3", "--at", "none", "--day", "2031-04-05")["task"]
    assert moved["at"] is None and moved["done"] and moved["revision"] == 4
    print("PASS schedule, stale revision, no-op, reschedule, completion and move to pool")

    def race(index):
        return invoke("edit", uid, "--rev", "4", "--title", f"Change {index}", code=(0, 3))

    with ThreadPoolExecutor(max_workers=8) as group:
        winners = [r["task"] for r in group.map(race, range(16)) if r["ok"]]
        creations = list(group.map(
            lambda n: invoke("add", "--title", f"Test {n}", "--day", "2031-04-06"),
            range(32)))
    assert len(winners) == 1 and winners[0]["revision"] == 5
    assert len({entry["task"]["id"] for entry in creations}) == 32
    assert invoke("get", uid)["task"] == winners[0]
    assert len(invoke("list")["tasks"]) == 33
    assert not list(folder.glob("*.tmp"))
    print("PASS 16 competing revisions, one winner, 32 concurrent inserts, zero lost writes")

    plan = folder / "plan.json"
    previous = plan.read_bytes()
    for args in (["add", "--title", "  "], ["add", "--title", "a\nb"],
                 ["add", "--title", "x" * 161], ["add", "--title", "a", "--at", "10:01"],
                 ["add", "--title", "x", "--day", "2025-02-29"],
                 ["add", "--title", "x", "--title", "y"],
                 ["edit", uid, "--rev", "5", "--done", "yes"],
                 ["edit", uid, "--rev", "0", "--title", "abc"],
                 ["delete", uid], ["get", "bad-id"], ["list", "--oops", "extra"]):
        invoke(*args, code=2)
    invoke("delete", uid, "--rev", "4", code=3)
    assert previous == plan.read_bytes()
    invoke("delete", uid, "--rev", "5")
    invoke("get", uid, code=4)
    print("PASS invalid input, conflict rollback, delete and missing ID")
    assert not invoke("focus", "status")["active"]
    assert invoke("focus", "start")["active"]
    invoke("focus", "start", code=3)
    assert invoke("focus", "status")["active"]
    record = invoke("focus", "stop")["session"]
    invoke("focus", "stop", code=3)
    assert invoke("focus", "history")["sessions"] == [record]
    print("PASS focus survives separate processes and retains its record")
    original = invoke("layout", "show")
    assert original["revision"] == 0
    layout = original["layout"]
    layout["components"]["clock"] = {"box": [160, 15, 176, 52], "preset": 2}
    config = Path(temp) / "layout.json"
    config.write_text(json.dumps(layout), encoding="utf-8")
    updated = invoke("layout", "apply", "--file", str(config), "--rev", "0")
    assert updated["revision"] == 1 and updated["layout"] == layout
    invoke("layout", "apply", "--file", str(config), "--rev", "0", code=3)
    assert invoke("layout", "show") == updated
    assert invoke("layout", "apply", "--file", str(config), "--rev", "1") == updated
    layout["components"]["clock"]["box"][0] = 999
    config.write_text(json.dumps(layout), encoding="utf-8")
    invoke("layout", "apply", "--file", str(config), "--rev", "1", code=2)
    assert invoke("layout", "show") == updated
    plan_before = plan.read_bytes()
    config_file = folder / "layout.json"
    saved_layout = config_file.read_bytes()
    assert updated["layout"]["format"] == 2 and len(updated["layout"]["components"]) == 17
    exported = Path(temp) / "My preset \u2606.json"
    assert invoke("layout", "export", "--file", exported) == updated
    assert json.loads(exported.read_text()) == updated["layout"] and config_file.read_bytes() == saved_layout
    for target in [plan, config_file, folder / "preferences.json", folder / "layout.lock",
                   folder / "plan.lock", folder / "theme.json", exported]:
        invoke("layout", "export", "--file", target, code=2)
    assert config_file.read_bytes() == saved_layout and plan.read_bytes() == plan_before
    moved = invoke("layout", "set", "pin", "--box", "200,40,60,42", "--preset", "silver", "--rev", "1")
    assert moved["revision"] == 2
    expected = deepcopy(updated["layout"])
    expected["components"]["pin"] = {"box": [200, 40, 60, 42], "preset": 3}
    assert moved["layout"] == expected
    for args in [["menu", "--box", "-1,0,30,30"], ["menu", "--box", "1,2,3"],
                 ["pin", "--box", "1,2,3,4"], ["pin", "--box", "1,2,30,4e700"],
                 ["pin", "--preset", "invalid"], ["missing", "--preset", "silver"],
                 ["pool"], ["pool", "--box", "0,0,360,100", "--box", "0,1,360,100"]]:
        invoke("layout", "set", *args, "--rev", "2", code=2)
    assert invoke("layout", "show") == moved
    imported = invoke("layout", "import", "--file", exported, "--rev", "2")
    assert imported["revision"] == 3 and imported["layout"] == updated["layout"]
    config.write_text(json.dumps(moved), encoding="utf-8-sig")
    assert invoke("layout", "apply", "--file", config, "--rev", "3")["layout"] == expected
    expected["global"]["palette"] = "ink"
    expected["components"]["timeline"]["slots"] = {"motion": "quiet", "tasks": "bubble"}
    config.write_text(json.dumps(expected))
    assert invoke("layout", "apply", "--file", config, "--rev", "4")["layout"] == expected
    saved_layout = config_file.read_bytes()
    for path, key, value in [
        ((), "format", 8), (("global",), "motion", "fake"),
        (("components", "timeline", "slots"), "tasks", "../unknown"),
        (("components", "pin"), "slots", {"tasks": "file"}),
        (("components", "pin"), "preset", 1.5), (("components", "pin"), "preset", True),
        (("components", "pool"), "path", "file"), (("components", "pool"), "slots", None),
        (("components", "focus"), "box", [0, 0, True, 25]),
        (("components", "focus"), "box", [0, 0, 100, 685])]:
        broken = deepcopy(expected)
        child = broken
        for level in path:
            child = child[level]
        child[key] = value
        config.write_text(json.dumps(broken))
        invoke("layout", "import", "--file", config, "--rev", "5", code=2)
    partial = deepcopy(expected)
    del partial["components"]["menu"]
    for data in [b"{", b'{"format":1,"format":1,"components":{}}', json.dumps(partial).encode()]:
        config.write_bytes(data)
        invoke("layout", "import", "--file", config, "--rev", "5", code=2)
    config.write_bytes(b" " * 32769)
    invoke("layout", "apply", "--file", config, "--rev", "5", code=5)
    assert config_file.read_bytes() == saved_layout
    print("PASS round-trip JSON, direct show import, one-component patch, global and slot validation")

    def layout_race(index):
        return invoke("layout", "set", "history", "--box", f"{20 + index},91,43,44", "--rev", "5",
                      code=(0, 3))

    with ThreadPoolExecutor(max_workers=16) as group:
        layout_winners = [r for r in group.map(layout_race, range(16)) if r["ok"]]
    assert len(layout_winners) == 1
    winner = layout_winners[0]
    assert winner["revision"] == 6 and invoke("layout", "show") == winner
    expected["components"]["history"] = winner["layout"]["components"]["history"]
    assert winner["layout"] == expected
    invoke("layout", "import", "--file", exported, "--rev", "5", code=3)
    assert invoke("layout", "show") == winner and plan.read_bytes() == plan_before
    assert not list(folder.glob("*.tmp"))
    print("PASS 16 competing layout patches, one winner, unchanged tasks, focus and unrelated components")
    def patch(target, rev, *args, code=0):
        return invoke("layout", "set", target, *args, "--rev", str(rev), code=code)

    global_change = patch("global", 6, "--preset", "magic", "--slot", "tasks=bubble")
    assert global_change["revision"] == 7
    expected["global"] = {
        "format": 1, "name": "Custom", "palette": "vellum", "backdrop": "library",
        "buttons": "brass", "timeline": "stars", "tasks": "bubble", "completion": "seal",
        "motion": "spark",
    }
    assert global_change["layout"] == expected
    assert patch("global", 7, "--slot", "tasks=bubble") == global_change
    patch("global", 6, "--slot", "motion=quiet", code=3)
    local_change = patch("timeline", 7, "--preset", "silver", "--slot", "completion=press")
    line = expected["components"]["timeline"]
    line.update(preset=3, slots={"motion": "quiet", "completion": "press"})
    assert local_change["revision"] == 8 and local_change["layout"] == expected
    del line["slots"]["completion"]
    assert patch("timeline", 8, "--slot", "completion=inherit")["layout"] == expected
    line["preset"] = None
    assert patch("timeline", 9, "--preset", "inherit")["layout"] == expected
    for args in [("global", "--slot", "tasks=inherit"), ("global", "--box", "0,0,370,300"),
                 ("global", "--preset", "inherit"), ("focus", "--slot", "tasks=bubble"),
                 ("pool", "--slot", "motion=beads"), ("pool", "--slot", "missing=quiet"),
                 ("timeline", "--slot", "motion"), ("menu", "--slot", "palette=ink=extra")]:
        patch(args[0], 10, *args[1:], code=2)
    assert invoke("layout", "show")["layout"] == expected
    del line["slots"]
    assert patch("timeline", 10, "--slot", "motion=inherit")["layout"] == expected
    assert invoke("layout", "show")["revision"] == 11 and plan.read_bytes() == plan_before
    print("PASS CLI global and local slot patches, inheritance, independent motion and stale writes")
    edge = patch("clock", 11, "--box", "62.4,25.2,321.6,658.8")
    assert edge["revision"] == 12 and invoke("layout", "show") == edge
    assert patch("clock", 12, "--box", "62.4,25.2,321.6,658.8") == edge
    fractional = Path(temp) / "fractional.json"
    assert invoke("layout", "export", "--file", fractional) == edge
    assert invoke("layout", "import", "--file", fractional, "--rev", "12") == edge
    patch("clock", 12, "--box", "62.4,25.2,321.61,658.8", code=2)
    patch("clock", 12, "--box", "62.4,25.2,321.6,658.81", code=2)
    assert invoke("layout", "show") == edge and plan.read_bytes() == plan_before
    print("PASS Fractional boxes at both edges round-trip and reject actual overflow")
    config_file.write_text("{", encoding="utf-8")
    invoke("layout", "show", code=5)
    assert config_file.read_text(encoding="utf-8") == "{"
    print("PASS layout CLI, stale-revision rejection, validation and corrupt-file recovery")
    for damaged in [b"{", b"null", b'{"format":91}', b"{}", b'{"format":1,"format":2}']:
        plan.write_bytes(damaged)
        invoke("add", "--title", "Keep original", code=5)
        assert plan.read_bytes() == damaged
    plan.unlink()
    plan.mkdir()
    invoke("list", code=5)
    print("PASS corrupt data, unknown schema and unreadable plan fail closed")
    print(f"PASS {next(calls)} CLI invocations")
