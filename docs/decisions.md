# Registro de Decisões — Quanto Custa Estudar?

| Data | Decisão | Motivo | Impacto |
|---|---|---|---|
| 2026-12-27 | Stack: Python 3.12 para pipeline de dados/índice + React/TypeScript/Vite/Tailwind para painel estático | Coleta e cálculo 100% determinísticos e auditáveis; site estático gratuito, rápido e sem login | Zero custo de infraestrutura; fácil atualização mensal |
| 2026-12-27 | Pesos iniciais centralizados em `data/config.json` (Moradia 40%, Alimentação 35%, Transporte 25%) | Atende à regra de nenhuma premissa invisível e facilita recalibração após entrevistas da Semana 1 | Qualquer mudança de peso recalcula automaticamente toda a série e contribuições |
| 2026-12-27 | Fórmula exata de contribuição em p.p.: `w_i * (S_{i,t1} - S_{i,t0}) / I_{t0} * 100` | Garante identidade matemática exata `sum(contribuicoes) == variacao_total` sem resíduo de arredondamento estrutural | Auditável por teste unitário e reproduzível no Excel |
| 2026-12-27 | Arquivos `01-documentacao-tecnica.md`, `02-manual-de-uso.md` e `03-publicacao-linkedin.md` ausentes na pasta local | Apenas `quanto-custa-estudar-plano-completo.pdf` estava presente na pasta do workspace | Serão redigidos integralmente em `docs/documentacao-tecnica.md`, `docs/manual-de-uso.md` e na entrega final do LinkedIn com 100% de dados reais |
