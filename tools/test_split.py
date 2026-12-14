import base64
from pathlib import Path
from tempfile import TemporaryDirectory
import unittest
from split import build

class SplitTests(unittest.TestCase):
    def test_deterministic_and_preserves_other_markup(self):
        with TemporaryDirectory() as directory:
            root = Path(directory)
            source = root / "master.html"
            payload = base64.b64encode(b"fixture-image").decode("ascii")
            source.write_text(f"<p>Keep me</p><script>var PHOTO = 'data:image/png;base64,{payload}'</script>")
            out = root / "out"
            self.assertEqual(build(source, out)[0], 1)
            generated = (out / "index.html").read_text()
            name = (out / "files.txt").read_text()
            self.assertIn("<p>Keep me</p>", generated)
            self.assertIn(name, generated)
            self.assertEqual((out / name).read_bytes(), b"fixture-image")
            build(source, out)
            self.assertEqual((out / "index.html").read_text(), generated)

    def test_externalizes_and_deduplicates_inline_assets(self):
        with TemporaryDirectory() as directory:
            root = Path(directory)
            source = root / "master.html"
            data = base64.b64encode(b"fixture-font").decode("ascii")
            uri = f"data:font/woff2;base64,{data}"
            source.write_text(f"<style>a{{src:url({uri})}} b{{src:url({uri})}}</style>")
            out = root / "out"
            self.assertEqual(build(source, out)[0], 1)
            ref = (out / "files.txt").read_text()
            self.assertTrue(ref.startswith("static/"))
            self.assertTrue(ref.endswith(".woff2"))
            self.assertEqual((out / ref).read_bytes(), b"fixture-font")
            self.assertEqual((out / "index.html").read_text().count(ref), 2)
            self.assertNotIn(uri, (out / "index.html").read_text())

    def test_externalizes_lazy_scripts(self):
        with TemporaryDirectory() as directory:
            root = Path(directory)
            source = root / "master.html"
            source.write_text('<script type="text/x-kab-lazy">var A = 1;</script><script>var B = 2;</script>')
            out = root / "out"
            self.assertEqual(build(source, out)[0], 1)
            ref = (out / "files.txt").read_text()
            self.assertTrue(ref.endswith(".js"))
            self.assertEqual((out / ref).read_text(), "var A = 1;")
            html = (out / "index.html").read_text()
            self.assertIn(f'data-src="{ref}"', html)
            self.assertIn("var B = 2;", html)

    def test_rejects_invalid_base64(self):
        with TemporaryDirectory() as directory:
            root = Path(directory)
            source = root / "master.html"
            source.write_text("var IMG = 'data:image/png;base64,A'")
            with self.assertRaises(ValueError):
                build(source, root / "out")
            self.assertFalse((root / "out").exists())

    def test_rejects_overwriting_master(self):
        with TemporaryDirectory() as directory:
            root = Path(directory)
            source = root / "index.html"
            source.write_text("master")
            with self.assertRaises(ValueError):
                build(source, root)

if __name__ == "__main__":
    unittest.main()
