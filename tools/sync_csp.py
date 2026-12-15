"""Rewrite the script-src hashes in vercel.json so they match the inline scripts in index.html.

Run after every rebuild of index.html; tools/check_site.py fails if they drift.
"""
import base64, hashlib, json, re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def main():
    html = (ROOT / "index.html").read_text()
    hashes = []
    for attrs, body in re.findall(r'<script\b([^>]*)>([\s\S]*?)</script>', html, re.I):
        if body and not re.search(r'\bsrc=', attrs):
            h = "'sha256-" + base64.b64encode(hashlib.sha256(body.encode("utf-8")).digest()).decode("ascii") + "'"
            if h not in hashes:
                hashes.append(h)
    path = ROOT / "vercel.json"
    config = json.loads(path.read_text())
    for rule in config["headers"]:
        for h in rule["headers"]:
            if h["key"] != "Content-Security-Policy":
                continue
            parts = [p.strip() for p in h["value"].split(";")]
            for i, p in enumerate(parts):
                if p.startswith("script-src "):
                    keep = [t for t in p.split()[1:] if not t.startswith("'sha256-")]
                    parts[i] = " ".join(["script-src"] + keep + hashes)
            h["value"] = "; ".join(parts)
    path.write_text(json.dumps(config, indent=2) + "\n")
    print(f"{len(hashes)} inline script hashes")


if __name__ == "__main__":
    main()
