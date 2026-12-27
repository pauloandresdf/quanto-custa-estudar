# Quanto Custa Estudar? — Observatório do Custo de Vida do Estudante no Recife

> Transformar dados públicos em uma resposta simples e auditável para a pergunta que todo universitário faz: **quanto custa estudar aqui — e o que está encarecendo a minha vida?**

- **Site público (sem login):** https://pauloandresdf.github.io/quanto-custa-estudar/
- **Repositório:** https://github.com/pauloandresdf/quanto-custa-estudar
- **Autor:** Paulo Andre — Economia (UFRPE) · Data Science (ESALQ) · Embaixador Estudantil do Google
- **Documentação:** [Documentação Técnica](docs/documentacao-tecnica.md) · [Manual de Uso](docs/manual-de-uso.md)

---

## Leitura Atual (Referência: Novembro/2026 · Base 2024-01 = 100)

| Indicador | Valor | Benchmark (IPCA RM Recife) |
|---|---:|---:|
| **Índice Geral** | **115,66 pts** | — |
| **Variação no mês (1m)** | **+0,22%** | +0,02% |
| **Acumulado 3 meses** | **+1,66%** | +1,04% |
| **Acumulado 6 meses** | **+1,19%** | +0,58% |
| **Acumulado 12 meses (YoY)** | **+6,81%** | +4,73% |
| **Maior contribuição no mês** | **Alimentação (+0,39 p.p.)** | — |

- **Série histórica publicada:** 36 meses (`2023-12` a `2026-11`)
- **Fonte oficial principal:** IBGE — IPCA (Tabela SIDRA 7060 — Região Metropolitana do Recife, código `2601`), https://sidra.ibge.gov.br/tabela/7060
- **Última coleta:** `2026-12-27`

---

## O que o observatório oferece

1. **Início:** índice do mês em destaque, variações de 1/3/6/12 meses lado a lado com o IPCA RM Recife e componente que mais pesou no mês.
2. **Painel:** gráfico interativo com filtros temporais (`1m`, `3m`, `6m`, `12m`, `YoY` e `Série completa`), camadas liga/desliga, gráfico de contribuições em pontos percentuais (p.p.), tabela mensal auditável e botões **Baixar Excel (recorte)** e **Baixar base completa** (`.xlsx` com abas `Dados`, `Dicionario` e `Metodologia_e_Fontes`).
3. **Simulador de Orçamento:** personalize gastos de moradia, alimentação e transporte (ônibus com opção meia-passagem VEM Estudante ou carro/moto), descubra sua inflação pessoal em 12 meses e simule choques de `+5%` e `+10%`.
4. **Briefing Mensal:** análise de 1 página pronta para leitura na tela, impressão ou download em **PDF real** (`public/briefings/briefing-2026-11.pdf`), explicando um conceito de economia com os números do mês.
5. **Aprenda:** flashcards interativos e quiz mensal gerados a partir do briefing e da série real.
6. **Metodologia e Fontes:** pesos, fórmulas, fontes clicáveis, limitações declaradas e histórico de revisões.

---

## Metodologia Resumida

- **Índice tipo Laspeyres simplificado** (`2024-01 = 100`), com pesos centralizados exclusivamente em `data/config.json`:
  - **Moradia (40%):** subitem `2101001` (*Aluguel residencial* — IPCA RM Recife)
  - **Alimentação (35%):** grupo `1` (*Alimentação e bebidas* — IPCA RM Recife)
  - **Transporte e Combustíveis (25%):** 60% *Ônibus urbano* (`5101001`) + 30% *Gasolina* (`5104001`) + 10% *Etanol* (`5104002`)
- **Fechamento de soma garantido por teste automatizado:** para todo mês e horizonte (`1m`, `3m`, `6m`, `12m`), a soma das contribuições em pontos percentuais (`Contrib_i = w_i * (S_i,t1 - S_i,t0) / I_t0 * 100`) é exatamente igual à variação percentual total do índice geral.

---

## Como Rodar Localmente

Pré-requisitos: **Python 3.12+** e **Node.js 22+**.

```bash
# 1. Clonar o repositório
git clone https://github.com/pauloandresdf/quanto-custa-estudar.git
cd quanto-custa-estudar

# 2. Instalar dependências do frontend
npm install

# 3. Rodar o painel em desenvolvimento local
npm run dev
```

Para validar o build e os testes automatizados:

```bash
# Testes Python (proveniência, índice, fechamento de contribuições e PDF)
python -m unittest discover -s tests -v

# Typecheck e build estático do frontend
npm run typecheck
npm run build
```

---

## Como Atualizar os Dados Todo Mês

O pipeline de coleta, cálculo e geração do PDF é **100% determinístico** (sem custo de IA para rodar):

```bash
# 1. Coletar nova série oficial da API IBGE SIDRA (RM Recife)
python scripts/collect_data.py

# 2. Recalcular índice, variações, contribuições, CSV e JSON do frontend
python scripts/calculate_index.py

# 3. Gerar o briefing mensal em PDF (1 página)
python scripts/generate_briefing_pdf.py

# 4. Conferir todos os testes de auditoria antes de commitar
python -m unittest discover -s tests -v
```

Ao fazer push na branch `main` (via Pull Request), o workflow `.github/workflows/deploy.yml` executa os testes, gera o build em `dist/` e publica automaticamente no GitHub Pages.
