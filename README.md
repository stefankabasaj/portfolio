# Stefan Kabasaj — Tennis Portfolio

**Tennis player · NCAA Division I · Photography**

My personal website brings together competitive tennis and photography. I played NCAA Division I tennis at Sacramento State in 2022, reached No. 2 in Serbia's U18 national ranking and now study Business & Information Technology at the University of Memphis.

**Verified athletic records:** [Sacramento State athlete profile](https://hornetsports.com/sports/mens-tennis/roster/stefan-kabasaj/7564) · [University recruitment announcement](https://hornetsports.com/news/2021/12/9/12_9_2021_541.aspx).

🌐 **Live:** https://stefan-kabasaj.vercel.app

---

## What's inside

- **On Court:** an interactive 3D rally scene built from scratch: serve, return and forehand, with career facts pinned to the player as the point plays out.
- **In Pictures:** a gallery from matches, indoor halls and clay courts, shown in each photo's natural format.
- **Off Court:** photography from the road, a behind-the-lens studio with photoreal rendered camera and laptop, and the work Stefan builds away from tennis.
- **Player stories:** training information and player testimonials.
- Available in **English, Spanish and French**. Responsive from phone to wide desktop.

## Implementation

- A single HTML source file, published as a static site without a frontend framework.
- Custom 3D figures, court scenes and renders.
- Smooth scroll, scroll-driven transitions and one continuous grid across the whole page.
- Search discoverability: consistent page and social metadata, linked Person, WebSite and ProfilePage structured data, crawlable lazy-loaded photo URLs, an image sitemap and robots.txt. The SEO transform in tools/seo.py keeps the master design unchanged.
- Performance-oriented: images are split out and content-hashed, the 3D scene and its external scripts load near the screen, and immutable caching is configured for image assets, fonts and 3D textures. Fonts and renders are externalized without recompression; identical assets share content-addressed filenames. Actual load times depend on the device and network.

## Repository layout

| Path | Purpose |
|---|---|
| `index.html`, `img/`, `static/` | The published site (served by Vercel) |
| `source/kabasaj.html` | Master single-file version, with all images embedded |
| `tools/split.py` | Builds `index.html`, `img/` and `static/` from the master |
| `robots.txt`, `sitemap.xml`, `site.webmanifest`, icons, `og-image.jpg` | SEO, app install and link previews |

## Editing and rebuilding

The master HTML is the source of truth. Edit `source/kabasaj.html` for content and layout changes; `tools/seo.py` applies metadata and form enhancements during generation.

Generate a separate copy for inspection:

```bash
python3 tools/split.py source/kabasaj.html out/
python3 -m http.server 8000 --directory out
```

Inspect the result at http://localhost:8000 before replacing the published files. Keep `index.html` and the generated assets in sync with the master. The build check regenerates the site in a temporary directory and compares its HTML and asset bytes with the published copy.

## Local verification

[![Tennis portfolio checks](https://github.com/stefankabasaj/portfolio/actions/workflows/tennis-ci.yml/badge.svg)](https://github.com/stefankabasaj/portfolio/actions/workflows/tennis-ci.yml)

```bash
python3 tools/check_site.py
python3 tools/check_build.py
python3 tools/performance_budget.py
python3 -m unittest discover -s tools -p 'test_*.py'
python3 -m http.server 8000
```

Open http://localhost:8000. The static checks verify the published HTML, local image references, canonical URL, sitemap and manifest consistency, and the image-size naming convention. CI also checks the asset splitter on synthetic fixtures. The build check verifies generated image bytes and rejects drift between master and published HTML. A separate Chromium job exercises menu and language controls and records screenshots and JavaScript diagnostics. The browser job also records initial and post-interaction lab measurements and fails on uncaught JavaScript errors. Payload budgets prevent unexpected growth in HTML, extracted images, fonts and textures. The measurements come from a controlled browser run, not real-user Core Web Vitals. A full WebGL and accessibility audit remains separate.

**Deploy:** Vercel project `stefan-kabasaj`, branch `main`, static with no build step.

---

© Stefan Kabasaj. All rights reserved. Photos and content may not be reused without permission.
