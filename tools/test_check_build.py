from pathlib import Path
from tempfile import TemporaryDirectory
import unittest
from unittest.mock import patch

import check_build


class BuildCheckTests(unittest.TestCase):
    def test_asset_mismatch_fails(self):
        with TemporaryDirectory() as directory:
            root = Path(directory)
            ref = "img/photo.png"
            html = f'<img src="{ref}">'
            (root / "img").mkdir()
            (root / ref).write_bytes(b"different")
            (root / "index.html").write_text(html, encoding="utf-8")

            def generate(source, out):
                (out / "img").mkdir()
                (out / ref).write_bytes(b"original")
                (out / "index.html").write_text(html, encoding="utf-8")
                (out / "files.txt").write_text(ref, encoding="utf-8")
                return 1, len(html)

            with patch.object(check_build, "ROOT", root), patch.object(check_build, "build", generate):
                with self.assertRaisesRegex(SystemExit, "Asset mismatch"):
                    check_build.main()
                (root / ref).write_bytes(b"original")
                check_build.main()

    def test_invalid_generated_manifest_fails(self):
        with TemporaryDirectory() as directory:
            root = Path(directory)
            ref = "img/photo.png"
            html = f'<img src="{ref}">'
            (root / "index.html").write_text(html, encoding="utf-8")

            def generate(source, out):
                (out / "index.html").write_text(html, encoding="utf-8")
                (out / "files.txt").write_text(ref, encoding="utf-8")
                return 2, len(html)

            with patch.object(check_build, "ROOT", root), patch.object(check_build, "build", generate):
                with self.assertRaisesRegex(SystemExit, "Asset manifest count mismatch"):
                    check_build.main()

    def test_duplicate_manifest_entry_fails(self):
        with TemporaryDirectory() as directory:
            root = Path(directory)
            ref = "img/photo.png"
            html = f'<img src="{ref}">'
            (root / "index.html").write_text(html, encoding="utf-8")

            def generate(source, out):
                (out / "index.html").write_text(html, encoding="utf-8")
                (out / "files.txt").write_text(f"{ref}\n{ref}\n", encoding="utf-8")
                return 1, len(html)

            with patch.object(check_build, "ROOT", root), patch.object(check_build, "build", generate):
                with self.assertRaisesRegex(SystemExit, "Duplicate asset references"):
                    check_build.main()

    def test_missing_published_asset_fails(self):
        with TemporaryDirectory() as directory:
            root = Path(directory)
            ref = "img/photo.png"
            html = f'<img src="{ref}">'
            (root / "index.html").write_text(html, encoding="utf-8")

            def generate(source, out):
                (out / "index.html").write_text(html, encoding="utf-8")
                (out / "files.txt").write_text(ref, encoding="utf-8")
                return 1, len(html)

            with patch.object(check_build, "ROOT", root), patch.object(check_build, "build", generate):
                with self.assertRaisesRegex(SystemExit, "Missing published asset"):
                    check_build.main()

    def test_empty_generation_fails(self):
        with patch.object(check_build, "build", return_value=(0, 0)):
            with self.assertRaisesRegex(SystemExit, "No assets extracted"):
                check_build.main()


if __name__ == "__main__":
    unittest.main()
