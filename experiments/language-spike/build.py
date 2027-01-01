"""Opt-in Linux build. Nothing here runs as part of an Aria build or release."""

import argparse
import json
import os
from pathlib import Path
import shutil
import subprocess
import tempfile
import time

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
OUT = ROOT / "build" / "language-spike"
TIMINGS = {}


def run(label, args, cwd):
    start = time.perf_counter()
    subprocess.run(args, cwd=cwd, check=True)
    TIMINGS[label] = round(time.perf_counter() - start, 3)
    print(f"{label} wall_s={TIMINGS[label]}", flush=True)


def compiler(name, prefix):
    version = subprocess.check_output([name, "--version"], text=True).splitlines()[0]
    if not version.startswith(prefix):
        raise SystemExit(f"Expected {prefix}, got {version}")
    print(version, flush=True)


def cpp(exe, cxx, extra, folder):
    sources = [ROOT / path for path in ("src/ui/editor.cpp", "src/core/components.cpp",
                                         "src/core/style.cpp", "src/core/model.cpp")]
    run(exe, [cxx, "-std=c++17", "-O3", "-Wall", "-Wextra", "-Wpedantic",
              "-ffunction-sections", "-fdata-sections", "-Wl,--gc-sections",
              "-I" + str(ROOT / "src"), "-I" + str(ROOT / "third_party/json11"),
              HERE / "pool.cpp", *sources, *extra, "-o", OUT / exe], folder)


def windows(folder):
    # The stock Blood Windows linker needs the Microsoft SDK. Keep the generated
    # Windows IR, but target MinGW for object emission and use its UCRT startup.
    cc = os.environ.get("WINCC", "x86_64-w64-mingw32-gcc-posix")
    cxx = os.environ.get("WINCXX", "x86_64-w64-mingw32-g++-posix")
    cpp("cpp-pool.exe", cxx, ["-flto", "-static", "-s", "-Wl,--no-insert-timestamp",
                              "-lole32", "-luuid"], folder)
    run("grace-windows", ["grace", "build", "pool.grace", "--release", "--target",
                          "windows-x64", "-o", OUT / "grace-pool.exe"], folder)
    ir = folder / "ir"
    run("blood-windows-ir", ["blood", "build", "--release", "--offline", "--target",
                              "windows-x64", "--emit", "ir", "-o", ir], folder / "blood")
    run("blood-windows-objects", [os.environ["BLOOD_CC"], "-c", "-O3", "-ffunction-sections",
                                  "-fdata-sections", "-ffp-contract=off", "-Wno-override-module",
                                  "--target=x86_64-w64-windows-gnu", *sorted(ir.glob("*.ll"))], ir)

    def locate(name):
        path = Path(subprocess.check_output([cc, "-print-file-name=" + name], text=True).strip())
        return path.resolve(strict=True).parent

    crt, gcc = locate("crt2.o"), locate("libgcc.a")
    run("blood-windows-link", ["lld-link", "/lldmingw", "/subsystem:console",
                                "/entry:mainCRTStartup", "/out:" + str(OUT / "blood-pool.exe"),
                                f"/libpath:{crt}", f"/libpath:{gcc}", "/stack:8388608",
                                "/opt:ref", "/timestamp:0", crt / "crt2.o", gcc / "crtbegin.o",
                                *sorted(ir.glob("*.o")), "blood0.res", "libmingw32.a",
                                "libgcc.a", "libgcc_eh.a", "libmingwex.a", "libucrt.a",
                                "libkernel32.a", "libsynchronization.a", "libbcrypt.a",
                                "libws2_32.a", "libadvapi32.a", "libshell32.a", "libuser32.a",
                                gcc / "crtend.o"], ir)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--windows", action="store_true", help="Also cross-build three PE consoles")
    options = parser.parse_args()
    os.environ.update(BLOOD_OFFLINE="1", BLOOD_CPU="generic", BLOOD_JOBS="4")
    os.environ.setdefault("BLOOD_CC", "clang-19")
    compiler("blood", "blood 0.0.30 ")
    compiler("grace", "grace 0.5.7 ")
    OUT.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(dir=OUT) as temp:
        folder = Path(temp)
        shutil.copytree(HERE / "blood", folder / "blood")
        shutil.copyfile(HERE / "pool.grace", folder / "pool.grace")
        for step in ("check", "test", "lint"):
            run("blood-" + step, ["blood", step], folder / "blood")
            run("grace-" + step, ["grace", step, "pool.grace"], folder)
        cpp("cpp-pool", os.environ.get("CXX", "g++"), [], folder)
        run("blood-build", ["blood", "build", "--release", "--offline", "-o",
                            OUT / "blood-pool"], folder / "blood")
        run("grace-build", ["grace", "build", "pool.grace", "--release", "-o",
                            OUT / "grace-pool"], folder)
        if options.windows:
            windows(folder)
    (OUT / "build-seconds.json").write_text(json.dumps(TIMINGS, indent=2) + "\n")


if __name__ == "__main__":
    main()
