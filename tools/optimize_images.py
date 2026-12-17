"""Prepare a reviewable image optimization candidate; do not publish automatically.

Run only in a disposable checkout with Pillow installed. Retains dimensions,
skips animated images and verifies alpha and color profile preservation.
"""
import argparse
import base64
import hashlib
from io import BytesIO
from pathlib import Path
from tempfile import TemporaryDirectory

from PIL import Image

from split import PATTERN, build
from performance_budget import LIMITS, measure, violations
from sync_csp import main as sync_csp


ROOT = Path(__file__).resolve().parents[1]


def filename(name, raw):
    digest = hashlib.md5(raw, usedforsecurity=False).hexdigest()[:8]
    return f"img/{name}-{digest}.webp"


def encode_candidate(raw, quality):
    with Image.open(BytesIO(raw)) as original:
        if getattr(original, "is_animated", False):
            return raw
        original.load()
        if original.mode not in ("RGB", "RGBA"):
            return raw
        alpha = original.getchannel("A").tobytes() if original.mode == "RGBA" else None
        options = {"format": "WEBP", "quality": quality, "method": 6, "exact": True}
        for key in ("icc_profile", "exif", "xmp"):
            if key in original.info:
                options[key] = original.info[key]
        buffer = BytesIO()
        original.save(buffer, **options)
        candidate = buffer.getvalue()
        with Image.open(BytesIO(candidate)) as check:
            check.load()
            if check.size != original.size or check.mode != original.mode:
                return raw
            if alpha is not None and check.getchannel("A").tobytes() != alpha:
                return raw
            if any(check.info.get(k) != original.info.get(k) for k in ("icc_profile", "exif", "xmp")):
                return raw
        return candidate if len(candidate) < len(raw) else raw


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--quality", type=int, default=82)
    args = parser.parse_args()
    if not 78 <= args.quality <= 90:
        parser.error("quality must be between 78 and 90")

    source = ROOT / "source/kabasaj.html"
    html = source.read_text(encoding="utf-8")
    before = measure(ROOT)
    remaining = before["image_total_bytes"]
    target = LIMITS["image_total_bytes"]
    if remaining <= target:
        print("Image budget already satisfied; no candidate needed.")
        return

    replacements = {}
    mapping = {}
    records = []
    for match in PATTERN.finditer(html):
        name, mime, payload = match.groups()
        if mime == "image/webp":
            records.append((len(payload), name, payload))
    for _, name, payload in sorted(records, reverse=True):
        if remaining <= target:
            break
        raw = base64.b64decode(payload, validate=True)
        old_ref = filename(name, raw)
        if old_ref in mapping or len(raw) < 20_000:
            continue
        if not (ROOT / old_ref).is_file() or (ROOT / old_ref).read_bytes() != raw:
            raise SystemExit(f"Master and published asset differ: {old_ref}")
        candidate = encode_candidate(raw, args.quality)
        if len(raw) - len(candidate) < 1024:
            continue
        new_ref = filename(name, candidate)
        replacements[(name, payload)] = base64.b64encode(candidate).decode("ascii")
        mapping[old_ref] = new_ref
        remaining -= len(raw) - len(candidate)
    if remaining > target:
        raise SystemExit(f"Safe quality setting cannot meet budget: {remaining:,} bytes")

    def replace(match):
        name, mime, payload = match.groups()
        encoded = replacements.get((name, payload))
        return match[0] if encoded is None else f"var {name} = 'data:{mime};base64,{encoded}'"

    updated = PATTERN.sub(replace, html)
    with TemporaryDirectory() as temp:
        work = Path(temp)
        master = work / "master.html"
        master.write_text(updated, encoding="utf-8")
        out = work / "generated"
        build(master, out)
        generated = (out / "index.html").read_text(encoding="utf-8")
        generated_refs = set((out / "files.txt").read_text(encoding="utf-8").splitlines())
        for old, new in mapping.items():
            if old in generated or old in generated_refs or new not in generated_refs:
                raise SystemExit(f"Unexpected generated references: {old} -> {new}")
        # Refuse to change or remove unrelated assets.
        for ref in generated_refs:
            if ref not in mapping.values():
                if not (ROOT / ref).is_file() or (ROOT / ref).read_bytes() != (out / ref).read_bytes():
                    raise SystemExit(f"Unrelated asset differs: {ref}")
        if not generated_refs:
            raise SystemExit("Empty generated manifest")

        metadata = {}
        for name in ("sitemap.xml", "site.webmanifest"):
            text = (ROOT / name).read_text(encoding="utf-8")
            for old, new in mapping.items():
                text = text.replace(old, new)
            metadata[name] = text

        source.write_text(updated, encoding="utf-8")
        for new in mapping.values():
            (ROOT / new).write_bytes((out / new).read_bytes())
        for old in mapping:
            (ROOT / old).unlink()
        (ROOT / "index.html").write_text(generated, encoding="utf-8")
        for name, text in metadata.items():
            (ROOT / name).write_text(text, encoding="utf-8")
        sync_csp()

    after = measure(ROOT)
    failures = violations(after)
    if failures:
        raise SystemExit("\n".join(failures))
    print(f"Optimized {len(mapping)} images: {before['image_total_bytes']:,} -> {after['image_total_bytes']:,} bytes.")
    print("Review the visual result and run all site checks before publishing.")


if __name__ == "__main__":
    main()
