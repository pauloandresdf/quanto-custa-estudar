# Status do Projeto — Quanto Custa Estudar?

Última atualização: 2026-12-27

## Frentes e Checklist
- [x] **0. Leitura do plano e setup inicial** (`AGENTS.md`, `.gitignore`, `docs/spec.md`, `docs/status.md`, `docs/decisions.md`)
- [x] **1. Repositório GitHub & CI** (`main`, GitHub repo `quanto-custa-estudar`, workflow CI)
- [x] **2. Dados e Fontes (`feat/dados-fontes`)** — coleta determinística de fontes públicas (IBGE SIDRA RM Recife, 36 meses: 2023-12 a 2026-11), base versionada com fonte, link, data de referência e data de coleta
- [x] **3. Economia e Metodologia (`feat/indice`)** — cálculo do índice Laspeyres base 100 (`2024-01`), pesos configuráveis em `data/config.json`, variações 1/3/6/12m e YoY, contribuições em p.p. fechando a soma, testes automatizados passando
- [x] **4. Frontend — Painel (`feat/painel`)** — Início, Painel com filtros temporais (1/3/6/12m, YoY, série completa), gráfico com camadas toggleáveis, gráfico de contribuições e tabela mensal auditável
- [x] **5. Frontend — Simulador e Excel (`feat/simulador-excel`)** — Simulador de orçamento com choques (+5%/+10%) e inflação pessoal 12m, exportação `.xlsx` do recorte e da base completa (3 abas: Dados, Dicionário, Metodologia_e_Fontes)
- [x] **6. Frontend — Briefing, Aprenda e Metodologia (`feat/briefing`)** — Briefing mensal (tela + PDF 1 página gerado por `scripts/generate_briefing_pdf.py`), Flashcards & Quiz, página de Metodologia auditável com links de documentação
- [x] **7. QA e Credibilidade** — auditoria de somas (`sum(contribuicoes_pp) == variacao_total_pct`), premissas visíveis, fontes/links, zero dados fictícios, PDF validado (11/11 testes automatizados)
- [x] **8. Deploy (`chore/deploy`)** — publicação estática pública sem login via GitHub Pages (`https://pauloandresdf.github.io/quanto-custa-estudar/`)
- [x] **9. Entrega Final (`docs/entrega-final`)** — `README.md`, `docs/documentacao-tecnica.md`, `docs/manual-de-uso.md`, links no rodapé/metodologia e texto final do LinkedIn prontos

## Bloqueios / Observações
- Os arquivos `01-documentacao-tecnica.md`, `02-manual-de-uso.md` e `03-publicacao-linkedin.md` não estavam na pasta do projeto (`C:\Users\SUPERBOOK\Gemini-Idea` continha apenas `quanto-custa-estudar-plano-completo.pdf`). Serão criados do zero com todos os campos reais preenchidos.
