"""Reproduce the licensed Day Night Toggle excerpt from a local upstream checkout."""
import argparse
from base64 import b64encode
from hashlib import sha256
from pathlib import Path

REVISION = "c47d84e47a08cbfb1e7eca49cc71015df24762eb"
DIGESTS = {
    "LICENSE": "2473167344a2e523e83cbbaa4e3d9c05d48c444f4917ca8231b1b3894b5a7263",
    "index.html": "c53dc6d5af5b2eb17ce4d724868a3677c717272200a52bb07aac59c78bef1d8d",
    "style.css": "f817b7d5aba4c1d2caf5a10787403195f2fe3374d12dc9dff10e57389b3bebc4",
    "script.js": "d9cd7a5395ed311b5fd91da5640afd6763f377a562016a9165823f265baa20b2",
}


def read_inputs(checkout):
    files = {}
    for path, digest in DIGESTS.items():
        raw = (checkout / path).read_bytes()
        if sha256(raw).hexdigest() != digest:
            raise ValueError(f"Expected the reviewed bytes of {path} at {REVISION}")
        files[path] = raw.decode("utf-8")
    return files


def extract(files):
    # Take the complete stage and its original initial state. Exclude the surrounding site.
    stage = "".join(files["index.html"].splitlines(keepends=True)[11:88])
    lines = files["script.js"].splitlines(keepends=True)
    # Leave out the GitHub star count (5–13) and the favicon update (23–26).
    js = "".join(lines[:4] + lines[13:22] + lines[26:])
    digest = b64encode(sha256(js.encode("utf-8")).digest()).decode("ascii")
    return f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'sha256-{digest}'; base-uri 'none'; form-action 'none'">
<title>Day Night Toggle by Hamzeh Ghoreyshi</title>
<!--
Source https://github.com/HamzehGhoreyshi/interactive-day-night-toggle/tree/{REVISION}
Licensed excerpt packaged by Aria Motion Lab. The upstream page credits Hamzeh and Claude.
Original stage, styles and input logic. Page footer, site icons and star count excluded.

{files['LICENSE']}-->
<style>{files['style.css']}</style>
</head>
{stage}<script>{js}</script>
</body>
</html>
"""


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("checkout", type=Path, help=f"Upstream directory at {REVISION} with LF endings")
    cli.add_argument("output", type=Path, help="A new directory for the excerpt and notice")
    args = cli.parse_args()
    files = read_inputs(args.checkout)
    output = {"excerpt.html": extract(files), "LICENSE": files["LICENSE"]}
    args.output.mkdir(parents=True, exist_ok=False)
    for name, source in output.items():
        payload = source.encode("utf-8")
        (args.output / name).write_bytes(payload)
        print(sha256(payload).hexdigest(), name)


if __name__ == "__main__":
    main()
