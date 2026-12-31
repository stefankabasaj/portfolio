from pathlib import Path
from tempfile import TemporaryDirectory
import unittest
from performance_budget import image_reference_report, largest_images, measure, violations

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

    def test_reference_report_keeps_all_images_in_budget(self):
        with TemporaryDirectory() as directory:
            root = Path(directory)
            (root / "index.html").write_bytes(b"<img src='/img/a.webp?v=1'>")
            (root / "img").mkdir()
            (root / "img/a.webp").write_bytes(b"123")
            (root / "img/b.webp").write_bytes(b"12345")
            (root / "img/c.webp").write_bytes(b"12345")
            report = image_reference_report(root, limit=1)
            self.assertEqual(report["literal_html_reference_count"], 1)
            self.assertEqual(report["literal_html_reference_bytes"], 3)
            self.assertEqual(report["not_literally_referenced_count"], 2)
            self.assertEqual(report["not_literally_referenced_bytes"], 10)
            self.assertEqual(report["largest_review_candidates"], [
                {"path": "img/b.webp", "bytes": 5},
            ])
            self.assertEqual(measure(root)["image_total_bytes"], 13)
            self.assertTrue(violations(measure(root), {"image_total_bytes": 12}))
