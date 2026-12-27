import json
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA_JSON = ROOT / "public" / "data" / "index_data.json"


class TestBriefingPdfAndCredibility(unittest.TestCase):
    def test_briefing_pdf_exists_and_valid_header(self):
        with DATA_JSON.open("r", encoding="utf-8") as f:
            data = json.load(f)
        latest_month = data["latest"]["mes_referencia"]
        pdf_path = ROOT / "public" / "briefings" / f"briefing-{latest_month}.pdf"
        self.assertTrue(pdf_path.exists(), f"Missing PDF briefing: {pdf_path}")
        raw = pdf_path.read_bytes()
        self.assertTrue(raw.startswith(b"%PDF-1.4"), "PDF must start with %PDF-1.4 header")
        self.assertIn(b"%%EOF", raw, "PDF must end with %%EOF")
        self.assertGreater(len(raw), 1500, "PDF briefing should not be empty")

    def test_no_placeholder_xyz_or_mock_data_in_json(self):
        text = DATA_JSON.read_text(encoding="utf-8")
        self.assertNotIn("[XYZ", text)
        self.assertNotIn("exemplo", text.lower())
        self.assertNotIn("mock", text.lower())


if __name__ == "__main__":
    unittest.main()
