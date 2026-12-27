# Documentação Técnica — Quanto Custa Estudar? (Recife)

**Versão:** 1.0.0  
**Data de referência dos dados:** Novembro/2026 (`2026-11`)  
**Última coleta:** `2026-12-27`  
**Autor:** Paulo Andre (Economia — UFRPE · Data Science — ESALQ · Embaixador Estudantil do Google)  
**Site público:** https://pauloandresdf.github.io/quanto-custa-estudar/  
**Repositório:** https://github.com/pauloandresdf/quanto-custa-estudar  
**Hospedagem:** GitHub Pages (build estático via GitHub Actions, HTTPS habilitado, sem login)

---

## 1. Arquitetura Geral

O sistema é dividido em duas camadas desacopladas, versionadas no mesmo repositório:

1. **Pipeline de Dados e Cálculo (Python 3.12, 100% biblioteca padrão):**
   - `scripts/collect_data.py`: consulta a API pública do IBGE SIDRA (Tabela `7060`, Nível Territorial `n7`, código `2601` — RM Recife), valida integridade e grava `data/raw/ibge_ipca_rm_recife.json` e `data/raw/ibge_ipca_rm_recife.csv` com proveniência completa (`fonte`, `url_fonte`, `data_coleta`).
   - `scripts/calculate_index.py`: lê `data/config.json` e os dados brutos, encadeia os subíndices na base `2024-01 = 100`, calcula o índice geral (Laspeyres), variações (`1m`, `3m`, `6m`, `12m`), contribuições exatas em pontos percentuais (p.p.) e gera `data/processed/serie_indice.csv` e `public/data/index_data.json`.
   - `scripts/generate_briefing_pdf.py`: gera deterministicamente o PDF mensal de 1 página (`public/briefings/briefing-2026-11.pdf`) em formato PDF 1.4 sem dependências externas.
2. **Aplicação Web Estática (React 18 + TypeScript + Vite 6 + Tailwind CSS 4 + Recharts + SheetJS):**
   - Consome `./data/index_data.json` em tempo de execução (caminhos relativos via `base: './'` em `vite.config.ts`).
   - Gera planilhas Excel (`.xlsx`) diretamente no navegador via SheetJS (`src/utils/excelExport.ts`) com 3 abas (`Dados`, `Dicionario`, `Metodologia_e_Fontes`), tanto para o recorte filtrado quanto para a base completa.

---

## 2. Fontes Públicas e Dados Publicados

