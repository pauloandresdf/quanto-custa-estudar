"""Generate a deterministic 1-page PDF briefing from public/data/index_data.json.

Uses only the Python standard library (PDF 1.4 with WinAnsiEncoding) so it runs
anywhere with zero external dependencies.

Usage:
    python scripts/generate_briefing_pdf.py
"""

from __future__ import annotations

import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA_PATH = ROOT / "public" / "data" / "index_data.json"
OUT_DIR = ROOT / "public" / "briefings"


def pdf_escape(text: str) -> bytes:
    """Encode string to WinAnsi (cp1252) and escape PDF literal parentheses."""
    safe = (
        text.replace("—", "-")
        .replace("–", "-")
        .replace("’", "'")
        .replace("“", '"')
        .replace("”", '"')
        .replace("·", "-")
    )
    raw = safe.encode("cp1252", errors="replace")
    out = bytearray()
    for b in raw:
        if b in (ord("("), ord(")"), ord("\\")):
            out.append(ord("\\"))
        out.append(b)
    return bytes(out)


def wrap_text(text: str, max_chars: int = 86) -> list[str]:
    words = text.split()
    lines: list[str] = []
    cur = ""
    for w in words:
        if len(cur) + len(w) + (1 if cur else 0) <= max_chars:
            cur = f"{cur} {w}".strip()
        else:
            if cur:
                lines.append(cur)
            cur = w
    if cur:
        lines.append(cur)
    return lines


def fmt_pt(val: float, sign: bool = False) -> str:
    s = f"{val:+.2f}" if sign else f"{val:.2f}"
    return s.replace(".", ",")


def build_pdf(lines_spec: list[tuple[str, int, str, int]]) -> bytes:
    """Build a single-page A4 PDF from (font, size, text, y_pos) tuples."""
    stream_parts: list[bytes] = []
    # Top dark header band
    stream_parts.append(b"0.06 0.09 0.16 rg 0 760 595 82 re f\n")
    # Accent teal rule
    stream_parts.append(b"0.05 0.58 0.53 rg 0 756 595 4 re f\n")

    for font, size, text, y in lines_spec:
        is_header = y >= 765
        color = b"1 1 1 rg" if is_header else b"0.08 0.11 0.18 rg"
        if font == "F2" and not is_header and size == 11:
            color = b"0.05 0.45 0.42 rg"
        cmd = (
            b"BT "
            + color
            + f" /{font} {size} Tf 48 {y} Td (".encode("ascii")
            + pdf_escape(text)
            + b") Tj ET\n"
        )
        stream_parts.append(cmd)

    # Footer line
    stream_parts.append(b"0.85 0.88 0.91 RG 1 w 48 56 m 547 56 l S\n")
    stream = b"".join(stream_parts)

    objs: list[bytes] = []
    objs.append(b"1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj\n")
    objs.append(b"2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj\n")
    objs.append(
        b"3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] "
        b"/Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >> endobj\n"
    )
    objs.append(
        b"4 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >> endobj\n"
    )
    objs.append(
        b"5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >> endobj\n"
    )
    objs.append(
        f"6 0 obj << /Length {len(stream)} >> stream\n".encode("ascii")
        + stream
        + b"endstream\nendobj\n"
    )

    out = bytearray(b"%PDF-1.4\n%\xe2\xe3\xcf\xd3\n")
    offsets = [0]
    for obj in objs:
        offsets.append(len(out))
        out.extend(obj)

    xref_pos = len(out)
    out.extend(f"xref\n0 {len(objs) + 1}\n".encode("ascii"))
    out.extend(b"0000000000 65535 f \n")
    for off in offsets[1:]:
        out.extend(f"{off:010d} 00000 n \n".encode("ascii"))
    out.extend(
        f"trailer << /Size {len(objs) + 1} /Root 1 0 R >>\nstartxref\n{xref_pos}\n%%EOF\n".encode(
            "ascii"
        )
    )
    return bytes(out)


