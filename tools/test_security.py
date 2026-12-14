"""Prevent accidental weakening or drift in the static site's CSP."""
import base64
import hashlib
from html.parser import HTMLParser
import json
from pathlib import Path
import unittest

ROOT = Path(__file__).resolve().parents[1]

class Scripts(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=False)
        self.active = False
        self.blocks = []
        self.handlers = []
        self.external = []
        self.deferred = []

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        self.handlers.extend(name for name in attrs if name.startswith("on"))
        if tag == "script":
            self.active = True
            self.blocks.append("")
            if attrs.get("src"):
                self.external.append(attrs["src"])
            if attrs.get("type") == "text/x-kab-lazy":
                self.deferred.append(attrs.get("data-src", ""))

    def handle_data(self, data):
        if self.active:
            self.blocks[-1] += data

    def handle_endtag(self, tag):
        if tag == "script":
            self.active = False

class SecurityChecks(unittest.TestCase):
    def test_policy(self):
        config = json.loads((ROOT / "vercel.json").read_text())
        headers = {h["key"].lower(): h["value"] for rule in config["headers"]
                   if rule["source"] == "/(.*)" for h in rule["headers"]}
        policy = dict((p.split()[0], p.split()[1:]) for p in
                      headers["content-security-policy"].split(";") if p.strip())
        parser = Scripts()
        parser.feed((ROOT / "index.html").read_text(encoding="utf-8"))
        parser.close()
        expected = {"'sha256-" + base64.b64encode(hashlib.sha256(
            block.encode("utf-8")).digest()).decode("ascii") + "'" for block in parser.blocks if block}
        self.assertTrue(expected)
        self.assertEqual(set(policy["script-src"]), expected | {"'self'", "'strict-dynamic'"},
                         "Inline script changed: regenerate CSP hashes")
        self.assertFalse(parser.handlers)
        self.assertFalse(parser.external)
        self.assertGreaterEqual(len(parser.deferred), 4)
        for src in parser.deferred:
            self.assertRegex(src, r"^static/[0-9a-f]{40}\.js$")
            self.assertTrue((ROOT / src).is_file(), src)
        self.assertEqual(len(parser.deferred), len(set(parser.deferred)))
        for directive in ("default-src", "script-src-attr", "object-src", "base-uri",
                          "frame-src", "frame-ancestors", "form-action", "worker-src"):
            self.assertEqual(policy[directive], ["'none'"])
        self.assertEqual(headers["x-frame-options"], "DENY")
        self.assertEqual(headers["x-content-type-options"], "nosniff")
        self.assertIn("max-age=31536000", headers["strict-transport-security"])

if __name__ == "__main__":
    unittest.main()
