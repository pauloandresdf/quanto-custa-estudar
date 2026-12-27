import csv
import json
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
RAW_CSV = ROOT / "data" / "raw" / "ibge_ipca_rm_recife.csv"
RAW_JSON = ROOT / "data" / "raw" / "ibge_ipca_rm_recife.json"


class TestRawData(unittest.TestCase):
    def test_files_exist(self):
        self.assertTrue(RAW_CSV.exists(), "Raw CSV must exist")
        self.assertTrue(RAW_JSON.exists(), "Raw JSON must exist")

    def test_minimum_months_and_provenance(self):
        with RAW_CSV.open("r", encoding="utf-8") as f:
            rows = list(csv.DictReader(f))
        self.assertGreaterEqual(len(rows), 12, "Must have at least 12 months of data")
        required_numeric = [
            "ipca_geral",
            "alimentacao",
            "moradia_aluguel",
            "onibus_urbano",
            "gasolina",
            "etanol",
        ]
        for row in rows:
            self.assertTrue(row["mes_referencia"], "mes_referencia required")
            self.assertTrue(row["fonte"], "fonte required")
            self.assertTrue(row["url_fonte"].startswith("https://"), "url_fonte must be https")
            self.assertTrue(row["data_coleta"], "data_coleta required")
            for col in required_numeric:
                val = float(row[col])
                self.assertGreater(val, -50.0)
                self.assertLess(val, 50.0)

    def test_chronological_order_and_uniqueness(self):
        with RAW_JSON.open("r", encoding="utf-8") as f:
            payload = json.load(f)
        months = [r["mes_referencia"] for r in payload["records"]]
        self.assertEqual(months, sorted(set(months)), "Months must be unique and sorted")


if __name__ == "__main__":
    unittest.main()
