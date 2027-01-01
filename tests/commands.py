"""Black-box checks. Every invocation uses an isolated, synthetic data directory."""
from concurrent.futures import ThreadPoolExecutor
import json
from pathlib import Path
import subprocess
import sys
import tempfile

binary = Path(sys.argv[1]).resolve()
calls = 0


def invoke(*args, code=0):
    global calls
    calls += 1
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
    config_file = folder / "layout.json"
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
    print(f"PASS {calls} CLI invocations")
