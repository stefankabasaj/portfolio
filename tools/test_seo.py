"""Regression checks for discoverability and contact form bounds."""
from pathlib import Path
from html.parser import HTMLParser
import json
import re
import unittest
import xml.etree.ElementTree as ET
from seo import enhance, TITLE, DESCRIPTION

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
        self.assertEqual(page["description"], DESCRIPTION)
        self.assertEqual(person["jobTitle"], "Tennis player")
        self.assertEqual(person["description"], "Tennis player from Novi Sad, Serbia. Former member of Sacramento State's NCAA Division I men's tennis team (2022) and winner of multiple Serbian junior singles tournaments.")
        self.assertEqual(person["sameAs"], ["https://hornetsports.com/sports/mens-tennis/roster/stefan-kabasaj/7564"])
        self.assertEqual(person["subjectOf"]["url"], "https://hornetsports.com/news/2021/12/9/12_9_2021_541.aspx")
        self.assertLessEqual(len(DESCRIPTION), 160)
        website = next(x for x in data[1]["@graph"] if x["@type"] == "WebSite")
        self.assertEqual(website["name"], "Stefan Kabasaj")
        self.assertEqual(person["subjectOf"]["datePublished"], "2021-12-09")
        head = html.split("</head>", 1)[0]
        for name in ("twitter:card", "twitter:title", "twitter:description", "twitter:image", "twitter:image:alt"):
            self.assertEqual(len(re.findall(r'<meta name="' + re.escape(name) + r'"', head)), 1, name)
        for key in ("description", "og:description", "twitter:description"):
            self.assertIn(f'{key}" content="{DESCRIPTION}"', head)
        self.assertIn(f'property="og:title" content="{TITLE}"', head)
        self.assertIn(f'name="twitter:title" content="{TITLE}"', head)
        self.assertIn('name="twitter:image" content="https://stefan-kabasaj.vercel.app/og-image.jpg"', head)
        for name, limit in (("name", 120), ("email", 254), ("org", 160), ("msg", 2000)):
            self.assertRegex(html, rf'name="{name}"[^>]*maxlength="{limit}"')
        root = ET.parse(ROOT / "sitemap.xml")
        images = root.findall(".//{http://www.google.com/schemas/sitemap-image/1.1}loc")
        expected = {
            "https://stefan-kabasaj.vercel.app/" + src
            for tag in re.findall(r'<img\b[^>]*>', html, flags=re.I)
            if re.search(r'\balt="[^"]+"', tag)
            for src in re.findall(r'(?:\bsrc|\bdata-dsrc)="(img/[A-Za-z0-9_.-]+)"', tag)
        }
        self.assertGreaterEqual(len(expected), 5)
        self.assertEqual({image.text for image in images}, expected)
        self.assertEqual(len(images), len(expected))
        for image in images:
            self.assertTrue((ROOT / image.text.split(".app/", 1)[1]).is_file())
