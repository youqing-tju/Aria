"""Check the local history behind every study record. Requires the full research branch."""
import functools
import json
import re
import subprocess
from pathlib import Path

LAB = Path(__file__).resolve().parents[1]
source = json.loads((LAB / "collection/sources.json").read_text())["implementation"]


@functools.cache
def show(sha, path):
    assert re.fullmatch(r"[a-f0-9]{40}", sha)
    name = sha + ":" + source["folder"] + "/" + path
    return subprocess.check_output(["git", "show", name], cwd=LAB).decode().splitlines()


def check(rows):
    for sid, sha, location in rows:
        path, _, line = location.partition("#L")
        data = show(sha, path)
        snapshot = show(source["revision"], path)
        if line:
            pattern = re.compile(r'\bid:\s*"' + re.escape(sid) + '"')
            assert any(pattern.search(row) for row in data), (sid, path, sha)
            assert pattern.search(snapshot[int(line) - 1]), (sid, location)
        else:
            assert path == "src/views/" + sid + ".js" and sid in "\n".join(data), sid
        assert snapshot == (LAB / path).read_text().splitlines(), (sid, "refresh source pin")
    print("PASS introduction commits and pinned definitions for", len(rows), "studies")


if __name__ == "__main__":
    records = [s for file in sorted((LAB / "collection/studies").glob("*.json"))
               for s in json.loads(file.read_text())]
    assert records
    check([(s["id"], s["introduced"], s["source"]) for s in records])
