"""Check that the master source can reproduce the published image assets."""
from pathlib import Path
from tempfile import TemporaryDirectory
from split import build

ROOT = Path(__file__).resolve().parents[1]

def main():
    with TemporaryDirectory() as directory:
        out = Path(directory)
        count, size = build(ROOT / "source/kabasaj.html", out)
        if count <= 0:
            raise SystemExit("No assets extracted")
        published = (ROOT / "index.html").read_text(encoding="utf-8")
        generated = (out / "index.html").read_text(encoding="utf-8")
        manifest = (out / "files.txt").read_text(encoding="utf-8").splitlines()
        refs = set(manifest)
        if len(refs) != len(manifest):
            raise SystemExit("Duplicate asset references in generated manifest")
        if len(refs) != count:
            raise SystemExit(f"Asset manifest count mismatch: expected {count}, found {len(refs)}")
        for ref in sorted(refs):
            if ref not in generated:
                raise SystemExit(f"Unused generated asset: {ref}")
            if not (ROOT / ref).is_file():
                raise SystemExit(f"Missing published asset: {ref}")
            if (out / ref).read_bytes() != (ROOT / ref).read_bytes():
                raise SystemExit(f"Asset mismatch: {ref}")
        if generated != published:
            raise SystemExit("Published HTML differs from generated master; rebuild and review before committing.")
        else:
            print("Published HTML matches generated master.")
        print(f"Verified {len(refs)} generated assets; generated HTML {size:,} bytes")

if __name__ == "__main__":
    main()
