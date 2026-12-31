"""Validate a field index and optionally build a portable HTML file."""
import argparse
from collections import Counter
from datetime import date
from base64 import b64encode
from hashlib import sha1, sha256
from xml.etree import ElementTree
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


def git_blob(raw):
    return sha1(b"blob " + str(len(raw)).encode("ascii") + b"\0" + raw).hexdigest()


# Active excerpts require an independent review of the entire document and its inputs.
# Do not let new records opt arbitrary HTML into the interactive preview.
EXCERPTS = {
    "assets/HamzehGhoreyshi/interactive-day-night-toggle/excerpt.html": (
        "c47d84e47a08cbfb1e7eca49cc71015df24762eb",
        "61db91d64e26fca6c341a3c7480ac04ff2b01204d72a0e8d6ae26d31868d7a6d",
        "Hamzeh Ghoreyshi", "Copyright (c) 2026 Hamzeh",
        ("index.html", "style.css", "script.js"),
    ),
}


def check_excerpt(asset, urls):
    name = asset["file"]
    require(name in EXCERPTS, "Unreviewed document")
    revision, digest, author, credit, originals = EXCERPTS[name]
    directory = Path(name).parent
    upstream = "/".join(directory.parts[1:])
    require(asset["author"] == author and asset["license"] == (directory / "LICENSE").as_posix(), name)
    for item in (*originals, "LICENSE"):
        require(f"https://github.com/{upstream}/blob/{revision}/{item}" in urls, (name, item))
    raw = (ROOT / name).read_bytes()
    notice = (ROOT / asset["license"]).read_bytes()
    require(sha256(raw).hexdigest() == digest and git_blob(raw) == asset["blob"], name)
    require(git_blob(notice) == asset["licenseBlob"] and credit.encode() in notice and notice in raw, name)


def check_asset(work):
    asset = work["asset"]
    require(set(asset) == {"file", "blob", "license", "licenseBlob", "author"}, work["id"])
    require(work["rights"] == "Permissive source" and work["test"] != "Untried", work["id"])
    require(asset["author"] in [name for name, _ in work["by"]], work["id"])
    urls = [work["demo"]] + [url for _, url in work["sources"]]
    if asset["file"].endswith(".html"):
        check_excerpt(asset, urls)
        return
    pins = []
    for field, git_key in (("file", "blob"), ("license", "licenseBlob")):
        name = Path(asset[field])
        require(name.parts[0] == "assets" and len(name.parts) >= 4 and ".." not in name.parts, name)
        raw = (ROOT / name).read_bytes()
        require(git_blob(raw) == asset[git_key], name)
        repo, path = "/".join(name.parts[1:3]), "/".join(name.parts[3:])
        hits = [u for u in urls if PIN.fullmatch(u)
                and u.startswith(f"https://github.com/{repo}/blob/") and u.split("/", 7)[-1] == path]
        require(len(hits) == 1, name)
        pins.append(hits[0].split("/", 7)[:7])
    require(pins[0] == pins[1], "Asset and notice must use one revision")
    license_text = read(asset["license"])
    require(asset["author"] in license_text and "Permission is hereby granted" in license_text
            and "THE SOFTWARE IS PROVIDED" in license_text, asset["license"])
    # A narrow allowlist for the inspected declarative SVGs. Review each new file manually too.
    source = read(asset["file"])
    require(asset["file"].endswith(".svg") and not re.search(
        r"(?:<!|<\?|url\s*\(|@import|javascript:|data:)", source, re.I), work["id"])
    svg = ElementTree.fromstring(source)
    ns = "{http://www.w3.org/2000/svg}"
    allowed = {"svg", "path", "animateTransform"}
    require(svg.tag == ns + "svg", work["id"])
    for node in svg.iter():
        require(node.tag in {ns + tag for tag in allowed}, node.tag)
        require(set(node.attrib) <= {"width", "height", "viewBox", "d", "attributeName", "type",
                                     "dur", "values", "repeatCount"}, node.tag)
        if node.tag == ns + "animateTransform":
            require(node.get("attributeName") == "transform", work["id"])


def media(data):
    bundle = {}
    for work in data:
        if "asset" not in work:
            continue
        asset = work["asset"]
        raw = (ROOT / asset["file"]).read_bytes()
        if asset["file"] in EXCERPTS:
            bundle[asset["file"]] = raw.decode("utf-8")
        else:
            bundle[asset["file"]] = "data:image/svg+xml;base64," + b64encode(raw).decode("ascii")
        bundle[asset["license"]] = read(asset["license"])
    present = {p.relative_to(ROOT).as_posix() for p in (ROOT / "assets").rglob("*") if p.is_file()}
    require(set(bundle) == present, "Check for unreferenced files and notices")
    script = json.dumps(bundle, ensure_ascii=True, separators=(",", ":"))
    return script.replace("<", r"\u003c")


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
        require(set(work) - {"asset"} == FIELDS and SLUG.fullmatch(key), key)
        if "asset" in work:
            check_asset(work)
        for field in FIELDS - {"by", "tags", "review", "sources"}:
            require(phrase(work[field]), (key, field))
        date.fromisoformat(work["checked"])
        require(work["sourceType"] in ("Pinned source", "Creator account", "Creator Pen"), key)
        require(work["rights"] in ("Permissive source", "Project terms", "Platform terms", "Unknown"), key)
        require(work["medium"] in ("Live demo", "Creator recording", "Case study", "Source preview"), key)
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
        if work["sourceType"] == "Creator Pen":
            require(re.fullmatch(r"https://codepen\.io/[\w-]+/pen/[a-zA-Z0-9]+", work["demo"]), key)
            require(work["rights"] in {"Platform terms", "Unknown"} and "asset" not in work, key)
        if work["rights"] == "Platform terms":
            require(work["sourceType"] == "Creator Pen", key)
            require("https://blog.codepen.io/documentation/licensing/" in urls, key)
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
    data = records()
    html = read("index.html")
    require(html.count("const embedded = {};") == 1, "Asset slot")
    html = html.replace("const embedded = {};", "const embedded = " + media(data) + ";")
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
    assets = [work["asset"]["file"] for work in data if "asset" in work]
    print(sum(p.endswith(".svg") for p in assets), "intact SVGs,",
          sum(p in EXCERPTS for p in assets), "licensed excerpts")
    print(len(payload), "bytes", sha256(payload).hexdigest())
    if target:
        with target.open("xb") as handle:
            handle.write(payload)
