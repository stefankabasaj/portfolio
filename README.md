# Stefan Kabasaj — Portfolio

Personal website for my software projects, experience and education.

[Visit stefankabasaj.me](https://stefankabasaj.me)

The site uses HTML, CSS and JavaScript without a frontend framework or build step. My GitHub profile is maintained separately in [stefankabasaj](https://github.com/stefankabasaj/stefankabasaj).

## Local preview

```bash
python3 -m http.server 8000
```

Open http://localhost:8000.

## Structure

| File | Purpose |
| --- | --- |
| `index.html` | Page content and markup |
| `styles.css` | Layout, visual styles and responsive rules |
| `site.js` | Navigation, animations and interactive behavior |
| `scripts/check_site.py` | Static document and navigation checks |
| `scripts/browser_smoke.py` | Desktop and mobile Chromium checks |

## Checks

```bash
python3 scripts/check_site.py
node --check site.js
```

The checks verify metadata, unique IDs, internal navigation, project links and JavaScript syntax. The Chromium smoke test checks desktop navigation, mobile menu controls and project links at two viewport sizes. It runs with reduced motion enabled. These checks are not a full accessibility audit. See [GitHub Actions](https://github.com/stefankabasaj/portfolio/actions) for the latest results.

## Selected work

- [Courtly](https://github.com/stefankabasaj/Courtly) — tennis booking API.
- [White Cat OS](https://github.com/stefankabasaj/White-Cat) — business management application.
