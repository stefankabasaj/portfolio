"""Validate published tennis portfolio assets and metadata."""
from html.parser import HTMLParser
import json
import hashlib
import base64
from pathlib import Path
import re
import unittest
from urllib.parse import urlsplit
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]

class Head(HTMLParser):
    def __init__(self):
        super().__init__()
        self.meta = {}
        self.links = {}
        self.lang = None
    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == "html":
            self.lang = attrs.get("lang")
        if tag == "meta":
            self.meta[attrs.get("name", attrs.get("property"))] = attrs.get("content")
        if tag == "link":
            self.links.setdefault(attrs.get("rel"), []).append(attrs.get("href"))

class SiteChecks(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.html = (ROOT / "index.html").read_text(encoding="utf-8")
        cls.head = Head()
        cls.head.feed(cls.html)
        cls.head.close()

    def test_metadata(self):
        self.assertEqual(self.head.lang, "en")
        self.assertEqual(self.head.links.get("canonical"), ["https://www.stefkabasaj.com/"])
        canonical = self.head.links["canonical"][0]
        self.assertEqual(self.head.meta["og:url"], canonical)
        for key in ("description", "og:title", "og:image", "twitter:card"):
            self.assertTrue(self.head.meta.get(key), key)
        sitemap = ET.parse(ROOT / "sitemap.xml")
        self.assertIn(canonical, [n.text for n in sitemap.findall(".//{*}loc")])
        robots_lines = (ROOT / "robots.txt").read_text(encoding="utf-8").splitlines()
        sitemap_directives = [line.split(":", 1)[1].strip() for line in robots_lines
                              if line.lower().startswith("sitemap:")]
        self.assertEqual(sitemap_directives, [canonical.rstrip("/") + "/sitemap.xml"])

    def test_images_exist(self):
        refs = set(re.findall(r"img/[A-Za-z0-9_-]+-[0-9a-f]{8}\.(?:webp|jpg|png|gif|svg)", self.html))
        self.assertTrue(refs, "No extracted images found")
        for ref in sorted(refs):
            path = ROOT / ref
            self.assertTrue(path.is_file(), ref)
            self.assertGreater(path.stat().st_size, 0, ref)
            expected = path.stem.rsplit("-", 1)[1]
            actual = hashlib.md5(path.read_bytes(), usedforsecurity=False).hexdigest()[:8]
            self.assertEqual(actual, expected, ref)

    def test_externalized_assets(self):
        refs = set(re.findall(r"static/[0-9a-f]{40}\.(?:woff2|webp|png|js)", self.html))
        self.assertTrue(refs, "No externalized assets found")
        self.assertNotRegex(self.html, r"data:(?:font/woff2|image/(?:png|webp));base64,")
        for ref in sorted(refs):
            path = ROOT / ref
            self.assertTrue(path.is_file(), ref)
            raw = path.read_bytes()
            header = f"blob {len(raw)}".encode("ascii") + b"\x00"
            self.assertEqual(hashlib.sha1(header + raw, usedforsecurity=False).hexdigest(), path.stem, ref)

    def test_csp_inline_hashes_and_deferred_scripts(self):
        config = json.loads((ROOT / "vercel.json").read_text())
        csp = next(h["value"] for rule in config["headers"] for h in rule["headers"]
                   if h["key"] == "Content-Security-Policy")
        policy = dict(part.strip().split(" ", 1) for part in csp.split(";") if " " in part.strip())
        allowed = set(policy["script-src"].split())
        scripts = re.findall(r'<script\b([^>]*)>([\s\S]*?)</script>', self.html, re.I)
        expected = set()
        for attrs, body in scripts:
            if body and not re.search(r'\bsrc=', attrs):
                digest = base64.b64encode(hashlib.sha256(body.encode("utf-8")).digest()).decode("ascii")
                expected.add("'sha256-" + digest + "'")
        self.assertEqual({x for x in allowed if x.startswith("'sha256-")}, expected)
        self.assertNotIn("'unsafe-inline'", allowed)
        self.assertNotIn("'unsafe-eval'", allowed)
        self.assertIn("'strict-dynamic'", allowed)
        deferred = re.findall(r'type="text/x-kab-lazy" data-src="(static/[0-9a-f]{40}\.js)"', self.html)
        self.assertGreaterEqual(len(deferred), 4)
        for ref in deferred:
            self.assertTrue((ROOT / ref).is_file(), ref)

    def test_manifest_and_social_image(self):
        manifest = json.loads((ROOT / "site.webmanifest").read_text(encoding="utf-8"))
        for icon in manifest["icons"]:
            # Manifest icon URLs may be relative or root-relative.
            src = urlsplit(icon["src"])
            self.assertFalse(src.scheme or src.netloc, icon["src"])
            path = (ROOT / src.path.lstrip("/")).resolve()
            self.assertTrue(path.is_relative_to(ROOT), icon["src"])
            self.assertTrue(path.is_file(), icon["src"])
        self.assertTrue((ROOT / urlsplit(self.head.meta["og:image"]).path.lstrip("/")).is_file())

if __name__ == "__main__":
    unittest.main()
