"""Extract embedded image variables without changing the site's design.

Preserves the existing MD5-based filename scheme for cache compatibility.
The short digest identifies assets, not security-sensitive data.
"""
import argparse
import base64
import hashlib
import re
from pathlib import Path
from seo import enhance
from finish_build import finalize

EXTENSIONS = {"image/webp": "webp", "image/jpeg": "jpg", "image/png": "png",
              "image/gif": "gif", "image/svg+xml": "svg"}
INLINE_EXTENSIONS = {"font/woff2": "woff2", "image/png": "png", "image/webp": "webp"}
INLINE_PATTERN = re.compile(r"data:(font/woff2|image/(?:png|webp));base64,([A-Za-z0-9+/=]+)")
LAZY_PATTERN = re.compile(r'<script type="text/x-kab-lazy">(.*?)</script>', re.S)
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

    def extract_inline(match):
        mime, data = match.groups()
        raw = base64.b64decode(data, validate=True)
        if not raw:
            raise ValueError("Empty inline asset")
        # Match the Git blob object ID used for content-addressed static files.
        header = f"blob {len(raw)}".encode("ascii") + b"\x00"
        digest = hashlib.sha1(header + raw, usedforsecurity=False).hexdigest()
        filename = f"static/{digest}.{INLINE_EXTENSIONS[mime]}"
        if filename in assets and assets[filename] != raw:
            raise ValueError(f"Asset filename collision: {filename}")
        assets[filename] = raw
        return filename

    result = INLINE_PATTERN.sub(extract_inline, result)

    def extract_lazy(match):
        # Deferred scripts (three.js, 3D bodies) become files loaded only when the 3D scene is needed.
        raw = match.group(1).encode("utf-8")
        header = f"blob {len(raw)}".encode("ascii") + b"\x00"
        digest = hashlib.sha1(header + raw, usedforsecurity=False).hexdigest()
        filename = f"static/{digest}.js"
        assets[filename] = raw
        return f'<script type="text/x-kab-lazy" data-src="{filename}"></script>'

    result = finalize(enhance(LAZY_PATTERN.sub(extract_lazy, result)))
    for filename, raw in assets.items():
        path = output / filename
        if path.exists() and path.read_bytes() != raw:
            raise ValueError(f"Existing asset differs: {filename}")
    output.mkdir(parents=True, exist_ok=True)
    for filename, raw in assets.items():
        path = output / filename
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_bytes(raw)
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
