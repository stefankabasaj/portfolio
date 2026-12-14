# Stefan Kabasaj — official website

Professional tennis player and high-performance coach.
Live: https://stefan-kabasaj.vercel.app

## Structure
- `index.html`, `img/` — the published site (what Vercel serves)
- `source/kabasaj.html` — the master single-file version (all images embedded)
- `tools/split.py` — builds `index.html` + `img/` from the master:
  `python3 tools/split.py source/kabasaj.html out/`
- `robots.txt`, `sitemap.xml`, `site.webmanifest`, icons, `og-image.jpg` — SEO and sharing

Deploy: Vercel project `stefan-kabasaj`, branch `kabasaj-site`, no build step.
