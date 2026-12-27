# Guia de Medição de Impacto — Quanto Custa Estudar?

Este projeto já nasce instrumentado para medir **acessos, downloads de Excel/PDF, trocas de perfil, uso do simulador e feedback**, sem custo e sem exigir login dos usuários.

---

## 1. Métricas Instrumentadas no Código (`src/utils/analytics.ts`)

| Evento | O que mede | Meta MVP (1º mês) |
|---|---|---:|
| `page_view` | Acessos por aba (`inicio`, `painel`, `simulador`, `briefings`, `aprenda`, `metodologia`) | 100+ acessos |
| `excel_download_slice` / `excel_download_full` | Downloads de planilhas `.xlsx` auditáveis (por perfil e recorte) | 20+ downloads (Excel + PDF) |
| `briefing_pdf_download` | Downloads do briefing mensal em PDF de 1 página | incluso na meta de downloads |
| `profile_switch` | Trocas entre os 3 perfis (`republica`, `familia`, `ibge_recife`) | engajamento analítico |
| `feedback_click` | Cliques no botão de feedback estruturado via GitHub Issues | 5+ feedbacks/mês |

---

## 2. Como Ativar o Painel Global de Acessos em 2 Minutos (Grátis)

Escolha **uma** das duas opções abaixo e preencha apenas 1 campo em `data/config.json`:

### Opção A — GoatCounter (Recomendada: grátis, open-source, sem cookies / LGPD-friendly)
1. Crie uma conta gratuita em https://www.goatcounter.com/signup (ex.: código `quanto-custa-estudar`).
2. Em `data/config.json`, preencha:
   ```json
   "analytics": {
     "goatcounter_code": "quanto-custa-estudar"
   }
   ```
3. Rode `python scripts/calculate_index.py` e faça commit/push na `main`.
4. Pronto! O painel `https://quanto-custa-estudar.goatcounter.com` passa a registrar visitas, origem de tráfego (LinkedIn, WhatsApp, UFRPE) e todos os eventos de download de Excel/PDF em tempo real.

### Opção B — Google Analytics 4 (GA4)
1. Crie uma propriedade GA4 gratuita e copie o ID (`G-XXXXXXXXXX`).
2. Em `data/config.json`, preencha `"ga4_measurement_id": "G-XXXXXXXXXX"`, rode `python scripts/calculate_index.py` e faça push na `main`.

---

## 3. Métricas Complementares Já Disponíveis Hoje (Zero Configuração)
- **GitHub Insights → Traffic** (`https://github.com/pauloandresdf/quanto-custa-estudar/graphs/traffic`): clones, visitantes únicos e referrers do repositório.
- **GitHub Issues (Feedback Público):** cada clique em *"Enviar Feedback Público"* abre um formulário pré-preenchido com 3 perguntas objetivas — evidência auditável para o portfólio de Embaixador Estudantil do Google.
- **LinkedIn Analytics:** impressões, salvamentos, comentários e cliques no link do post de lançamento.
