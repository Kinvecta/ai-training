"""Check actual GET bodies against the exact files produced by the Pages build."""

import hashlib
import json
import os
import sys
import time
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from urllib.error import URLError
from urllib.request import urlopen


def manifest():
    root = Path("_site")
    return {
        path.relative_to(root).as_posix(): hashlib.sha256(path.read_bytes()).hexdigest()
        for path in sorted(root.rglob("*"))
        if path.is_file()
    }


def verify(base, files):
    def compare(path):
        route = path.removesuffix("index.html")
        try:
            with urlopen(base + route, timeout=30) as response:
                data = response.read()
            if data and hashlib.sha256(data).hexdigest() == files[path]:
                return None
            return f"{path}: unexpected response ({len(data)} bytes)"
        except (OSError, URLError) as error:
            return f"{path}: {error}"

    remaining = list(files)
    if "index.html" not in remaining:
        raise SystemExit("Missing homepage in Pages manifest")
    # Give the deploy time to propagate. Recheck only failed URLs, without
    # a cache-busting query that would hide errors on the public routes.
    for delay in (0, 10, 30, 60):
        time.sleep(delay)
        with ThreadPoolExecutor(max_workers=5) as pool:
            failures = {
                path: error
                for path, error in zip(remaining, pool.map(compare, remaining))
                if error
            }
        print(f"{len(files) - len(failures)}/{len(files)} matching files", flush=True)
        if not failures:
            return
        remaining = list(failures)
        print(*list(failures.values())[:5], sep="\n", flush=True)
    raise SystemExit("\n".join(failures.values()))


if __name__ == "__main__":
    if sys.argv[1:] == ["--manifest"]:
        print(json.dumps(manifest(), separators=(",", ":")))
    else:
        expected = os.getenv("PAGES_HASHES")
        verify(sys.argv[1].rstrip("/") + "/", json.loads(expected) if expected else manifest())
