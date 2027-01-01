"""Run only by explicit request. Send a fixed sample city to Open-Meteo."""
import datetime
import subprocess
import sys
import urllib.request


class Direct(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *args):
        raise RuntimeError("Unexpected redirect")


def main():
    print(datetime.datetime.now(datetime.timezone.utc).isoformat(), flush=True)
    opener = urllib.request.build_opener(Direct())
    with subprocess.Popen(
        [sys.argv[1]], stdin=subprocess.PIPE, stdout=subprocess.PIPE, text=True, encoding="utf-8"
    ) as probe:
        try:
            for service, host in [
                ("city", "geocoding-api.open-meteo.com"),
                ("forecast", "api.open-meteo.com"),
            ]:
                kind, path = probe.stdout.readline().strip().split(" ", 1)
                if kind != service or not path.startswith("/v1/"):
                    raise ValueError("Unexpected request")
                url = "https://" + host + path
                req = urllib.request.Request(url, headers={"User-Agent": "AriaWeatherCheck/1.0"})
                with opener.open(req, timeout=12) as res:
                    raw = res.read(131073)
                    print("GET", url, res.status, "bytes", len(raw), flush=True)
                    if res.status != 200 or len(raw) > 131072:
                        raise ValueError("Invalid response size or status")
                    body = raw.decode("utf-8").replace("\r", " ").replace("\n", " ")
                    print(body, file=probe.stdin, flush=True)
            print(probe.stdout.read(), end="")
        finally:
            probe.stdin.close()
    return probe.returncode


if __name__ == "__main__":
    sys.exit(main())
