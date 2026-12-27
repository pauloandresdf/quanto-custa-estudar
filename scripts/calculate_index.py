"""Deterministic Laspeyres-type index engine for Quanto Custa Estudar? (Recife).

Computes base-100 subindices, composite student cost-of-living index, 1/3/6/12m
variations, and exact percentage-point contributions across all configured
student profiles (República/Aluguel, Com a família, Referência IBGE RM Recife).

Usage:
    python scripts/calculate_index.py
"""

from __future__ import annotations

import csv
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CONFIG_PATH = ROOT / "data" / "config.json"
RAW_JSON_PATH = ROOT / "data" / "raw" / "ibge_ipca_rm_recife.json"
PROCESSED_DIR = ROOT / "data" / "processed"
PUBLIC_DATA_DIR = ROOT / "public" / "data"

COMPONENTS = ("moradia", "alimentacao", "transporte")
HORIZONS = (1, 3, 6, 12)


def load_inputs() -> tuple[dict, dict]:
    with CONFIG_PATH.open("r", encoding="utf-8") as f:
        cfg = json.load(f)
    with RAW_JSON_PATH.open("r", encoding="utf-8") as f:
        raw = json.load(f)
    return cfg, raw


def chain_subindex(monthly_pcts: list[float], base_idx: int) -> list[float]:
    n = len(monthly_pcts)
    vals = [0.0] * n
    vals[base_idx] = 100.0
    for i in range(base_idx + 1, n):
        vals[i] = vals[i - 1] * (1.0 + monthly_pcts[i] / 100.0)
    for i in range(base_idx - 1, -1, -1):
        vals[i] = vals[i + 1] / (1.0 + monthly_pcts[i + 1] / 100.0)
    return vals


def build_profile_series(
    records: list[dict],
    weights: dict[str, float],
    sub_lists: dict[str, list[float]],
) -> tuple[list[dict], dict]:
    w_sum = sum(weights[c] for c in COMPONENTS)
    if abs(w_sum - 1.0) > 1e-6:
        raise ValueError(f"Profile weights must sum to 1.0, got {w_sum}")

    composite = [
        weights["moradia"] * sub_lists["moradia"][i]
        + weights["alimentacao"] * sub_lists["alimentacao"][i]
        + weights["transporte"] * sub_lists["transporte"][i]
        for i in range(len(records))
    ]

    series = []
    for i, rec in enumerate(records):
        sub = {c: sub_lists[c][i] for c in COMPONENTS}
        variations: dict[str, dict[str, float | None]] = {}
        contributions_pp: dict[str, dict[str, float | None]] = {}

        for h in HORIZONS:
            key = f"{h}m"
            if i >= h:
                prev_idx = composite[i - h]
                prev_sub = {c: sub_lists[c][i - h] for c in COMPONENTS}
                total_var = (composite[i] / prev_idx - 1.0) * 100.0
                ipca_var = (sub_lists["ipca_geral"][i] / sub_lists["ipca_geral"][i - h] - 1.0) * 100.0
                comp_vars = {c: (sub[c] / prev_sub[c] - 1.0) * 100.0 for c in COMPONENTS}
                contribs = {
                    c: (weights[c] * (sub[c] - prev_sub[c]) / prev_idx) * 100.0
                    for c in COMPONENTS
                }
                variations[key] = {
                    "geral": round(total_var, 6),
                    "moradia": round(comp_vars["moradia"], 6),
                    "alimentacao": round(comp_vars["alimentacao"], 6),
                    "transporte": round(comp_vars["transporte"], 6),
                    "ipca_geral": round(ipca_var, 6),
                }
                contributions_pp[key] = {
                    "moradia": round(contribs["moradia"], 6),
                    "alimentacao": round(contribs["alimentacao"], 6),
                    "transporte": round(contribs["transporte"], 6),
                    "total": round(sum(contribs.values()), 6),
                }
            else:
                variations[key] = {
                    "geral": None,
                    "moradia": None,
                    "alimentacao": None,
                    "transporte": None,
                    "ipca_geral": None,
                }
                contributions_pp[key] = {
                    "moradia": None,
                    "alimentacao": None,
                    "transporte": None,
                    "total": None,
                }

        series.append(
            {
                "mes_referencia": rec["mes_referencia"],
                "mes_label": rec["mes_label"],
                "indice_geral": round(composite[i], 6),
                "subindices": {
                    "moradia": round(sub_lists["moradia"][i], 6),
                    "alimentacao": round(sub_lists["alimentacao"][i], 6),
                    "transporte": round(sub_lists["transporte"][i], 6),
                    "ipca_geral": round(sub_lists["ipca_geral"][i], 6),
                    "onibus_urbano": round(sub_lists["onibus_urbano"][i], 6),
                    "gasolina": round(sub_lists["gasolina"][i], 6),
                    "etanol": round(sub_lists["etanol"][i], 6),
                    "alimentacao_domicilio": round(sub_lists["alimentacao_domicilio"][i], 6),
                    "alimentacao_fora": round(sub_lists["alimentacao_fora"][i], 6),
                },
                "variacoes_pct": variations,
                "contribuicoes_pp": contributions_pp,
                "raw_monthly_pct": {
                    "ipca_geral": float(rec["ipca_geral"]),
                    "moradia_aluguel": float(rec["moradia_aluguel"]),
                    "alimentacao": float(rec["alimentacao"]),
                    "alimentacao_domicilio": float(rec["alimentacao_domicilio"]),
                    "alimentacao_fora": float(rec["alimentacao_fora"]),
                    "onibus_urbano": float(rec["onibus_urbano"]),
                    "gasolina": float(rec["gasolina"]),
                    "etanol": float(rec["etanol"]),
                },
                "proveniencia": {
                    "fonte": rec["fonte"],
                    "url_fonte": rec["url_fonte"],
                    "data_coleta": rec["data_coleta"],
                },
            }
        )

    latest = series[-1]
    latest_1m_contribs = latest["contribuicoes_pp"]["1m"]
    top_abs = max(COMPONENTS, key=lambda c: abs(latest_1m_contribs[c] or 0.0))
    top_pos = max(
        COMPONENTS,
        key=lambda c: latest_1m_contribs[c] if latest_1m_contribs[c] is not None else -999.0,
    )
    latest_summary = {
        "mes_referencia": latest["mes_referencia"],
        "mes_label": latest["mes_label"],
        "indice_geral": latest["indice_geral"],
        "subindices": latest["subindices"],
        "variacoes_pct": latest["variacoes_pct"],
        "contribuicoes_pp": latest["contribuicoes_pp"],
        "top_contributor_abs_1m": top_abs,
        "top_contributor_pos_1m": top_pos,
    }
    return series, latest_summary


