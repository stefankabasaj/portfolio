"""Own address for each page of the site, plus the sitemap.

The site is one page whose sections open as #on, #off and #contact. Search engines ignore the part after #,
so each section also gets a real address (/on-court, /off-court, /contact): the same page with its own title,
description, canonical link and breadcrumb. A small script at the top of the page turns that address into the
matching #section, so the visitor sees exactly the same site.

Usage: python3 tools/pages.py   (after index.html is built)
"""
import datetime
import html as htmllib
import json
import re
from pathlib import Path

from seo import SITE

ROOT = Path(__file__).resolve().parents[1]

PAGES = [
    # slug, page id, title, description
    ("on-court", "page-on",
     "On Court — Results, College Tennis & Coaching | Stefan Kabasaj",
     "Stefan Kabasaj on court: junior results in Serbia, NCAA Division I college tennis in the US, "
     "and the players he coaches and travels with on tour."),
    ("off-court", "page-off",
     "Off Court — Photography & Projects | Stefan Kabasaj",
     "Stefan Kabasaj off court: a look beyond the results, the photographs, projects and places "
     "behind the tennis player."),
    ("contact", "page-contact",
     "Contact | Stefan Kabasaj — Coaching & Hitting Partner",
     "Get in touch with Stefan Kabasaj about private coaching, hitting partner work, tournament travel "
     "(ATP / ITF), college tennis or media."),
]


def _attr(text):
    return htmllib.escape(text, quote=True)


def page_html(index, slug, title, description):
    url = SITE + slug
    out = re.sub(r"<title>[^<]*</title>", "<title>" + htmllib.escape(title, quote=False) + "</title>", index, count=1)
    for pattern, value in (
        (r'(<meta name="description" content=")[^"]*(")', description),
        (r'(<meta property="og:description" content=")[^"]*(")', description),
        (r'(<meta name="twitter:description" content=")[^"]*(")', description),
        (r'(<meta property="og:title" content=")[^"]*(")', title),
        (r'(<meta name="twitter:title" content=")[^"]*(")', title),
        (r'(<link rel="canonical" href=")[^"]*(")', url),
        (r'(<meta property="og:url" content=")[^"]*(")', url),
    ):
        out, n = re.subn(pattern, lambda m, v=value: m[1] + _attr(v) + m[2], out, count=1)
        if n != 1:
            raise ValueError(f"{slug}: head tag not found: {pattern}")
    name = title.split(" — ")[0].split(" | ")[0]
    node = {
        "@context": "https://schema.org",
        "@type": "WebPage",
        "@id": url + "#webpage",
        "url": url,
        "name": title,
        "description": description,
        "inLanguage": "en",
        "isPartOf": {"@id": SITE + "#website"},
        "about": {"@id": SITE + "#person"},
        "breadcrumb": {
            "@type": "BreadcrumbList",
            "itemListElement": [
                {"@type": "ListItem", "position": 1, "name": "Stefan Kabasaj", "item": SITE},
                {"@type": "ListItem", "position": 2, "name": name, "item": url},
            ],
        },
    }
    block = '<script type="application/ld+json">' + json.dumps(node, ensure_ascii=False, separators=(",", ":")) + "</script>\n"
    return out.replace("</head>", block + "</head>", 1)


def sitemap(index, today):
    """Each image is listed once, under the page where it is shown."""
    bounds = []
    for slug, pid, _, _ in PAGES:
        start = index.find(f'<div id="{pid}"')
        if start < 0:
            raise ValueError(f"missing {pid}")
        bounds.append((start, slug))
    bounds.sort()
    seen, per = set(), {"": []}
    for slug, *_ in PAGES:
        per[slug] = []
    for match in re.finditer(r"<img\b[^>]*>", index, flags=re.I):
        tag = match[0]
        if not re.search(r'\balt="[^"]+"', tag):
            continue
        slug = ""
        for start, s in bounds:
            if match.start() >= start:
                slug = s
        for src in re.findall(r'(?:\bsrc|\bdata-dsrc)="(img/[A-Za-z0-9_.-]+)"', tag):
            if src not in seen:
                seen.add(src)
                per[slug].append(src)
    lines = ['<?xml version="1.0" encoding="UTF-8"?>',
             '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" '
             'xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">']
    for slug in [""] + [p[0] for p in PAGES]:
        lines.append("  <url>")
        lines.append(f"    <loc>{SITE}{slug}</loc>")
        lines.append(f"    <lastmod>{today}</lastmod>")
        for src in sorted(per[slug]):
            lines.append(f"    <image:image><image:loc>{SITE}{src}</image:loc></image:image>")
        lines.append("  </url>")
    lines.append("</urlset>")
    return "\n".join(lines) + "\n"


def main():
    index = (ROOT / "index.html").read_text(encoding="utf-8")
    for slug, _, title, description in PAGES:
        (ROOT / f"{slug}.html").write_text(page_html(index, slug, title, description), encoding="utf-8")
    old = (ROOT / "sitemap.xml").read_text(encoding="utf-8") if (ROOT / "sitemap.xml").exists() else ""
    today = datetime.date.today().isoformat()
    new = sitemap(index, today)
    # keep the old date when nothing else changed, so the sitemap does not churn on every build
    m = re.search(r"<lastmod>([^<]+)</lastmod>", old)
    if m and sitemap(index, m[1]) == old:
        new = old
    (ROOT / "sitemap.xml").write_text(new, encoding="utf-8")
    print(f"{len(PAGES)} pages + sitemap")


if __name__ == "__main__":
    main()
