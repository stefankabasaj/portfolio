"""Validate the static portfolio without installing dependencies."""
from collections import Counter
from html.parser import HTMLParser
from pathlib import Path
import unittest


ROOT = Path(__file__).resolve().parents[1]


class Page(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.ids = []
        self.fragments = []
        self.links = []
        self.language = None
        self.has_title = False
        self.has_viewport = False
        self.local_assets = []

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if attrs.get("id"):
            self.ids.append(attrs["id"])
        if tag == "html":
            self.language = attrs.get("lang")
        if tag == "title":
            self.has_title = True
        if tag == "meta" and attrs.get("name") == "viewport":
            self.has_viewport = True
        if tag in ("link", "script"):
            asset = attrs.get("href") if tag == "link" else attrs.get("src")
            if asset and asset.startswith("./"):
                self.local_assets.append(asset)
        if tag == "a":
            href = attrs.get("href") or ""
            self.links.append(href)
            if href.startswith("#") and len(href) > 1:
                self.fragments.append(href[1:])


class PortfolioChecks(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.page = Page()
        cls.page.feed((ROOT / "index.html").read_text(encoding="utf-8"))
        cls.page.close()

    def test_document_metadata(self):
        self.assertEqual(self.page.language, "en")
        self.assertTrue(self.page.has_title)
        self.assertTrue(self.page.has_viewport)

    def test_unique_ids(self):
        duplicates = [key for key, count in Counter(self.page.ids).items() if count > 1]
        self.assertEqual(duplicates, [])

    def test_internal_navigation(self):
        self.assertEqual(sorted(set(self.page.fragments) - set(self.page.ids)), [])

    def test_local_assets(self):
        self.assertIn("./styles.css", self.page.local_assets)
        self.assertIn("./site.js", self.page.local_assets)
        for asset in self.page.local_assets:
            self.assertTrue((ROOT / asset).is_file(), asset)

    def test_project_links(self):
        for name in ("Courtly", "White-Cat"):
            self.assertIn("https://github.com/stefankabasaj/" + name, self.page.links)


if __name__ == "__main__":
    unittest.main()