def compute_index(cfg: dict, raw: dict) -> dict:
    t_weights = cfg["transport_subweights"]
    if abs(sum(t_weights.values()) - 1.0) > 1e-9:
        raise ValueError("Transport subweights must sum to 1.0")

    records = sorted(raw["records"], key=lambda r: r["mes_referencia"])
    months = [r["mes_referencia"] for r in records]
    base_month = cfg["base_month"]
    if base_month not in months:
        raise ValueError(f"Configured base_month {base_month} not found in raw data")
    base_idx = months.index(base_month)

    s_onibus = chain_subindex([float(r["onibus_urbano"]) for r in records], base_idx)
    s_gasolina = chain_subindex([float(r["gasolina"]) for r in records], base_idx)
    s_etanol = chain_subindex([float(r["etanol"]) for r in records], base_idx)
    s_transporte = [
        t_weights["onibus_urbano"] * s_onibus[i]
        + t_weights["gasolina"] * s_gasolina[i]
        + t_weights["etanol"] * s_etanol[i]
        for i in range(len(records))
    ]

    sub_lists = {
        "moradia": chain_subindex([float(r["moradia_aluguel"]) for r in records], base_idx),
        "alimentacao": chain_subindex([float(r["alimentacao"]) for r in records], base_idx),
        "transporte": s_transporte,
        "ipca_geral": chain_subindex([float(r["ipca_geral"]) for r in records], base_idx),
        "onibus_urbano": s_onibus,
        "gasolina": s_gasolina,
        "etanol": s_etanol,
        "alimentacao_domicilio": chain_subindex(
            [float(r["alimentacao_domicilio"]) for r in records], base_idx
        ),
        "alimentacao_fora": chain_subindex(
            [float(r["alimentacao_fora"]) for r in records], base_idx
        ),
    }

    official_weights_info = raw.get("official_weights_rm_recife", {})
    profiles_cfg = cfg.get("profiles") or {
        "republica": {
            "label": "Mora fora / República",
            "short_label": "República / Aluguel",
            "description": "Cesta padrão configurada em data/config.json.",
            "source_note": "Pesos configuráveis em data/config.json.",
            "weights": cfg["weights"],
        }
    }

    profiles_out: dict[str, dict] = {}
    for pid, pcfg in profiles_cfg.items():
        if pcfg["weights"] == "auto_ibge_rm_recife":
            p_weights = official_weights_info["normalized_weights"]
        else:
            p_weights = pcfg["weights"]
        p_series, p_latest = build_profile_series(records, p_weights, sub_lists)
        profiles_out[pid] = {
            "id": pid,
            "label": pcfg["label"],
            "short_label": pcfg["short_label"],
            "description": pcfg["description"],
            "source_note": pcfg["source_note"],
            "weights": p_weights,
            "latest": p_latest,
            "series": p_series,
        }

    default_pid = cfg.get("default_profile", "republica")
    if default_pid not in profiles_out:
        default_pid = next(iter(profiles_out.keys()))
    default_prof = profiles_out[default_pid]

    return {
        "metadata": {
            "project": cfg["project"],
            "region": cfg["region"]["name"],
            "base_month": base_month,
            "default_profile": default_pid,
            "months_count": len(default_prof["series"]),
            "first_month": default_prof["series"][0]["mes_referencia"],
            "last_month": default_prof["latest"]["mes_referencia"],
            "last_month_label": default_prof["latest"]["mes_label"],
            "collected_at_utc": raw["metadata"]["collected_at_utc"],
            "collected_date": raw["metadata"]["collected_date"],
        },
        "config": {
            "weights": default_prof["weights"],
            "transport_subweights": t_weights,
            "simulator_defaults": cfg["simulator_defaults"],
            "analytics": cfg.get("analytics", {}),
            "official_weights_rm_recife": official_weights_info,
        },
        "latest": default_prof["latest"],
        "profiles": profiles_out,
        "sources": cfg["sources"],
        "revisions": [
            {
                "version": "1.1.0",
                "date": raw["metadata"]["collected_date"],
                "description": (
                    "Adição de 3 perfis selecionáveis (República/Aluguel, Mora com a família e "
                    "Referência Oficial IBGE RM Recife via SIDRA v/66) dispensando dependência "
                    "de coleta primária em campo, além de instrumentação de medição de impacto."
                ),
            },
            {
                "version": "1.0.0",
                "date": raw["metadata"]["collected_date"],
                "description": (
                    "Lançamento da série inicial (36 meses: "
                    f"{default_prof['series'][0]['mes_referencia']} a "
                    f"{default_prof['latest']['mes_referencia']}) com dados oficiais "
                    "IBGE/IPCA RM Recife (Tabela SIDRA 7060), base 2024-01 = 100."
                ),
            },
        ],
        "series": default_prof["series"],
    }


