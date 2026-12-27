# Manual de Uso — Quanto Custa Estudar? (Recife)

**Acesso público (sem login):** https://pauloandresdf.github.io/quanto-custa-estudar/  
**Última atualização da base:** `2026-12-27` (Referência: Novembro/2026)

Este manual explica como estudantes, professores, pesquisadores e gestores podem usar cada tela do observatório para acompanhar o custo de vida universitário no Recife.

---

## 1. Tela Início

Ao abrir o site, você vê imediatamente o retrato do mês mais recente (**Novembro/2026**):
- **Cartão de destaque:** nível atual do índice (**115,66 pontos**, base `2024-01 = 100`), variação no mês (**+0,22%**) comparada ao IPCA RM Recife (**+0,02%**) e o componente que mais puxou o custo (**Alimentação: +0,39 p.p.**).
- **Faixa de recortes temporais:** variações acumuladas em **1m**, **3m**, **6m** e **12m (YoY)** lado a lado, evitando que mudanças recentes desapareçam na média longa.
- **Resumo por componente:** subíndice, peso na cesta, contribuição mensal em p.p. e variações de 1m e 12m para Moradia, Alimentação e Transporte/Combustíveis.

---

## 2. Tela Painel (Gráficos, Tabela e Exportação Excel)

Ideal para explorar a evolução histórica e auditar os números:
1. **Escolha o período:** clique em `1 mês`, `3 meses`, `6 meses`, `12 meses`, `Ano contra Ano (YoY)` ou `Série completa` (36 meses).
2. **Ligue ou desligue camadas:** por padrão, apenas o **Índice Geral** aparece ligado para manter a leitura limpa. Clique nos botões de camadas para comparar com *Moradia*, *Alimentação*, *Transporte* ou *IPCA RM Recife*.
3. **Leia o gráfico de contribuições:** ao lado do gráfico principal, veja exatamente quantos pontos percentuais cada componente somou ou subtraiu no horizonte selecionado — a soma fecha sempre a variação total.
4. **Baixe em Excel (`.xlsx`):**
   - **Baixar Excel (recorte):** exporta apenas os meses filtrados na tela.
   - **Baixar base completa:** exporta todos os 36 meses da série.
   - Ambos os arquivos contêm **3 abas**: `Dados`, `Dicionario` e `Metodologia_e_Fontes`, permitindo reproduzir integralmente o cálculo no Excel ou em Python/R.

---

## 3. Tela Simulador de Orçamento

Traduza o índice geral para a sua realidade mensal:
1. **Ajuste Moradia e Alimentação:** use os controles deslizantes ou os botões rápidos (ex.: *Com família R$ 0*, *República R$ 650*, *Quarto/Kitnet R$ 950*).
2. **Escolha seu modo de deslocamento:**
   - **Ônibus (RMR):** informe passagens por semana, tarifa vigente (padrão R$ 4,50) e marque se utiliza **meia-passagem VEM Estudante (50%)**.
   - **Carro / Moto:** informe km por semana, consumo do veículo (km/L) e preço da gasolina (R$/L).
3. **Analise sua inflação pessoal:** o painel à direita mostra seu custo mensal estimado, a distribuição percentual comparada aos pesos do observatório (40% / 35% / 25%) e quanto sua cesta pessoal subiu nos últimos 12 meses.
4. **Teste Cenários de Choque:** aplique choques de `+5%` ou `+10%` em Aluguel, Alimentação ou Transporte e veja o impacto imediato em **R$/mês** e **R$/ano**.

---

## 4. Tela Briefing Mensal

Apresenta a síntese executiva de **1 página** da edição atual:
- O que mudou no mês e nos acumulados;
- Qual componente mais contribuiu e a conferência exata da soma;
- **Conceito de Economia do Mês** explicado com os dados reais (em Nov/2026: *Efeito Composição e Inflação Pessoal*);
- Limites da análise.

Clique em **Baixar PDF (1 página)** para salvar o documento pronto para compartilhar em grupos de estudo, aulas ou LinkedIn, ou em **Imprimir** para impressão direta.

---

## 5. Tela Aprenda (Flashcards e Quiz)

Voltada para estudo ativo e uso em sala de aula:
- **Flashcards:** clique em qualquer cartão para virar e ler a explicação conectada aos números reais de Nov/2026.
- **Quiz Rápido:** responda às 4 questões de múltipla escolha e receba correção imediata com explicação econômica.

---

## 6. Tela Metodologia e Fontes

Consulte a qualquer momento:
- A composição da cesta e os pesos configuráveis (`data/config.json`);
- As fórmulas matemáticas do índice Laspeyres e das contribuições em p.p.;
- Os links diretos para as fontes oficiais (IBGE SIDRA, Grande Recife Consórcio e ANP);
- As limitações declaradas e o histórico de revisões.
