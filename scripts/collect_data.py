"""Deterministic collector for public Recife cost-of-living series (IBGE SIDRA API).

Fetches official monthly IPCA variation (%) for Região Metropolitana do Recife
(Tabela 7060, Nível Territorial 7, Código 2601) and stores versioned raw JSON
and clean CSV files with source, URL, reference date, and collection date.

Usage:
    python scripts/collect_data.py
"""

from __future__ import annotations

import csv
import json
import sys
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CONFIG_PATH = ROOT / "data" / "config.json"
RAW_DIR = ROOT / "data" / "raw"

ITEMS = {
    "7169": "ipca_geral",
    "7170": "alimentacao",
    "7171": "alimentacao_domicilio",
    "7432": "alimentacao_fora",
    "7448": "moradia_aluguel",
    "7628": "onibus_urbano",
    "7657": "gasolina",
    "7658": "etanol",
}


def load_config() -> dict:
    with CONFIG_PATH.open("r", encoding="utf-8") as f:
        return json.load(f)


def fetch_sidra(api_url: str) -> list[dict]:
    req = urllib.request.Request(
        api_url,
        headers={"User-Agent": "QuantoCustaEstudar-Recife/1.0 (dados-publicos)"},
    )
    with urllib.request.urlopen(req, timeout=30) as resp:
        if resp.status != 200:
            raise RuntimeError(f"SIDRA API returned HTTP {resp.status}")
        payload = json.loads(resp.read().decode("utf-8"))
    if not isinstance(payload, list) or len(payload) < 2:
        raise RuntimeError("Unexpected SIDRA payload format")
    return payload[1:]  # skip header row


def format_month(yyyymm: str) -> str:
    return f"{yyyymm[:4]}-{yyyymm[4:6]}"


def parse_value(raw: str) -> float | None:
    if raw in ("", "...", "-", "X", None):
        return None
    return float(raw)


def main() -> int:
    cfg = load_config()
    src = cfg["sources"]["ibge_sidra_7060"]
    api_url = src["api_url"]
    collected_at = datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    collected_date = collected_at[:10]

    print(f"Fetching IBGE SIDRA Tabela 7060 (RM Recife)...")
    rows = fetch_sidra(api_url)

    by_month: dict[str, dict[str, float | str | None]] = {}
    for row in rows:
        code = str(row.get("D4C", "")).strip()
        if code not in ITEMS:
            continue
        month_code = str(row.get("D3C", "")).strip()
        if len(month_code) != 6:
            continue
        month_iso = format_month(month_code)
        val = parse_value(row.get("V"))
        entry = by_month.setdefault(
            month_iso,
            {
                "mes_referencia": month_iso,
                "mes_label": row.get("D3N", month_iso),
                "regiao": row.get("D1N", "Recife (PE)"),
            },
        )
        entry[ITEMS[code]] = val

    # Keep only months where all core series exist
    core_cols = ["ipca_geral", "alimentacao", "moradia_aluguel", "onibus_urbano", "gasolina", "etanol"]
    sorted_months = sorted(by_month.keys())
    complete_rows = []
    skipped = []
    for m in sorted_months:
        rec = by_month[m]
        if all(rec.get(c) is not None for c in core_cols):
            rec["fonte"] = src["name"]
            rec["url_fonte"] = src["url"]
            rec["url_api"] = api_url
            rec["data_coleta"] = collected_date
            complete_rows.append(rec)
        else:
            skipped.append(m)

    if len(complete_rows) < 12:
        raise RuntimeError(f"Expected >= 12 complete months, got {len(complete_rows)}")

    RAW_DIR.mkdir(parents=True, exist_ok=True)

    raw_json_path = RAW_DIR / "ibge_ipca_rm_recife.json"
    with raw_json_path.open("w", encoding="utf-8") as f:
        json.dump(
            {
                "metadata": {
                    "source": src["name"],
                    "url": src["url"],
                    "api_url": api_url,
                    "region": cfg["region"],
                    "collected_at_utc": collected_at,
                    "collected_date": collected_date,
                    "months_count": len(complete_rows),
                    "first_month": complete_rows[0]["mes_referencia"],
                    "last_month": complete_rows[-1]["mes_referencia"],
                    "skipped_incomplete_months": skipped,
                },
                "records": complete_rows,
            },
            f,
            ensure_ascii=False,
            indent=2,
        )

    csv_path = RAW_DIR / "ibge_ipca_rm_recife.csv"
    fieldnames = [
        "mes_referencia",
        "mes_label",
        "regiao",
        "ipca_geral",
        "alimentacao",
        "alimentacao_domicilio",
        "alimentacao_fora",
        "moradia_aluguel",
        "onibus_urbano",
        "gasolina",
        "etanol",
        "fonte",
        "url_fonte",
        "data_coleta",
    ]
    with csv_path.open("w", encoding="utf-8", newline="") as f:
        writer = csv.DictWriter(f, fieldnames=fieldnames, extrasaction="ignore")
        writer.writeheader()
        for r in complete_rows:
            writer.writerow(r)

    print(
        f"Saved {len(complete_rows)} months ({complete_rows[0]['mes_referencia']} -> "
        f"{complete_rows[-1]['mes_referencia']}) to {raw_json_path.relative_to(ROOT)} and {csv_path.relative_to(ROOT)}"
    )
    if skipped:
        print(f"Skipped incomplete months: {skipped}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
