# AGENTS.md — Quanto Custa Estudar? (Recife)

## Projeto
Observatório público e mensal do custo de vida do estudante universitário no Recife (Moradia, Alimentação, Transporte/Combustíveis). Dados 100% públicos, auditáveis, sem login.

## Stack
- **Dados & Índice**: Python 3.12 (`scripts/collect_data.py`, `scripts/calculate_index.py`, `scripts/generate_briefing_pdf.py`), testes em `tests/test_index.py` (`python -m unittest`).
- **Frontend**: React + TypeScript + Vite + Tailwind CSS + Recharts + SheetJS (`xlsx`).
- **Hospedagem**: GitHub Pages (ou Cloudflare Pages) — build estático em `dist/`.

## Comandos
- Coletar dados públicos: `python scripts/collect_data.py`
- Calcular índice e gerar JSON/CSV: `python scripts/calculate_index.py`
- Rodar testes de cálculo: `python -m unittest discover -s tests -v`
- Instalar frontend: `npm install`
- Rodar dev local: `npm run dev`
- Build produção: `npm run build`
- Testes / typecheck frontend: `npm run typecheck`

## Regras da Equipe (Economia de Tokens & Qualidade)
1. Leia apenas `docs/spec.md`, `docs/status.md` e os arquivos do seu escopo. Não releia o plano PDF.
2. Escopo exclusivo por frente — nunca editar arquivos de outra frente em paralelo.
3. **Dados reais obrigatórios**: toda série deve ter fonte, URL, data de referência e data de coleta. Nunca inventar valores.
4. **Somas fecham**: `sum(contribuicoes_pp) == variacao_total_pct` verificado por teste automatizado.
5. **Pesos centralizados**: configurados apenas em `data/config.json`.
6. **Conventional Commits** e 1 branch/PR por frente. Nunca commitar segredos ou `node_modules/`.
7. Respostas curtas: o que mudou, arquivos alterados, como testar.
