"""Check all three executables against independently calculated rectangle edges."""

import argparse
import json
import math
from pathlib import Path
import random
import resource
import statistics
import subprocess
import time

OUT = Path(__file__).resolve().parents[2] / "build" / "language-spike"
SAMPLE = [80, 5480, 3680, 1260, 7, -31, 1000, 0, 2, -1, 0, 2, 1]
LANGUAGES = ("cpp", "blood", "grace")


def expected(a):
    left, top, width, height, grip, dx, dy, global_cards, preset, local, motion, override, n = a
    cards = next(x for x in (local, preset, global_cards) if x >= 0)
    if override >= 0:
        motion = override
    checksum = 0
    for i in range(n):
        h = ("move", "NW", "N", "NE", "E", "SE", "S", "SW", "W")[(grip + i) % 9]
        x, y, right, bottom = left, top, left + width, top + height
        u, v = dx + i % 997, dy - i % 761
        if h == "move":
            x = max(0, min(x + u, 3840 - width))
            y = max(0, min(y + v, 6840 - height))
            right, bottom = x + width, y + height
        if "W" in h:
            x = max(0, min(x + u, right - 1656))
        if "E" in h:
            right = min(3840, max(right + u, x + 1656))
        if "N" in h:
            y = max(0, min(y + v, bottom - 567))
        if "S" in h:
            bottom = min(6840, max(bottom + v, y + 567))
        w, size = right - x, bottom - y
        checksum += x + 3*y + 5*w + 7*size + 11*cards + 13*motion
    return f"{x} {y} {w} {size} {cards} {motion} {checksum}"


def vectors(small):
    yield SAMPLE
    for grip in range(9):
        for dx, dy in [(-9000, 9000), (9000, -9000), (0, 0), (19, -17)]:
            yield [87, 1800, 2195, 1348, grip, dx, dy, 3, -1, -1, 0, -1, 1]
    for n in (1, 10, 762, 1001, 15001):
        yield SAMPLE[:-1] + [n]
    if small:
        return
    rng = random.Random(20270101)
    for _ in range(400):
        w, h = rng.randint(1656, 3840), rng.randint(567, 6840)
        yield [rng.randint(0, 3840-w), rng.randint(0, 6840-h), w, h, rng.randrange(9),
               rng.randint(-4500, 4500), rng.randint(-7500, 7500), rng.randrange(4),
               rng.randint(-1, 3), rng.randint(-1, 3), rng.randrange(4), rng.randint(-1, 3),
               rng.choice((1, 1, 1, 3, 60))]
    for base in range(4):
        for preset in range(-1, 4):
            for local in range(-1, 4):
                yield SAMPLE[:7] + [base, preset, local, (base + 1) % 4, -1, 1]


def invalid():
    yield SAMPLE[1:]
    yield SAMPLE + [0]
    for index, value in [(0, -1), (1, 6000), (2, 1655), (3, 566), (4, 9), (4, -1),
                         (5, "oops"), (6, 10000001), (7, -1), (8, -2), (9, 4), (10, -1),
                         (11, 4), (12, 0), (12, 10000001)]:
        bad = SAMPLE.copy()
        bad[index] = value
        yield bad


def verify(commands, small):
    def check(args, code, output):
        for prefix in commands.values():
            cmd = prefix + list(map(str, args))
            result = subprocess.run(cmd, text=True, capture_output=True, timeout=30)
            if result.returncode != code or result.stdout.strip() != output:
                raise RuntimeError((cmd, code, output, result.returncode, result.stdout, result.stderr))

    good = list(vectors(small))
    bad = list(invalid())
    for row in good:
        check(row, 0, expected(row))
    for row in bad:
        check(row, 2, "")
    print(f"PASS {len(good)} valid + {len(bad)} rejected per implementation, "
          f"{len(commands) * (len(good) + len(bad))} processes", flush=True)


def usage():
    u = resource.getrusage(resource.RUSAGE_CHILDREN)
    return (u.ru_utime + u.ru_stime) * 1000


def measure(command, count, sample_memory=False):
    args = command + list(map(str, SAMPLE[:-1] + [count]))
    peak = 0
    cpu = usage()
    start = time.perf_counter_ns()
    with subprocess.Popen(args, stdout=subprocess.PIPE, text=True) as proc:
        if sample_memory:
            status = Path(f"/proc/{proc.pid}/status")
            while proc.poll() is None:
                try:
                    for line in status.read_text().splitlines():
                        if line.startswith("VmHWM:"):
                            peak = max(peak, int(line.split()[1]))
                except (FileNotFoundError, ProcessLookupError):
                    pass
                if time.perf_counter_ns() - start > 30_000_000_000:
                    proc.kill()
                    raise TimeoutError(command)
                time.sleep(.001)
        output, _ = proc.communicate(timeout=30)
    wall = (time.perf_counter_ns() - start) / 1e6
    cpu = usage() - cpu
    if proc.returncode or (sample_memory and not peak):
        raise RuntimeError((command, proc.returncode, peak))
    return [round(wall, 5), round(cpu, 5), peak], output.strip()


def bench(commands):
    rng = random.Random(314)
    results = {}
    for language, cmd in commands.items():
        results[language] = {"bytes": Path(cmd[0]).stat().st_size}
    for name, count, rounds in (("start", 1, 51), ("burst", 5000000, 11), ("memory", 5000000, 5)):
        first = None
        for _ in range(rounds):
            for lang in rng.sample(LANGUAGES, len(LANGUAGES)):
                record, answer = measure(commands[lang], count, name == "memory")
                if first is None:
                    first = answer
                if first != answer:
                    raise RuntimeError((lang, first, answer))
                results[lang].setdefault(name, []).append(record)
        print(f"{name} iterations={count} rounds={rounds} answer={first}")
    for language, result in results.items():
        print(language, "bytes", result["bytes"])
        for name in ("start", "burst"):
            wall, cpu, _ = zip(*result[name])
            p95 = sorted(wall)[math.ceil(.95 * len(wall)) - 1]
            print(f"{name} median_ms={statistics.median(wall):.4f} p95_ms={p95:.4f} "
                  f"median_cpu_ms={statistics.median(cpu):.4f}")
        print("median_sampled_VmHWM_KiB", statistics.median(row[2] for row in result["memory"]))
    (OUT / "measurements.json").write_text(json.dumps(results, indent=2) + "\n")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument("--wine", metavar="WINE64", help="Smoke-test PE files in a private Wine prefix")
    mode.add_argument("--bench", action="store_true", help="Also collect Linux CPU, wall and memory data")
    flags = parser.parse_args()
    prefix = [flags.wine] if flags.wine else []
    suffix = ".exe" if flags.wine else ""
    commands = {lang: prefix + [str(OUT / (lang + "-pool" + suffix))] for lang in LANGUAGES}
    verify(commands, bool(flags.wine))
    if flags.bench:
        bench(commands)


if __name__ == "__main__":
    main()
