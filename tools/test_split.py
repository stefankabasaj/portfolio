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
