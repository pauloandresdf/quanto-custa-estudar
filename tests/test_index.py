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

    def test_weights_sum_to_one(self):
        weights = self.cfg["weights"]
        self.assertAlmostEqual(sum(weights[c] for c in COMPONENTS), 1.0, places=9)
        t_weights = self.cfg["transport_subweights"]
        self.assertAlmostEqual(sum(t_weights.values()), 1.0, places=9)

    def test_base_month_is_100(self):
        base_month = self.cfg["base_month"]
        base_row = next(r for r in self.result["series"] if r["mes_referencia"] == base_month)
        self.assertAlmostEqual(base_row["indice_geral"], 100.0, places=6)
        for c in COMPONENTS:
            self.assertAlmostEqual(base_row["subindices"][c], 100.0, places=6)
        self.assertAlmostEqual(base_row["subindices"]["ipca_geral"], 100.0, places=6)

    def test_composite_equals_weighted_sum_every_month(self):
        w = self.cfg["weights"]
        for row in self.result["series"]:
            expected = sum(w[c] * row["subindices"][c] for c in COMPONENTS)
            self.assertAlmostEqual(
                row["indice_geral"],
                expected,
                places=4,
                msg=f"Composite mismatch in {row['mes_referencia']}",
            )

    def test_contributions_sum_to_total_variation_all_horizons(self):
        """Core credibility invariant: sum(contributions_pp) == total variation (%)."""
        for row in self.result["series"]:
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
                    msg=f"Contributions do not sum to total variation in {row['mes_referencia']} ({key})",
                )
                self.assertAlmostEqual(
                    contribs["total"],
                    total_var,
                    places=4,
                    msg=f"Stored total contribution mismatch in {row['mes_referencia']} ({key})",
                )

    def test_series_length_and_outputs(self):
        self.assertGreaterEqual(len(self.result["series"]), 12)
        self.assertTrue((ROOT / "public" / "data" / "index_data.json").exists())
        self.assertTrue((ROOT / "data" / "processed" / "serie_indice.csv").exists())

    def test_custom_weights_recalculate_cleanly(self):
        """Weights are configurable in one place and preserve exact contribution identity."""
        custom_cfg = {
            **self.cfg,
            "weights": {"moradia": 0.50, "alimentacao": 0.30, "transporte": 0.20},
        }
        res = compute_index(custom_cfg, self.raw)
        latest = res["latest"]
        c1m = latest["contribuicoes_pp"]["1m"]
        v1m = latest["variacoes_pct"]["1m"]["geral"]
        self.assertAlmostEqual(sum(c1m[c] for c in COMPONENTS), v1m, places=4)


if __name__ == "__main__":
    unittest.main()
