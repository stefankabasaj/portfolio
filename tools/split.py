"""Extract embedded image variables without changing the site's design.

Preserves the existing MD5-based filename scheme for cache compatibility.
The short digest identifies assets, not security-sensitive data.
"""
import argparse
import base64
import hashlib
import re
from pathlib import Path

EXTENSIONS = {"image/webp": "webp", "image/jpeg": "jpg", "image/png": "png",
              "image/gif": "gif", "image/svg+xml": "svg"}
PATTERN = re.compile(r"var ([A-Z][A-Z0-9_]*) = 'data:(image/[a-z+]+);base64,([A-Za-z0-9+/=]+)'")

def build(source: Path, output: Path):
    source = source.resolve()
    output = output.resolve()
    if source in (output / "index.html", output / "files.txt"):
        raise ValueError("Output must not overwrite the master source")
    html = source.read_text(encoding="utf-8")
    assets = {}
    def extract(match):
        name, mime, data = match.groups()
        if mime not in EXTENSIONS:
            raise ValueError(f"Unsupported image MIME: {mime}")
        raw = base64.b64decode(data, validate=True)
        if not raw:
            raise ValueError(f"Empty image: {name}")
        digest = hashlib.md5(raw, usedforsecurity=False).hexdigest()[:8]
        filename = f"img/{name}-{digest}.{EXTENSIONS[mime]}"
        if filename in assets and assets[filename] != raw:
            raise ValueError(f"Asset filename collision: {filename}")
        assets[filename] = raw
        return f"var {name} = '{filename}'"

    result = PATTERN.sub(extract, html)
    for filename, raw in assets.items():
        path = output / filename
        if path.exists() and path.read_bytes() != raw:
            raise ValueError(f"Existing asset differs: {filename}")
    (output / "img").mkdir(parents=True, exist_ok=True)
    for filename, raw in assets.items():
        (output / filename).write_bytes(raw)
    (output / "index.html").write_text(result, encoding="utf-8")
    (output / "files.txt").write_text("\n".join(assets), encoding="utf-8")
    return len(assets), len(result.encode("utf-8"))

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path)
    parser.add_argument("output", type=Path)
    args = parser.parse_args()
    count, size = build(args.source, args.output)
    print(f"{count} files; html {size // 1024} KiB")

if __name__ == "__main__":
    main()
