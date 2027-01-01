"""Inspect an extracted Windows folder without loading or running its PE images."""
from pathlib import Path
import argparse
import hashlib
import json
import struct
import xml.etree.ElementTree as ET
import zlib

import pefile


SYSTEM_DLLS = {
    "advapi32.dll", "bcrypt.dll", "comctl32.dll", "dwmapi.dll", "gdi32.dll", "gdiplus.dll",
    "kernel32.dll", "msvcrt.dll", "ole32.dll", "oleacc.dll", "oleaut32.dll", "psapi.dll",
    "rpcrt4.dll", "shcore.dll", "shell32.dll", "shlwapi.dll", "ucrtbase.dll", "user32.dll",
    "wtsapi32.dll", "winhttp.dll", "ws2_32.dll", "ntdll.dll",
}


def verify(ok, reason):
    if not ok:
        raise ValueError(reason)


def check_exe(path, gui=False):
    image = pefile.PE(str(path))
    try:
        verify(image.FILE_HEADER.Machine == 0x8664, "Expected AMD64")
        verify(image.OPTIONAL_HEADER.Magic == 0x20B, "Expected PE32+")
        verify(image.OPTIONAL_HEADER.Subsystem == (2 if gui else 3), "Incorrect PE subsystem")
        verify(image.OPTIONAL_HEADER.DllCharacteristics & 0x160 == 0x160, "Missing PE hardening flags")
        imports = {data.dll.decode("ascii").lower() for data in image.DIRECTORY_ENTRY_IMPORT}
        for name in imports:
            verify(name in SYSTEM_DLLS or name.startswith("api-ms-win-"), "Review dependency " + name)
        print(f"PASS {path.name} AMD64 {'GUI' if gui else 'console'}, {path.stat().st_size} bytes")
        print("Imports", ", ".join(sorted(imports)))
        if gui:
            names = {symbol.name for lib in image.DIRECTORY_ENTRY_IMPORT for symbol in lib.imports}
            verify(not names.intersection({b"SHQueryUserNotificationState", b"SetWinEventHook"}),
                   "Unexpected foreground or notification-state observer")
            print("PASS No WinEvent hook or shell notification-state query in GUI imports")
            table = {item.id: item.directory.entries for item in image.DIRECTORY_ENTRY_RESOURCE.entries}
            verify(len(table[5]) == 3 and table[3] and table[14] and table[16], "Missing UI resources")
            entry = table[24][0].directory.entries[0].data.struct
            manifest = image.get_data(entry.OffsetToData, entry.Size)
            tree = ET.fromstring(manifest)
            verify(tree.find(".//{*}dpiAwareness").text == "PerMonitorV2", "Incorrect DPI awareness")
            level = tree.find(".//{*}requestedExecutionLevel")
            verify(level.attrib["level"] == "asInvoker" and level.attrib["uiAccess"] == "false",
                   "Unexpected privilege requirement")
            print("PASS Embedded dialogs, icon, version, asInvoker and per-monitor v2 manifest")
        print("SHA256", hashlib.sha256(path.read_bytes()).hexdigest())
    finally:
        image.close()


def check_png(path, size):
    raw = path.read_bytes()
    verify(raw.startswith(b"\x89PNG\r\n\x1a\n"), "Incorrect image signature")
    verify(struct.unpack_from(">II", raw, 16) == size, "Unexpected art size")
    pos, image_data, done = 8, bytearray(), False
    while pos + 12 <= len(raw):
        n = struct.unpack_from(">I", raw, pos)[0]
        tag = raw[pos + 4:pos + 8]
        stop = pos + 8 + n
        verify(zlib.crc32(raw[pos + 4:stop]) == struct.unpack_from(">I", raw, stop)[0],
               "Bad PNG chunk CRC")
        verify(tag != b"acTL", "Unexpected animation")
        if tag == b"IDAT":
            image_data.extend(raw[pos + 8:stop])
        pos = stop + 4
        if tag == b"IEND":
            done = True
            break
    verify(done and pos == len(raw) and zlib.decompress(image_data), "Incomplete PNG")
    print(f"PASS {path.name} {size[0]}x{size[1]}, static image and valid chunks")


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("folder", type=Path)
    args = parser.parse_args()
    root = args.folder
    check_exe(root / "Aria.exe", True)
    check_exe(root / "ariactl.exe")
    check_exe(root / "Diagnostics/AriaCheck.exe")
    for name in ("academy", "magic", "clay", "silver"):
        theme = json.loads((root / "themes" / (name + ".json")).read_text(encoding="utf-8"))
        verify(theme["format"] == 1 and len(theme) == 9, "Incomplete theme manifest")
        size = (192, 77) if name in ("academy", "magic") else (768, 308)
        check_png(root / "assets" / (name + ".png"), size)
    for i in range(1, 5):
        check_png(root / "assets" / f"friend{i}.png", (48, 48))
    required = [
        "LICENSE", "README.md", "NOTICE.md", "docs/commands.md", "docs/themes.md",
        "docs/architecture.md", "docs/windows-testing.md", "docs/validation.md", "docs/component-editor.md",
        "third_party/json11/LICENSE.txt", "third_party/runtime/MinGW-w64.txt",
        "third_party/runtime/GCC-Runtime-Exception.txt", "third_party/runtime/GPL-3.txt",
    ]
    for name in required:
        verify((root / name).is_file(), "Missing " + name)
    for path in root.rglob("*"):
        verify(not path.is_symlink(), "Unexpected symbolic link")
        verify(path.name.lower() not in {"packs", "personal", "plan.json", "preferences.json",
               "layout.json", "plan.lock", "layout.lock", ".git", ".env"}, "Unexpected profile or private content")
    print("PASS Four bundled themes, public artwork, instructions, licenses and no profile files")


if __name__ == "__main__":
    main()
