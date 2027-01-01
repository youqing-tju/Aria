"""Time complete Linux CLI list processes with an isolated, synthetic plan."""
import json
import os
import resource
import statistics
import subprocess
import sys
import tempfile
import time


def main():
    def call(*args):
        raw = subprocess.check_output([os.path.abspath(sys.argv[1]), "--data-dir", folder, *args])
        answer = json.loads(raw)
        if answer["ok"] is not True:
            raise RuntimeError(answer)
        return answer

    def cpu():
        r = resource.getrusage(resource.RUSAGE_CHILDREN)
        return r.ru_utime + r.ru_stime

    with tempfile.TemporaryDirectory(prefix="aria-cli-bench-") as folder:
        for n in range(8):
            call("add", "--title", f"Sample {n}", "--day", "2030-12-28")
        start = cpu()
        wall = []
        for _ in range(51):
            t = time.perf_counter_ns()
            response = call("list", "--day", "2030-12-28")
            wall.append((time.perf_counter_ns() - t) / 1_000_000)
            if len(response["tasks"]) != 8:
                raise RuntimeError("Inconsistent read")
        print("Host CLI, 51 new list processes, warm file cache, 8 synthetic tasks.")
        print("Wall includes spawn, plan read, UTF-8 JSON output and client-side parsing.")
        print(f"cli_list_median_ms={statistics.median(wall):.3f} p95_ms={sorted(wall)[48]:.3f}")
        print(f"cli_child_mean_cpu_ms={(cpu() - start) * 1000 / 51:.3f}")


if __name__ == "__main__":
    main()
