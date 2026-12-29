"""Pack just the lab's local runtime files into a portable HTML preview."""

import argparse
from pathlib import Path
import re

LAB = Path(__file__).resolve().parents[1]


def build():
    document = (LAB / "index.html").read_text(encoding="utf-8")
    license_text = (LAB.parents[1] / "LICENSE").read_text(encoding="utf-8")
    css = (LAB / "lab.css").read_text(encoding="utf-8")
    document = document.replace(
        '<link rel="stylesheet" href="lab.css">',
        "<style>\n" + css + "</style>",
    )

    def inline(match):
        source = (LAB / match.group(1)).read_text(encoding="utf-8")
        if "</script" in source.lower():
            raise ValueError("A closing script sequence needs escaping")
        return "<script>\n" + source + "</script>"

    document = re.sub(r'<script src="(src/[a-z/]+\.js)"></script>', inline, document)
    if '<script src="' in document or 'rel="stylesheet"' in document:
        raise ValueError("A runtime dependency was not inlined")
    return document.replace("<head>", "<head>\n<!--\n" + license_text + "\n-->", 1)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", type=Path)
    path = parser.parse_args().output
    if path.resolve() == (LAB / "index.html").resolve():
        parser.error("Choose a new output path")
    with path.open("x", encoding="utf-8", newline="\n") as destination:
        destination.write(build())
    print(f"Packed {path.name} ({path.stat().st_size} bytes)")
