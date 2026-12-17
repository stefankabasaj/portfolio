from pathlib import Path
from tempfile import TemporaryDirectory
import unittest
from performance_budget import largest_images, measure, violations

class BudgetTests(unittest.TestCase):
    def test_payload_measurement(self):
        with TemporaryDirectory() as directory:
            root = Path(directory)
            (root / "index.html").write_bytes(b"abc")
            (root / "img").mkdir()
            (root / "img/a.webp").write_bytes(b"1234")
            (root / "img/b.webp").write_bytes(b"12")
            metrics = measure(root)
            self.assertEqual(metrics["html_bytes"], 3)
            self.assertEqual(metrics["image_total_bytes"], 6)
            self.assertEqual(metrics["image_max_bytes"], 4)
            self.assertEqual(metrics["image_count"], 2)

    def test_budget_boundary(self):
        self.assertEqual(violations({"html_bytes": 10}, {"html_bytes": 10}), [])
        self.assertEqual(len(violations({"html_bytes": 11}, {"html_bytes": 10})), 1)

    def test_largest_images_are_ranked_deterministically(self):
        with TemporaryDirectory() as directory:
            root = Path(directory)
            (root / "img").mkdir()
            (root / "img/b.webp").write_bytes(b"12345")
            (root / "img/a.webp").write_bytes(b"12345")
            (root / "img/c.webp").write_bytes(b"12")
            self.assertEqual(largest_images(root, limit=2), [
                {"path": "img/a.webp", "bytes": 5},
                {"path": "img/b.webp", "bytes": 5},
            ])