| Componente | Peso | Série Oficial Utilizada | Fonte & URL |
|---|---:|---|---|
| **Moradia** | 40% | Subitem `2101001` — Aluguel residencial (IPCA RM Recife) | [IBGE SIDRA Tabela 7060](https://sidra.ibge.gov.br/tabela/7060) |
| **Alimentação** | 35% | Grupo `1` — Alimentação e bebidas (IPCA RM Recife) | [IBGE SIDRA Tabela 7060](https://sidra.ibge.gov.br/tabela/7060) |
| **Transporte e Combustíveis** | 25% | 60% Ônibus urbano (`5101001`) + 30% Gasolina (`5104001`) + 10% Etanol (`5104002`) | [IBGE SIDRA Tabela 7060](https://sidra.ibge.gov.br/tabela/7060) |
| **Benchmark (informativo)** | — | Índice geral (`7169`) — IPCA RM Recife | [IBGE SIDRA Tabela 7060](https://sidra.ibge.gov.br/tabela/7060) |

**Fontes de referência complementar (simulador e conferência):**
- **Grande Recife Consórcio de Transporte** (https://www.granderecife.pe.gov.br/): referência nominal da tarifa do Bilhete Único (R$ 4,10 em 2024–jan/2026; R$ 4,50 a partir de fev/2026; meia-passagem VEM Estudante 50%).
- **ANP — Série Histórica de Preços de Combustíveis** (https://www.gov.br/anp/pt-br/centrais-de-conteudo/dados-abertos/serie-historica-de-precos-de-combustiveis): referência cruzada de preço médio de gasolina no Recife para o simulador.

### Números Reais Publicados (Referência: `2026-11`)
- **Mês-base:** `2024-01` (= 100,00)
- **Janela da série:** 36 meses (`2023-12` a `2026-11`)
- **Índice Geral atual:** **115,66 pontos**
- **Variação no mês (`1m`):** **+0,22%** (IPCA RM Recife: +0,02%)
- **Variação acumulada (`3m` / `6m` / `12m`):** **+1,66%** / **+1,19%** / **+6,81%**
- **Contribuições em `2026-11` (`1m`):**
  - Alimentação: **+0,39 p.p.** (maior vetor positivo)
  - Moradia: **+0,13 p.p.**
  - Transporte e Combustíveis: **-0,29 p.p.**
  - **Soma exata:** `+0,39 + 0,13 - 0,29 = +0,22 p.p.` (= variação total `+0,22%`)

---

## 3. Fórmulas e Invariantes Auditáveis

1. **Encadeamento de subíndices (`base_month = 2024-01`):**
   - Para $t > t_{\text{base}}$: $S_{i,t} = S_{i,t-1} \times \left(1 + \frac{r_{i,t}}{100}\right)$
   - Para $t < t_{\text{base}}$: $S_{i,t} = \frac{S_{i,t+1}}{1 + r_{i,t+1}/100}$
2. **Índice Geral (Laspeyres):**
   $$I_t = \sum_{i} w_i S_{i,t}, \quad \sum_i w_i = 1$$
3. **Contribuição Exata em Pontos Percentuais entre $t_0$ e $t_1$:**
   $$\text{Contrib}_i(t_0 \to t_1) = \frac{w_i (S_{i,t_1} - S_{i,t_0})}{I_{t_0}} \times 100$$
   Pela linearidade de $I_t$, $\sum_i \text{Contrib}_i(t_0 \to t_1) = \left(\frac{I_{t_1}}{I_{t_0}} - 1\right) \times 100$ fecha exatamente.

---

## 4. Estrutura de Arquivos

```text
.
├── .github/workflows/
│   ├── ci.yml                     # Testes Python + typecheck + build em PRs
│   └── deploy.yml                 # QA + build + deploy automático no GitHub Pages
├── data/
│   ├── config.json                # Única fonte de pesos, base_month e metadados
│   ├── raw/                       # Dados brutos versionados (JSON e CSV)
│   └── processed/serie_indice.csv # Série processada auditável
├── docs/
│   ├── spec.md                    # Especificação enxuta
│   ├── status.md                  # Checklist de entregas
│   ├── decisions.md               # Registro de decisões técnicas
│   ├── documentacao-tecnica.md    # Este documento
│   └── manual-de-uso.md           # Guia do usuário final
├── public/
│   ├── data/index_data.json       # Base consumida pelo frontend
│   └── briefings/briefing-2026-11.pdf
├── scripts/
│   ├── collect_data.py
│   ├── calculate_index.py
│   └── generate_briefing_pdf.py
├── src/
│   ├── App.tsx
│   ├── types.ts
│   ├── utils/ (format.ts, excelExport.ts)
│   └── components/ (Navbar, HomeView, DashboardView, SimulatorView, BriefingView, LearnView, MethodologyView)
└── tests/
    ├── test_raw_data.py
    ├── test_index.py
    └── test_briefing_pdf.py
```

---

## 5. Testes Automatizados e CI/CD

- **Suite Python (`python -m unittest discover -s tests -v`):** 11 testes automatizados cobrindo:
  - Existência de `fonte`, `url_fonte` (HTTPS), `mes_referencia` e `data_coleta` em todas as linhas;
  - Mínimo de 12 meses, ordem cronológica e unicidade;
  - `base_month == 100.0` para todos os subíndices e índice geral;
  - Soma de pesos == 1,0 e recálculo consistente com pesos customizados;
  - Identidade `sum(contribuicoes_pp) == variacao_total_pct` em todos os meses e horizontes (`1m`, `3m`, `6m`, `12m`);
  - Validade do PDF gerado e ausência de placeholders/dados fictícios.
- **Suite Frontend:** `npm run typecheck` (`tsc --noEmit`) e `npm run build` (`tsc -b && vite build`).

---

## 6. Divergências entre o Plano Original e a Implementação

1. **Coleta unificada via API IBGE SIDRA (Tabela 7060 — RM Recife):** em vez de manter coleta manual em Google Sheets + planilhas avulsas da ANP, o MVP automatizou 100% das séries mensais de Moradia (Aluguel residencial), Alimentação (Alimentação e bebidas) e Transporte (Ônibus urbano + Gasolina + Etanol) via API pública oficial do IBGE SIDRA para a RM Recife, garantindo 36 meses completos sem lacunas e execução determinística em segundos. ANP e Grande Recife Consórcio permanecem citados como referências nominais do simulador.
2. **Hospedagem em GitHub Pages:** adotada por estar integrada diretamente ao repositório via GitHub Actions (`actions/deploy-pages@v4`), com deploy contínuo gratuito e HTTPS nativo (`vite.config.ts` usa `base: './'`, permitindo migração trivial para Cloudflare Pages se desejado).
3. **Geração determinística de PDF em Python puro:** `scripts/generate_briefing_pdf.py` gera um PDF 1.4 real de 1 página sem dependências externas, evitando falhas de ambiente em CI/CD.
4. **Validação de campo (10 entrevistas na UFRPE):** etapa presencial fora do escopo de código; os pesos iniciais (`40% / 35% / 25%`) permanecem declarados e centralizados em `data/config.json` para calibração posterior.
