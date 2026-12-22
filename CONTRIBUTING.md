# Contributing to the tennis portfolio

The site is generated from `source/kabasaj.html`. Make changes there rather than editing the published `index.html` in isolation.

## Development

Create a branch from `main`. Python 3 is required for the asset pipeline; the browser smoke test also requires Playwright.

From the repository root, generate and preview a separate copy:

```bash
python3 tools/split.py source/kabasaj.html out/
python3 -m http.server 8000 --directory out
```

Open http://localhost:8000 and review the affected sections at mobile and desktop widths. Keep the published HTML and generated assets synchronized with the master source when preparing the change.

## Verification

Run the same static checks as GitHub Actions from the repository root:

```bash
python3 tools/check_site.py
python3 -m unittest discover -s tools -p 'test_*.py'
python3 tools/performance_budget.py
python3 tools/check_build.py
```

For changes to scripts, navigation, styling, translations or animations, also run the Chromium smoke test in a Python virtual environment:

```bash
python3 -m venv .venv
source .venv/bin/activate
python -m pip install playwright==1.65.3
python -m playwright install chromium
python tools/browser_smoke.py
```

The browser test serves the published site using its production CSP. Review the diagnostics in `test-artifacts/`. Do not commit virtual environments, preview output or browser artifacts.

## Review checklist

- Preserve the canonical domain and keep SEO metadata, sitemap and manifest consistent.
- Preserve original photography and the intended 3D experience; check mobile and desktop layouts.
- Recalculate CSP hashes for changed inline scripts as described in [SECURITY.md](SECURITY.md).
- Check language selection, navigation, keyboard access and reduced-motion behavior where relevant.
- Keep credentials and confidential material out of the repository; obtain permission before adding third-party media.

Describe the change, affected sections, verification results and any skipped checks in the pull request. Do not treat synthetic browser measurements as production performance data. See the [README](README.md) for the repository layout and deployment details.
