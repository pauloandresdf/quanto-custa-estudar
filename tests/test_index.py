import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "scripts"))

from calculate_index import COMPONENTS, HORIZONS, compute_index, load_inputs


class TestIndexCalculation(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.cfg, cls.raw = load_inputs()
        cls.result = compute_index(cls.cfg, cls.raw)

    def test_all_three_profiles_exist_and_weights_sum_to_one(self):
        profiles = self.result["profiles"]
        for expected in ("republica", "familia", "ibge_recife"):
            self.assertIn(expected, profiles)
            w = profiles[expected]["weights"]
            self.assertAlmostEqual(sum(w[c] for c in COMPONENTS), 1.0, places=5)

    def test_base_month_is_100_all_profiles(self):
        base_month = self.cfg["base_month"]
        for pid, prof in self.result["profiles"].items():
            base_row = next(r for r in prof["series"] if r["mes_referencia"] == base_month)
            self.assertAlmostEqual(base_row["indice_geral"], 100.0, places=5, msg=pid)
            for c in COMPONENTS:
                self.assertAlmostEqual(base_row["subindices"][c], 100.0, places=5, msg=pid)

    def test_composite_equals_weighted_sum_every_month_all_profiles(self):
        for pid, prof in self.result["profiles"].items():
            w = prof["weights"]
            for row in prof["series"]:
                expected = sum(w[c] * row["subindices"][c] for c in COMPONENTS)
                self.assertAlmostEqual(
                    row["indice_geral"],
                    expected,
                    places=4,
                    msg=f"Composite mismatch in {pid} {row['mes_referencia']}",
                )

    def test_contributions_sum_to_total_variation_all_profiles_and_horizons(self):
        """Core credibility invariant across all 3 student profiles and all horizons."""
        for pid, prof in self.result["profiles"].items():
            for row in prof["series"]:
                for h in HORIZONS:
                    key = f"{h}m"
                    total_var = row["variacoes_pct"][key]["geral"]
                    contribs = row["contribuicoes_pp"][key]
                    if total_var is None:
                        self.assertIsNone(contribs["total"])
                        continue
                    contrib_sum = sum(contribs[c] for c in COMPONENTS)
                    self.assertAlmostEqual(
                        contrib_sum,
                        total_var,
                        places=4,
                        msg=f"Sum mismatch in {pid} {row['mes_referencia']} ({key})",
                    )
                    self.assertAlmostEqual(
                        contribs["total"],
                        total_var,
                        places=4,
                        msg=f"Total field mismatch in {pid} {row['mes_referencia']} ({key})",
                    )

    def test_series_length_and_outputs(self):
        self.assertGreaterEqual(len(self.result["series"]), 12)
        self.assertTrue((ROOT / "public" / "data" / "index_data.json").exists())
        self.assertTrue((ROOT / "data" / "processed" / "serie_indice.csv").exists())

    def test_custom_weights_recalculate_cleanly(self):
        custom_cfg = {
            **self.cfg,
            "profiles": {
                "custom": {
                    "label": "Custom",
                    "short_label": "Custom",
                    "description": "Custom test",
                    "source_note": "Test",
                    "weights": {"moradia": 0.50, "alimentacao": 0.30, "transporte": 0.20},
                }
            },
            "default_profile": "custom",
        }
        res = compute_index(custom_cfg, self.raw)
        latest = res["latest"]
        c1m = latest["contribuicoes_pp"]["1m"]
        v1m = latest["variacoes_pct"]["1m"]["geral"]
        self.assertAlmostEqual(sum(c1m[c] for c in COMPONENTS), v1m, places=4)


if __name__ == "__main__":
    unittest.main()
