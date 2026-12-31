"""Validate a field index and optionally build a portable HTML file."""
import argparse
from collections import Counter
from datetime import date
from hashlib import sha256
import json
from pathlib import Path
import re
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parent
DIMENSIONS = ("visual", "motion", "interaction", "performance")
FIELDS = set("""
    id title category by tags clue demo medium checked test tryIt saw review access
    fit sourceType rights terms sources
""".split())
PIN = re.compile(r"https://github\.com/[^/]+/[^/]+/blob/[a-f0-9]{40}/[^ ]+")
SLUG = re.compile(r"[a-z][a-z0-9]*(?:-[a-z0-9]+)*")


def require(test, note):
    if not test:
        raise ValueError(note)


def read(name):
    return (ROOT / name).read_text(encoding="utf-8")


def phrase(value):
    return isinstance(value, str) and bool(value.strip())


def link(text):
    parts = urlsplit(text)
    return parts.scheme == "https" and parts.hostname and not parts.username and not re.search(r"\s", text)


def records():
    works = []
    for path in sorted((ROOT / "data").glob("*.js")):
        body = path.read_text(encoding="utf-8").strip()
        start = "works.push(..."
        require(body.startswith(start) and body.endswith(");"), path)
        group = json.loads(body[len(start):-2])
        require(isinstance(group, list) and group, path)
        works.extend(group)
    require(works, "Empty index")
    for key in ("id", "demo"):
        values = [work[key] for work in works]
        require(len(set(values)) == len(values), "Duplicate " + key)
    for work in works:
        key = work["id"]
        require(set(work) == FIELDS and SLUG.fullmatch(key), key)
        for field in FIELDS - {"by", "tags", "review", "sources"}:
            require(phrase(work[field]), (key, field))
        date.fromisoformat(work["checked"])
        require(work["sourceType"] in ("Pinned source", "Creator account"), key)
        require(work["rights"] in ("Permissive source", "Project terms", "Unknown"), key)
        require(work["medium"] in ("Live demo", "Creator recording", "Case study"), key)
        require(work["test"] in ("Operated", "Viewed", "Untried"), key)
        require(work["test"] != "Operated" or work["medium"] == "Live demo", key)
        for field in ("by", "sources"):
            pairs = work[field]
            require(pairs and all(isinstance(p, list) and len(p) == 2 and all(map(phrase, p))
                                  for p in pairs), (key, field))
        urls = [work["demo"]] + [url for _, url in work["sources"]]
        require(all(map(link, urls)) and len(urls) == len(set(urls)), (key, "links"))
        pinned = any(PIN.fullmatch(url) for url in urls)
        require(pinned == (work["sourceType"] == "Pinned source"), (key, "pin"))
        require(work["rights"] != "Permissive source" or pinned, (key, "license"))
        tags = work["tags"]
        require(len(tags) == len(set(tags)) >= 3 and all(SLUG.fullmatch(t) for t in tags), (key, "tags"))
        require(tuple(work["review"]) == DIMENSIONS, (key, "review"))
        for dim, (score, note) in work["review"].items():
            require(phrase(note), (key, dim))
            if dim == "performance" or work["test"] == "Untried" or (
                dim == "interaction" and work["test"] != "Operated"
            ):
                require(score is None, (key, dim, "unsupported score"))
            require(score is None or type(score) is int and 0 <= score <= 10, (key, dim))
    return works


def build():
    records()
    html = read("index.html")
    sources = re.findall(r'<script src="([^"]+)"></script>', html)
    expected = [p.relative_to(ROOT).as_posix() for p in sorted((ROOT / "data").glob("*.js"))]
    require(sources == expected + ["index.js"], "Check script list and order")
    for name in sources:
        code = read(name)
        require("</script" not in code.lower(), name)
        html = html.replace(f'<script src="{name}"></script>', "<script>\n" + code + "</script>")
    css = read("index.css")
    require("</style" not in css.lower(), "Stylesheet")
    html = html.replace('<link rel="stylesheet" href="index.css">', "<style>\n" + css + "\n</style>")
    require(" src=" not in html and "stylesheet" not in html, "Unexpected dependency")
    notice = (ROOT.parents[2] / "LICENSE").read_text(encoding="utf-8")
    return html.replace("<head>", "<head>\n<!-- Aria index code only\n" + notice + "-->")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", type=Path, nargs="?")
    target = parser.parse_args().output
    payload = build().encode("utf-8")
    data = records()
    print(len(data), "works,", len({t for w in data for t in w["tags"]}), "tags")
    for field in ("test", "sourceType", "rights"):
        print(dict(Counter(w[field] for w in data)))
    print(len(payload), "bytes", sha256(payload).hexdigest())
    if target:
        with target.open("xb") as handle:
            handle.write(payload)
