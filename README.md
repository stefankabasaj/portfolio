# Stefan Kabasaj — Tennis Portfolio

**The official tennis portfolio of Stefan Kabasaj: a 6′5″ professional tennis player and high-performance coach.**

Stefan played four years of NCAA Division I tennis at Sacramento State, reached No. 2 in the U18 national ranking, and has Croatian and Serbian roots. He is now studying Business & Information Technology at the University of Memphis.

This site tells that story the way a match unfolds, through the career on court, the coaching, and the life off it.

🌐 **Live:** https://stefan-kabasaj.vercel.app

---

## What's inside

- **On Court:** an interactive 3D rally scene built from scratch: serve, return and forehand, with career facts pinned to the player as the point plays out.
- **In Pictures:** a gallery from matches, indoor halls and clay courts, shown in each photo's natural format.
- **Off Court:** photography from the road, a behind-the-lens studio with real-time rendered camera and laptop, and the work Stefan builds away from tennis.
- **Coaching:** high-performance sessions and what players say.
- Available in **English, Spanish and French**. Responsive from phone to wide desktop.

## Craft

- A single hand-written HTML file: no framework and no template.
- Original 3D figures, court and renders. Nothing is copied from other sites.
- Smooth scroll, scroll-driven transitions and one continuous grid across the whole page.
- SEO-ready: structured data (Person and WebSite), Open Graph and Twitter cards, a sitemap and robots.txt.
- Fast to load: images are split out and content-hashed, the 3D scene loads only when it's near the screen, and cache headers are set for Vercel.

## Repository layout

| Path | Purpose |
|---|---|
| `index.html`, `img/` | The published site (served by Vercel) |
| `source/kabasaj.html` | Master single-file version, with all images embedded |
| `tools/split.py` | Builds `index.html` and `img/` from the master |
| `robots.txt`, `sitemap.xml`, `site.webmanifest`, icons, `og-image.jpg` | SEO, app install and link previews |

```bash
python3 tools/split.py source/kabasaj.html out/
```

**Deploy:** Vercel project `stefan-kabasaj`, branch `kabasaj-site`, static with no build step.

---

© Stefan Kabasaj. All rights reserved. Photos and content may not be reused without permission.
