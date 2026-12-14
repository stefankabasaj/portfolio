"""Check that the master source can reproduce the published image assets."""
from pathlib import Path
from tempfile import TemporaryDirectory
from split import build
import re

ROOT = Path(__file__).resolve().parents[1]

def main():
    with TemporaryDirectory() as directory:
        out = Path(directory)
        count, size = build(ROOT / "source/kabasaj.html", out)
        assert count > 0, "No assets extracted"
        published = (ROOT / "index.html").read_text(encoding="utf-8")
        generated = (out / "index.html").read_text(encoding="utf-8")
        refs = set(re.findall(r"img/[A-Za-z0-9_-]+-[0-9a-f]{8}\.(?:webp|jpg|png|gif|svg)", generated))
        for ref in refs:
            assert (ROOT / ref).is_file(), f"Missing published asset: {ref}"
            assert (out / ref).read_bytes() == (ROOT / ref).read_bytes(), f"Asset mismatch: {ref}"
        if generated != published:
            raise SystemExit("Published HTML differs from generated master; rebuild and review before committing.")
        else:
            print("Published HTML matches generated master.")
        print(f"Verified {len(refs)} generated assets; generated HTML {size:,} bytes")

if __name__ == "__main__":
    main()
