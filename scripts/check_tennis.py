"""Dependency-free checks for the standalone tennis portfolio."""
from collections import Counter
from html.parser import HTMLParser
from pathlib import Path
import unittest

ROOT = Path(__file__).resolve().parents[1] / "tennis"

class Page(HTMLParser):
    def __init__(self):
        super().__init__()
        self.ids = []
        self.links = []
        self.assets = []
        self.meta = {}
        self.headings = []
        self.lang = None
        self.scripts = 0

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if a.get("id"):
            self.ids.append(a["id"])
        if tag == "html":
            self.lang = a.get("lang")
        if tag == "a":
            self.links.append(a.get("href", ""))
        if tag == "link" and a.get("href"):
            self.assets.append(a["href"])
        if tag == "meta":
            self.meta[a.get("name", a.get("property"))] = a.get("content")
        if tag in ("h1", "h2", "h3"):
            self.headings.append(tag)
        if tag == "script":
            self.scripts += 1

class TennisChecks(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.page = Page()
        cls.page.feed((ROOT / "index.html").read_text(encoding="utf-8"))
        cls.page.close()

    def test_metadata(self):
        self.assertEqual(self.page.lang, "en")
        for name in ("viewport", "description", "og:title", "og:description"):
            self.assertTrue(self.page.meta.get(name), name)
        self.assertEqual(self.page.headings.count("h1"), 1)

    def test_navigation(self):
        self.assertEqual([i for i, n in Counter(self.page.ids).items() if n > 1], [])
        self.assertIn("#main", self.page.links)
        for link in self.page.links:
            if link.startswith("#"):
                self.assertIn(link[1:], self.page.ids)
            else:
                self.assertTrue(link.startswith("https://"), link)

    def test_local_assets(self):
        self.assertEqual(set(self.page.assets), {"./styles.css", "./favicon.svg"})
        for asset in self.page.assets:
            self.assertTrue((ROOT / asset).is_file(), asset)
        self.assertEqual(self.page.scripts, 0)

if __name__ == "__main__":
    unittest.main()
