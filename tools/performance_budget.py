"""Guard against static payload regressions; not a field-performance measurement."""
import gzip
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
LIMITS = {
    "html_bytes": 650_000,
    "image_total_bytes": 3_000_000,
    "image_max_bytes": 180_000,
    "static_non_script_bytes": 700_000,
    "deferred_script_bytes": 1_250_000,
}

def measure(root):
    html = (root / "index.html").read_bytes()
    images = [path for path in (root / "img").rglob("*") if path.is_file()]
    if not images:
        raise ValueError("No image assets found")
    sizes = [path.stat().st_size for path in images]
    static_files = [p for p in (root / "static").rglob("*") if p.is_file()]
    static_sizes = [p.stat().st_size for p in static_files]
    return {
        "html_bytes": len(html),
        "html_gzip_bytes": len(gzip.compress(html, mtime=0)),
        "image_total_bytes": sum(sizes),
        "image_max_bytes": max(sizes),
        "image_count": len(images),
        "static_total_bytes": sum(static_sizes),
        "static_non_script_bytes": sum(p.stat().st_size for p in static_files if p.suffix != ".js"),
        "deferred_script_bytes": sum(p.stat().st_size for p in static_files if p.suffix == ".js"),
        "static_count": len(static_sizes),
    }

def violations(metrics, limits=LIMITS):
    return [f"{name}: {metrics[name]:,} exceeds {limit:,}"
            for name, limit in limits.items() if metrics[name] > limit]

def largest_images(root, limit=10):
    files = [path for path in (root / "img").rglob("*") if path.is_file()]
    ranked = sorted(files, key=lambda path: (-path.stat().st_size, path.as_posix()))
    return [{"path": path.relative_to(root).as_posix(), "bytes": path.stat().st_size}
            for path in ranked[:limit]]


def image_reference_report(root, limit=10):
    """Report literal HTML references; dynamic references may not be detected."""
    html = (root / "index.html").read_bytes()
    files = [path for path in (root / "img").rglob("*") if path.is_file()]
    mentioned = []
    candidates = []
    for path in files:
        relative = path.relative_to(root).as_posix()
        entry = {"path": relative, "bytes": path.stat().st_size}
        if relative.encode("utf-8") in html:
            mentioned.append(entry)
        else:
            candidates.append(entry)
    candidates.sort(key=lambda item: (-item["bytes"], item["path"]))
    return {
        "literal_html_reference_count": len(mentioned),
        "literal_html_reference_bytes": sum(item["bytes"] for item in mentioned),
        "not_literally_referenced_count": len(candidates),
        "not_literally_referenced_bytes": sum(item["bytes"] for item in candidates),
        "largest_review_candidates": candidates[:limit],
        "note": "Candidates may be referenced dynamically or by other files; review before deletion.",
    }


def main():
    metrics = measure(ROOT)
    print(json.dumps({"metrics": metrics, "limits": LIMITS,
                      "largest_images": largest_images(ROOT),
                      "image_references": image_reference_report(ROOT)}, indent=2))
    failures = violations(metrics)
    if failures:
        raise SystemExit("\n".join(failures))

if __name__ == "__main__":
    main()