def write_outputs(result: dict) -> None:
    PROCESSED_DIR.mkdir(parents=True, exist_ok=True)
    PUBLIC_DATA_DIR.mkdir(parents=True, exist_ok=True)

    json_path = PUBLIC_DATA_DIR / "index_data.json"
    with json_path.open("w", encoding="utf-8") as f:
        json.dump(result, f, ensure_ascii=False, indent=2)

    csv_path = PROCESSED_DIR / "serie_indice.csv"
    fieldnames = [
        "mes_referencia",
        "mes_label",
        "indice_geral",
        "sub_moradia",
        "sub_alimentacao",
        "sub_transporte",
        "sub_ipca_geral",
        "var_1m_geral_pct",
        "var_3m_geral_pct",
        "var_6m_geral_pct",
        "var_12m_geral_pct",
        "var_1m_moradia_pct",
        "var_1m_alimentacao_pct",
        "var_1m_transporte_pct",
        "contrib_1m_moradia_pp",
        "contrib_1m_alimentacao_pp",
        "contrib_1m_transporte_pp",
        "contrib_1m_total_pp",
        "fonte",
        "url_fonte",
        "data_coleta",
    ]
    with csv_path.open("w", encoding="utf-8", newline="") as f:
        writer = csv.DictWriter(f, fieldnames=fieldnames)
        writer.writeheader()
        for row in result["series"]:
            writer.writerow(
                {
                    "mes_referencia": row["mes_referencia"],
                    "mes_label": row["mes_label"],
                    "indice_geral": row["indice_geral"],
                    "sub_moradia": row["subindices"]["moradia"],
                    "sub_alimentacao": row["subindices"]["alimentacao"],
                    "sub_transporte": row["subindices"]["transporte"],
                    "sub_ipca_geral": row["subindices"]["ipca_geral"],
                    "var_1m_geral_pct": row["variacoes_pct"]["1m"]["geral"],
                    "var_3m_geral_pct": row["variacoes_pct"]["3m"]["geral"],
                    "var_6m_geral_pct": row["variacoes_pct"]["6m"]["geral"],
                    "var_12m_geral_pct": row["variacoes_pct"]["12m"]["geral"],
                    "var_1m_moradia_pct": row["variacoes_pct"]["1m"]["moradia"],
                    "var_1m_alimentacao_pct": row["variacoes_pct"]["1m"]["alimentacao"],
                    "var_1m_transporte_pct": row["variacoes_pct"]["1m"]["transporte"],
                    "contrib_1m_moradia_pp": row["contribuicoes_pp"]["1m"]["moradia"],
                    "contrib_1m_alimentacao_pp": row["contribuicoes_pp"]["1m"]["alimentacao"],
                    "contrib_1m_transporte_pp": row["contribuicoes_pp"]["1m"]["transporte"],
                    "contrib_1m_total_pp": row["contribuicoes_pp"]["1m"]["total"],
                    "fonte": row["proveniencia"]["fonte"],
                    "url_fonte": row["proveniencia"]["url_fonte"],
                    "data_coleta": row["proveniencia"]["data_coleta"],
                }
            )


def main() -> int:
    cfg, raw = load_inputs()
    result = compute_index(cfg, raw)
    write_outputs(result)
    for pid, prof in result["profiles"].items():
        lat = prof["latest"]
        w = prof["weights"]
        print(
            f"[{pid}] ({w['moradia']*100:.1f}/{w['alimentacao']*100:.1f}/{w['transporte']*100:.1f}%) "
            f"Latest ({lat['mes_referencia']}): Index={lat['indice_geral']:.2f}, "
            f"1m={lat['variacoes_pct']['1m']['geral']:+.2f}%, "
            f"12m={lat['variacoes_pct']['12m']['geral']:+.2f}%"
        )
    return 0


if __name__ == "__main__":
    sys.exit(main())