def main() -> int:
    with DATA_PATH.open("r", encoding="utf-8") as f:
        data = json.load(f)

    lat = data["latest"]
    meta = data["metadata"]
    v1m = lat["variacoes_pct"]["1m"]
    v3m = lat["variacoes_pct"]["3m"]
    v6m = lat["variacoes_pct"]["6m"]
    v12m = lat["variacoes_pct"]["12m"]
    c1m = lat["contribuicoes_pp"]["1m"]
    raw_last = data["series"][-1]["raw_monthly_pct"]

    lines: list[tuple[str, int, str, int]] = [
        ("F2", 16, "QUANTO CUSTA ESTUDAR? - BRIEFING MENSAL (RECIFE)", 804),
        (
            "F1",
            10,
            f"Referencia: {lat['mes_label'].capitalize()} ({lat['mes_referencia']})  |  "
            f"Base {meta['base_month']} = 100  |  Coleta: {meta['collected_date']}",
            782,
        ),
    ]

    y = 730

    def add_section(title: str, paragraphs: list[str]) -> None:
        nonlocal y
        lines.append(("F2", 11, title, y))
        y -= 18
        for p in paragraphs:
            for wl in wrap_text(p, 88):
                lines.append(("F1", 10, wl, y))
                y -= 14
            y -= 5
        y -= 6

    add_section(
        "1. O QUE MUDOU NO MES",
        [
            f"Em {lat['mes_label']}, o Indice do Custo de Vida do Estudante no Recife atingiu "
            f"{fmt_pt(lat['indice_geral'])} pontos (alta de {fmt_pt(v1m['geral'], True)}% no mes). "
            f"No mesmo periodo, o IPCA Geral da RM Recife variou {fmt_pt(v1m['ipca_geral'], True)}%.",
            f"Recortes acumulados: 3 meses {fmt_pt(v3m['geral'], True)}%  |  "
            f"6 meses {fmt_pt(v6m['geral'], True)}%  |  12 meses (YoY) {fmt_pt(v12m['geral'], True)}% "
            f"(IPCA RM Recife 12m: {fmt_pt(v12m['ipca_geral'], True)}%).",
        ],
    )

    add_section(
        "2. QUEM PUXOU O INDICE (CONTRIBUICAO EM PONTOS PERCENTUAIS)",
        [
            f"- Alimentacao (peso 35%): variou {fmt_pt(v1m['alimentacao'], True)}% no mes e "
            f"contribuiu com {fmt_pt(c1m['alimentacao'], True)} p.p. (maior pressao positiva; "
            f"alimentacao fora do domicilio subiu {fmt_pt(raw_last['alimentacao_fora'], True)}% "
            f"e no domicilio {fmt_pt(raw_last['alimentacao_domicilio'], True)}%).",
            f"- Moradia / Aluguel (peso 40%): variou {fmt_pt(v1m['moradia'], True)}% no mes e "
            f"contribuiu com {fmt_pt(c1m['moradia'], True)} p.p.",
            f"- Transporte e Combustiveis (peso 25%): variou {fmt_pt(v1m['transporte'], True)}% no mes "
            f"e contribuiu com {fmt_pt(c1m['transporte'], True)} p.p., aliviando o indice com a queda "
            f"da gasolina ({fmt_pt(raw_last['gasolina'], True)}%) e do etanol ({fmt_pt(raw_last['etanol'], True)}%), "
            f"enquanto onibus urbano ficou estavel ({fmt_pt(raw_last['onibus_urbano'], True)}%).",
            f"Conferencia de soma: {fmt_pt(c1m['alimentacao'], True)} + {fmt_pt(c1m['moradia'], True)} + "
            f"{fmt_pt(c1m['transporte'], True)} = {fmt_pt(c1m['total'], True)} p.p. (= variacao total de "
            f"{fmt_pt(v1m['geral'], True)}%).",
        ],
    )

    add_section(
        "3. CONCEITO DE ECONOMIA DO MES: EFEITO COMPOSICAO E INFLACAO PESSOAL",
        [
            "Por que a inflacao sentida pelo universitario pode ser maior que a manchete do IPCA? "
            "Porque o IPCA mede uma cesta media de familias com dezenas de grupos (vestuario, "
            "eletrodomesticos, comunicacao), enquanto o orcamento do estudante e fortemente "
            "concentrado em moradia, alimentacao e transporte.",
            f"Em {lat['mes_label']}, a alta de {fmt_pt(v1m['alimentacao'], True)}% em alimentacao teve "
            f"peso de 35% na cesta estudantil, fazendo o indice subir {fmt_pt(v1m['geral'], True)}% "
            f"mesmo com o IPCA geral da RM Recife quase estavel ({fmt_pt(v1m['ipca_geral'], True)}%). "
            "Esse e o efeito composicao: quem gasta mais em comida e aluguel sente uma inflacao propria.",
        ],
    )

    add_section(
        "4. LIMITES DA ANALISE E PROVENIENCIA",
        [
            "Fonte oficial: IBGE - IPCA (Tabela SIDRA 7060 - RM Recife, codigo 2601), "
            "https://sidra.ibge.gov.br/tabela/7060. Referencias de apoio: Grande Recife Consorcio "
            "(tarifa Bilhete Unico) e ANP (precos de combustiveis).",
            "Limitacao declarada: o subindice de moradia usa Aluguel Residencial do IPCA RM Recife "
            "(proxy publica reproduzivel, nao especifica de republicas/kitnets universitarias). "
            "Os pesos (40%/35%/25%) sao iniciais e auditaveis em data/config.json.",
        ],
    )

    lines.append(
        (
            "F1",
            8,
            "Quanto Custa Estudar? (Recife) - Paulo Andre (Economia UFRPE / Data Science ESALQ - "
            "Embaixador Estudantil do Google) | https://pauloandresdf.github.io/quanto-custa-estudar/",
            42,
        )
    )

    OUT_DIR.mkdir(parents=True, exist_ok=True)
    out_path = OUT_DIR / f"briefing-{lat['mes_referencia']}.pdf"
    pdf_bytes = build_pdf(lines)
    out_path.write_bytes(pdf_bytes)
    print(f"Generated 1-page PDF briefing: {out_path.relative_to(ROOT)} ({len(pdf_bytes)} bytes)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
