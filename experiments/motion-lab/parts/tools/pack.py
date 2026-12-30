"""Build a file:// workbench with one copy of every local script and no remote dependencies."""
import argparse
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def build():
    shell = (ROOT / "index.html").read_text(encoding="utf-8")
    css = (ROOT / "desk.css").read_text(encoding="utf-8")
    notice = (ROOT / "notice.js").read_text(encoding="utf-8").split("PartNotice = ")[1]
    license_text = (ROOT.parents[2] / "LICENSE").read_text(encoding="utf-8").strip()
    assert json.loads(notice.strip().removesuffix(";")) == license_text
    shell = shell.replace('<link rel="stylesheet" href="desk.css">', "<style>\n" + css + "\n</style>")
    scripts = []

    def collect(match):
        script = (ROOT / match[1]).read_text(encoding="utf-8")
        if "</script" in script.lower():
            raise ValueError("Unsafe inline sequence in " + match[1])
        scripts.append("<script>\n" + script + "</script>")
        return ""

    shell = re.sub(r'<script defer src="([a-z0-9./-]+)"></script>', collect, shell)
    assert scripts and " src=" not in shell and "stylesheet" not in shell
    shell = shell.replace("<head>", "<head>\n<!--\n" + license_text + "\n-->")
    return shell.replace("</body>", "\n".join(scripts) + "\n</body>")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", type=Path)
    output = parser.parse_args().output
    with output.open("x", encoding="utf-8", newline="\n") as f:
        f.write(build())
    print("Packed", output.name, output.stat().st_size, "bytes")
