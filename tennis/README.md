# Stefan Kabasaj — Tennis

A standalone, static athletic portfolio with an editorial court-inspired visual identity. It covers junior competition in Serbia, NCAA Division I tennis at Sacramento State and international coaching experience.

## Preview

From the repository root:

```bash
python3 -m http.server 8000
```

Open http://localhost:8000/tennis/ .

## Engineering notes

- Semantic HTML, responsive CSS and zero client-side JavaScript.
- Self-contained SVG favicon and court illustration; no third-party scripts, tracking, fonts or image dependencies.
- Keyboard-visible focus, skip navigation, labelled landmarks and reduced-motion support.
- Page title, description and Open Graph metadata. Add a canonical URL and social preview image after the production URL is confirmed.
- No form, account, payment or API; contact uses external profile links.
- Static checks run in the repository CI. These are not a complete WCAG, browser or security audit.

## Deployment

This directory is a new implementation, not a recovered copy of the existing tennis site. No custom domain or production deployment has been changed by this commit. Serve this directory with a static host after reviewing the career copy and verifying destination links. Keep existing hosting in place until the new preview has been approved.

```bash
python3 scripts/check_tennis.py
```
