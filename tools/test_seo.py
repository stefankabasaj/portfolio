"""Regression checks for discoverability and contact form bounds."""
from pathlib import Path
from html.parser import HTMLParser
import json
import re
import unittest
import xml.etree.ElementTree as ET
from seo import enhance

ROOT = Path(__file__).resolve().parents[1]

class SeoChecks(unittest.TestCase):
    def test_metadata(self):
        html = (ROOT / "index.html").read_text(encoding="utf-8")
        self.assertEqual(enhance(html), html)
        data = [json.loads(x) for x in re.findall(r'<script type="application/ld\+json">([\s\S]*?)</script>', html)]
        person = next(x for x in data if x.get("@type") == "Person")
        page = next(x for x in data[1]["@graph"] if x["@type"] == "ProfilePage")
        self.assertEqual(page["mainEntity"]["@id"], person["@id"])
        self.assertIn("<title>Stefan Kabasaj | Tennis Player</title>", html)
        self.assertEqual(page["name"], "Stefan Kabasaj | Tennis Player")
        self.assertNotIn("Tennis Player &amp; High-Performance Coach", html)
        self.assertNotIn("Tennis Player &amp; Coach", html)
        for name, limit in (("name", 120), ("email", 254), ("org", 160), ("msg", 2000)):
            self.assertRegex(html, rf'name="{name}"[^>]*maxlength="{limit}"')
        root = ET.parse(ROOT / "sitemap.xml")
        images = root.findall(".//{http://www.google.com/schemas/sitemap-image/1.1}loc")
        self.assertGreaterEqual(len(images), 5)
        for image in images:
            self.assertTrue((ROOT / image.text.split(".app/", 1)[1]).is_file())
