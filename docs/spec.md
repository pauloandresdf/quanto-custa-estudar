# Especificação Enxuta — Quanto Custa Estudar? (Recife)

## 1. Objetivo
Observatório web público (sem login) do custo de vida mensal do estudante universitário no Recife, combinando **Moradia**, **Alimentação** e **Transporte/Combustíveis** em um índice único (base 100), com metodologia auditável, filtros temporais, simulador de orçamento, exportação Excel, briefing mensal em PDF e camada educacional (flashcards/quiz).

Autor: Paulo Andre (Economia — UFRPE · Data Science — ESALQ · Embaixador Estudantil do Google).

## 2. Metodologia e Índice
- **Tipo**: Índice tipo Laspeyres simplificado (subíndices por componente, mês-base = 100).
- **Pesos iniciais** (configuráveis em um único arquivo `data/config.json`):
  - Moradia: **40%**
  - Alimentação: **35%**
  - Transporte/Combustíveis: **25%**
- **Métricas publicadas**:
  - Nível do índice geral e subíndices (base 100)
  - Variação mensal (1m), acumulada em 3m, 6m, 12m e YoY (ano contra ano)
  - Contribuição de cada componente em **pontos percentuais (p.p.)** para a variação do período
- **Invariante auditável**:
  - `soma(contribuicoes_pp) == variacao_total_pct` (tolerância ≤ 1e-6), validado por teste automatizado.
  - Fórmula exata da contribuição do componente $i$ entre $t_0$ e $t_1$:
    $$\text{Contrib}_i(t_0 \to t_1) = \frac{w_i \cdot (S_{i,t_1} - S_{i,t_0})}{I_{t_0}} \times 100$$
    onde $I_t = \sum_i w_i S_{i,t}$. Assim $\sum_i \text{Contrib}_i = \frac{I_{t_1} - I_{t_0}}{I_{t_0}} \times 100$ fecha exatamente.

## 3. Fontes Públicas (Recife / RM Recife)
- **Regra inegociável**: 100% dados públicos, com fonte, URL, data de referência e data de coleta em cada registro/metadado. Série mínima: 12+ meses (preferível 24+ meses para suportar YoY e 12m).
- **Alimentação**: IBGE / IPCA — RM Recife (Tabela SIDRA 7060, grupo Alimentação e bebidas) e/ou DIEESE Cesta Básica Recife.
- **Transporte/Combustíveis**:
  - Combustíveis: ANP (Levantamento de Preços de Combustíveis — Recife) e/ou IBGE/IPCA RM Recife (Gasolina/Etanol).
  - Transporte público: Tarifa do sistema de ônibus da RM Recife (Grande Recife Consórcio / IPCA Ônibus Urbano RM Recife).
- **Moradia**: IBGE / IPCA — RM Recife (subitem Aluguel residencial, Tabela SIDRA 7060) — público, mensal, oficial e reproduzível (declarar limitação de que reflete aluguéis residenciais gerais da RM Recife, não recorte exclusivo de repúblicas/kitnets universitárias; melhoria v2).

## 4. Telas e Funcionalidades
1. **Início**: índice do mês em destaque, variações 1/3/6/12 meses, componente que mais puxou o índice, resumo do mês e atalho para o Briefing e Simulador.
2. **Painel**: gráfico de linha da série histórica com filtros temporais (1m, 3m, 6m, 12m, Série Completa, YoY), camadas liga/desliga (poucas ligadas por padrão: Índice Geral ativo; subíndices opcionais), gráfico de contribuições em p.p., tabela mensal completa e botões **Baixar Excel (recorte)** e **Baixar base completa** (`.xlsx` com abas `Dados`, `Dicionário` e `Metodologia`).
3. **Simulador**: entradas de moradia (R$), deslocamento (ônibus ou carro/moto + km/semana) e alimentação (R$); saída com custo mensal estimado, distribuição percentual, comparação com a cesta-referência do índice e cenários de choque (+5% / +10% em combustível, alimentação ou aluguel).
4. **Briefings**: briefing mensal de 1 página (visualização na tela + download PDF real), contendo o que mudou, componente que mais pesou, conceito de economia explicado com os números reais do mês e limites da análise.
5. **Aprenda**: flashcards interativos e quiz de múltipla escolha derivados do briefing do mês e dos dados reais.
6. **Metodologia e Fontes**: cesta, pesos, fórmulas, tabela de fontes com links clicáveis, data de referência e última coleta, limitações declaradas, histórico de revisões e links para `docs/documentacao-tecnica.md` e `docs/manual-de-uso.md`.

## 5. Governança e Entrega
- Branches: `feat/dados-fontes`, `feat/indice`, `feat/painel`, `feat/simulador-excel`, `feat/briefing`, `chore/deploy`, `docs/entrega-final`.
- CI via GitHub Actions (testes Python + build/typecheck frontend).
- Deploy público estático sem login (Cloudflare Pages ou GitHub Pages).
- Documentação final: `README.md`, `docs/documentacao-tecnica.md`, `docs/manual-de-uso.md` e texto pronto do post LinkedIn.
