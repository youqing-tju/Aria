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


def introduction(sid, path, has_line):
    # The initial six have one view per file. Group files gain a study at its registry line.
    selector = ["-G", '^[[:space:]]*id:[[:space:]]*"' + re.escape(sid) + '"'] if has_line else ["--diff-filter=A"]
    commits = subprocess.check_output(
        ["git", "log", "--reverse", "--format=%H", *selector, "--", path], cwd=LAB
    ).decode().splitlines()
    assert commits, (sid, path, "no registration history")
    return commits[0]


def check(rows):
    for sid, sha, location in rows:
        path, _, line = location.partition("#L")
        assert introduction(sid, path, bool(line)) == sha, (sid, "first registration", sha)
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
