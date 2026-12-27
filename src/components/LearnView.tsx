import { useState } from 'react';
import { CheckCircle2, HelpCircle, Layers, RotateCw, XCircle } from 'lucide-react';
import type { IndexDataset } from '../types';
import { fmtNumber, fmtPP, fmtPct } from '../utils/format';

interface LearnViewProps {
  data: IndexDataset;
}

interface Flashcard {
  id: number;
  tag: string;
  front: string;
  back: string;
}

interface QuizQuestion {
  id: number;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export function LearnView({ data }: LearnViewProps) {
  const { latest, metadata } = data;
  const v1m = latest.variacoes_pct['1m'];
  const v12m = latest.variacoes_pct['12m'];
  const c1m = latest.contribuicoes_pp['1m'];

  const flashcards: Flashcard[] = [
    {
      id: 1,
      tag: 'Conceito do Mês',
      front: 'O que é Efeito Composição (Inflação Pessoal)?',
      back: `É a diferença entre a inflação geral (IPCA) e a inflação que cada pessoa realmente sente, causada pelo peso diferente dos itens no orçamento. Em ${latest.mes_label}, o índice estudantil subiu ${fmtPct(v1m.geral)} enquanto o IPCA RM Recife subiu ${fmtPct(v1m.ipca_geral)}.`,
    },
    {
      id: 2,
      tag: 'Metodologia',
      front: 'Como funciona um Índice tipo Laspeyres (Base 100)?',
      back: `Fixa os pesos da cesta no período inicial (Moradia 40%, Alimentação 35%, Transporte 25%) e acompanha a evolução dos subíndices a partir do mês-base (${metadata.base_month} = 100). Em ${latest.mes_label}, o índice está em ${fmtNumber(latest.indice_geral)} pontos.`,
    },
    {
      id: 3,
      tag: 'Auditoria',
      front: 'O que significa "contribuição em pontos percentuais (p.p.)"?',
      back: `Mostra quanto cada componente puxou a variação total do índice. Em ${latest.mes_label}, Alimentação contribuiu com ${fmtPP(c1m.alimentacao)}, Moradia com ${fmtPP(c1m.moradia)} e Transporte com ${fmtPP(c1m.transporte)}, somando exatamente ${fmtPct(v1m.geral)}.`,
    },
    {
      id: 4,
      tag: 'Recorte Temporal',
      front: 'Por que olhar 1, 3, 6 e 12 meses lado a lado?',
      back: `Porque uma média longa pode esconder uma aceleração recente — e um mês isolado pode ser ruído sazonal. Olhar 1m (${fmtPct(v1m.geral)}) junto com 12m (${fmtPct(v12m.geral)}) dá leitura honesta de curto e médio prazo.`,
    },
    {
      id: 5,
      tag: 'Economia Aplicada',
      front: 'O que é Custo de Oportunidade no orçamento universitário?',
      back: 'É o valor da melhor alternativa que você deixa de escolher quando um gasto obrigatório sobe. Se o aluguel ou a comida consomem R$ 150 a mais por mês, esse valor deixa de financiar livros, cursos ou reserva financeira.',
    },
    {
      id: 6,
      tag: 'Dados Públicos',
      front: 'Por que todo número do observatório exige fonte, URL e data de coleta?',
      back: 'Para garantir reprodutibilidade e credibilidade científica: qualquer estudante, professor ou gestor pode baixar o Excel, conferir os dados oficiais do IBGE/SIDRA e reproduzir o cálculo sem caixas-pretas.',
    },
  ];

  const quiz: QuizQuestion[] = [
    {
      id: 1,
      question: `Em ${latest.mes_label}, qual componente mais puxou positivamente o custo de vida do estudante no Recife?`,
      options: [
        `Alimentação (${fmtPP(c1m.alimentacao)})`,
        `Transporte e Combustíveis (${fmtPP(c1m.transporte)})`,
        `Moradia (${fmtPP(c1m.moradia)})`,
        'Todos tiveram contribuição exatamente igual',
      ],
      correctIndex: 0,
      explanation: `Alimentação subiu ${fmtPct(v1m.alimentacao)} no mês e, com peso de 35%, contribuiu com ${fmtPP(c1m.alimentacao)} para o resultado mensal.`,
    },
    {
      id: 2,
      question: 'Se a soma das contribuições dos 3 componentes em p.p. for calculada corretamente, ela deve ser igual a:',
      options: [
        'Sempre 100%',
        'A variação percentual total do índice geral no período',
        'A média simples das variações dos componentes',
        'O valor do IPCA geral do Brasil',
      ],
      correctIndex: 1,
      explanation:
        'Pela identidade matemática do índice Laspeyres, a soma das contribuições em p.p. fecha exatamente a variação percentual total do índice geral.',
    },
    {
      id: 3,
      question: `Por que o índice estudantil subiu ${fmtPct(v1m.geral)} em ${latest.mes_label} enquanto o IPCA RM Recife ficou em ${fmtPct(v1m.ipca_geral)}?`,
      options: [
        'Porque o observatório inventa pesos diferentes a cada mês',
        'Por causa do efeito composição: Alimentação e Moradia pesam 75% na cesta estudantil',
        'Porque o IPCA não coleta preços no Recife',
        'Porque a gasolina subiu 20% no mês',
      ],
      correctIndex: 1,
      explanation:
        'Na cesta estudantil, Moradia (40%) e Alimentação (35%) respondem por 75% do orçamento, amplificando altas nesses grupos.',
    },
    {
      id: 4,
      question: `O que significa o índice geral estar em ${fmtNumber(latest.indice_geral)} pontos (base ${metadata.base_month} = 100)?`,
      options: [
        `Que o estudante gasta exatamente R$ ${fmtNumber(latest.indice_geral)} por mês`,
        `Que o custo acumulado da cesta subiu ${fmtNumber(latest.indice_geral - 100)}% desde ${metadata.base_month}`,
        'Que a inflação do último mês foi de 15,66%',
        'Que 115 estudantes responderam à pesquisa',
      ],
      correctIndex: 1,
      explanation: `Em um índice base 100, a diferença para 100 indica a variação percentual acumulada desde o mês-base (${metadata.base_month}).`,
    },
  ];

  const [flipped, setFlipped] = useState<Record<number, boolean>>({});
  const [answers, setAnswers] = useState<Record<number, number>>({});

  const toggleCard = (id: number) => {
    setFlipped((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const answeredCount = Object.keys(answers).length;
  const score = quiz.reduce(
    (acc, q) => (answers[q.id] === q.correctIndex ? acc + 1 : acc),
    0
  );

  return (
    <div className="space-y-8">
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
        <h1 className="text-xl font-bold text-slate-900">
          Aprenda Economia com os Dados do Recife
        </h1>
        <p className="text-sm text-slate-600">
          Flashcards interativos e quiz mensal construídos diretamente a partir do briefing e dos
          números reais de <span className="capitalize">{latest.mes_label}</span>.
        </p>
      </section>

      {/* Flashcards */}
      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <Layers className="h-4 w-4 text-teal-700" />
          <h2 className="text-base font-bold text-slate-900">
            Flashcards ({flashcards.length} cartões — clique para virar)
          </h2>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {flashcards.map((card) => {
            const isFlipped = !!flipped[card.id];
            return (
              <button
                key={card.id}
                type="button"
                onClick={() => toggleCard(card.id)}
                className={`flex min-h-48 flex-col justify-between rounded-2xl border p-5 text-left transition ${
                  isFlipped
                    ? 'border-teal-500 bg-teal-50/70'
                    : 'border-slate-200 bg-white hover:border-slate-300 hover:shadow-xs'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700">
                    {card.tag}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-400">
                    <RotateCw className="h-3 w-3" /> {isFlipped ? 'Resposta' : 'Virar'}
                  </span>
                </div>
                <div className="my-3">
                  {isFlipped ? (
                    <p className="text-sm leading-relaxed text-slate-800">{card.back}</p>
                  ) : (
                    <p className="text-base font-bold text-slate-900">{card.front}</p>
                  )}
                </div>
                <div className="text-[11px] text-slate-400">
                  Cartão {card.id} de {flashcards.length}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Quiz */}
      <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <HelpCircle className="h-5 w-5 text-teal-700" />
            <h2 className="text-base font-bold text-slate-900">
              Quiz Rápido — Edição {latest.mes_referencia}
            </h2>
          </div>
          <div className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
            Pontuação: {score} / {quiz.length} ({answeredCount} respondidas)
          </div>
        </div>

        <div className="space-y-5">
          {quiz.map((q, idx) => {
            const picked = answers[q.id];
            const isAnswered = picked !== undefined;
            return (
              <div key={q.id} className="rounded-xl border border-slate-200 bg-slate-50/60 p-4">
                <div className="text-sm font-bold text-slate-900">
                  {idx + 1}. {q.question}
                </div>
                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  {q.options.map((opt, optIdx) => {
                    const isSelected = picked === optIdx;
                    const isCorrect = optIdx === q.correctIndex;
                    let cls =
                      'border-slate-200 bg-white text-slate-700 hover:border-slate-400';
                    if (isAnswered) {
                      if (isCorrect) {
                        cls = 'border-emerald-500 bg-emerald-50 text-emerald-900 font-semibold';
                      } else if (isSelected && !isCorrect) {
                        cls = 'border-red-400 bg-red-50 text-red-900';
                      }
                    }
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: optIdx }))}
                        className={`flex items-center justify-between rounded-lg border px-3 py-2 text-left text-xs transition ${cls}`}
                      >
                        <span>{opt}</span>
                        {isAnswered && isCorrect && (
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                        )}
                        {isAnswered && isSelected && !isCorrect && (
                          <XCircle className="h-4 w-4 shrink-0 text-red-500" />
                        )}
                      </button>
                    );
                  })}
                </div>
                {isAnswered && (
                  <p className="mt-3 text-xs leading-relaxed text-slate-600">
                    <strong>Explicação:</strong> {q.explanation}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
