"""Validate published tennis portfolio assets and metadata."""
from html.parser import HTMLParser
import json
import hashlib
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
        canonical = self.head.links["canonical"][0]
        self.assertEqual(urlsplit(canonical).scheme, "https")
        self.assertEqual(self.head.meta["og:url"], canonical)
        for key in ("description", "og:title", "og:image", "twitter:card"):
            self.assertTrue(self.head.meta.get(key), key)
        sitemap = ET.parse(ROOT / "sitemap.xml")
        self.assertIn(canonical, [n.text for n in sitemap.findall(".//{*}loc")])
        self.assertIn(canonical.rstrip("/") + "/sitemap.xml", (ROOT / "robots.txt").read_text())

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
        refs = set(re.findall(r"static/[0-9a-f]{40}\.(?:woff2|webp|png)", self.html))
        self.assertTrue(refs, "No externalized assets found")
        self.assertNotRegex(self.html, r"data:(?:font/woff2|image/(?:png|webp));base64,")
        for ref in sorted(refs):
            path = ROOT / ref
            self.assertTrue(path.is_file(), ref)
            raw = path.read_bytes()
            header = f"blob {len(raw)}".encode("ascii") + b"\x00"
            self.assertEqual(hashlib.sha1(header + raw, usedforsecurity=False).hexdigest(), path.stem, ref)

    def test_manifest_and_social_image(self):
        manifest = json.loads((ROOT / "site.webmanifest").read_text(encoding="utf-8"))
        for icon in manifest["icons"]:
            self.assertTrue((ROOT / icon["src"]).is_file(), icon["src"])
        self.assertTrue((ROOT / urlsplit(self.head.meta["og:image"]).path.lstrip("/")).is_file())

if __name__ == "__main__":
    unittest.main()
