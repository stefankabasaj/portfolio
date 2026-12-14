# Security policy

This is a public static portfolio. Do not store credentials, private keys or confidential data in this repository. The contact form opens the visitor's email client; it does not submit to a backend.

## Reporting

Please report suspected vulnerabilities privately to the site owner using the contact information on the website. Avoid posting exploitation details in public issues.

## Controls

- Hash-pinned inline scripts; no unsafe-inline or unsafe-eval for JavaScript.
- Restrictive CSP, anti-framing, HSTS and browser permission restrictions.
- Inline CSS and data/blob image resources are retained for the existing animation and gallery.
- CI checks CSP hashes and exercises the site with the production CSP on Chromium.

After editing inline scripts, regenerate the SHA-256 hashes in vercel.json from the final published index.html, including exact whitespace. Run the static and browser tests before deployment. Hosting-level rate limits and account controls are managed separately.
