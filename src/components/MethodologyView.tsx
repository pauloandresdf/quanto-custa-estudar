import { AlertTriangle, BookOpen, ExternalLink, FileCode2, History, ShieldCheck } from 'lucide-react';
import type { IndexDataset } from '../types';
import { fmtDateBR } from '../utils/format';

interface MethodologyViewProps {
  data: IndexDataset;
}

const REPO_URL = 'https://github.com/pauloandresdf/quanto-custa-estudar';

export function MethodologyView({ data }: MethodologyViewProps) {
  const { metadata, config, sources, revisions } = data;

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-teal-700">
          <ShieldCheck className="h-4 w-4" />
          Transparência & Reprodutibilidade
        </div>
        <h1 className="mt-1 text-2xl font-bold text-slate-900">
          Metodologia, Fontes Públicas e Limitações
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          Nenhuma premissa invisível: todos os pesos, fórmulas, URLs de origem e datas de coleta
          estão abertos abaixo e incluídos no arquivo Excel exportado pelo painel.
        </p>

        <div className="mt-4 flex flex-wrap gap-3">
          <a
            href={`${REPO_URL}/blob/main/docs/documentacao-tecnica.md`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-100"
          >
            <FileCode2 className="h-4 w-4 text-teal-700" />
            Documentação Técnica
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
          <a
            href={`${REPO_URL}/blob/main/docs/manual-de-uso.md`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-100"
          >
            <BookOpen className="h-4 w-4 text-teal-700" />
            Manual de Uso
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </section>

      {/* Basket & Weights */}
      <section className="grid gap-6 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
          <h2 className="text-base font-bold text-slate-900">Cesta e Pesos Configuráveis</h2>
          <p className="mt-1 text-xs text-slate-500">
            Centralizados exclusivamente em <code>data/config.json</code> · Mês-base:{' '}
            <strong>{metadata.base_month} = 100</strong>
          </p>
          <table className="mt-4 w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="py-2 font-semibold">Componente</th>
                <th className="py-2 text-right font-semibold">Peso</th>
                <th className="py-2 pl-4 font-semibold">Série Pública (IBGE RM Recife)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              <tr>
                <td className="py-2.5 font-semibold text-slate-900">Moradia</td>
                <td className="py-2.5 text-right tabular-nums font-bold">
                  {(config.weights.moradia * 100).toFixed(0)}%
                </td>
                <td className="py-2.5 pl-4">Subitem 2101001 · Aluguel residencial</td>
              </tr>
              <tr>
                <td className="py-2.5 font-semibold text-slate-900">Alimentação</td>
                <td className="py-2.5 text-right tabular-nums font-bold">
                  {(config.weights.alimentacao * 100).toFixed(0)}%
                </td>
                <td className="py-2.5 pl-4">Grupo 1 · Alimentação e bebidas</td>
              </tr>
              <tr>
                <td className="py-2.5 font-semibold text-slate-900">Transporte/Comb.</td>
                <td className="py-2.5 text-right tabular-nums font-bold">
                  {(config.weights.transporte * 100).toFixed(0)}%
                </td>
                <td className="py-2.5 pl-4">
                  60% Ônibus urbano (5101001) + 30% Gasolina (5104001) + 10% Etanol (5104002)
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Formulas */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
          <h2 className="text-base font-bold text-slate-900">Fórmulas Auditáveis</h2>
          <div className="mt-3 space-y-3 text-xs leading-relaxed text-slate-700">
            <div className="rounded-lg bg-slate-50 p-3">
              <div className="font-semibold text-slate-900">1. Encadeamento dos Subíndices</div>
              <code className="mt-1 block text-[11px] text-slate-800">
                S[t] = S[t-1] * (1 + variacao_mensal_pct[t] / 100), com S[base] = 100
              </code>
            </div>
            <div className="rounded-lg bg-slate-50 p-3">
              <div className="font-semibold text-slate-900">2. Índice Geral (Laspeyres)</div>
              <code className="mt-1 block text-[11px] text-slate-800">
                I[t] = 0.40 * S_moradia[t] + 0.35 * S_alimentacao[t] + 0.25 * S_transporte[t]
              </code>
            </div>
            <div className="rounded-lg bg-slate-50 p-3">
              <div className="font-semibold text-slate-900">
                3. Contribuição em Pontos Percentuais (Soma Exata)
              </div>
              <code className="mt-1 block text-[11px] text-slate-800">
                Contrib_i(t0 -&gt; t1) = w_i * (S_i[t1] - S_i[t0]) / I[t0] * 100
              </code>
              <p className="mt-1 text-[11px] text-slate-500">
                Identidade garantida por teste automatizado: soma(Contrib_i) == Variacao_Total(%)
                para 1m, 3m, 6m e 12m.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Public Sources */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
        <h2 className="text-base font-bold text-slate-900">Fontes Públicas e Rastreabilidade</h2>
        <p className="mt-1 text-xs text-slate-500">
          Série atual: {metadata.first_month} a {metadata.last_month} ({metadata.months_count}{' '}
          meses) · Última coleta: {fmtDateBR(metadata.collected_date)}
        </p>
        <div className="mt-4 space-y-3">
          {Object.entries(sources).map(([key, src]) => (
            <div
              key={key}
              className="flex flex-col justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:flex-row sm:items-center"
            >
              <div>
                <div className="text-sm font-semibold text-slate-900">{src.name}</div>
                {src.note && <p className="mt-0.5 text-xs text-slate-600">{src.note}</p>}
                {src.license && (
                  <p className="mt-0.5 text-[11px] text-slate-500">
                    {src.license} · Periodicidade: {src.frequency}
                  </p>
                )}
              </div>
              <a
                href={src.url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-teal-700 hover:underline"
              >
                Abrir fonte oficial <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          ))}
        </div>
      </section>

      {/* Limitations & Revisions */}
      <section className="grid gap-6 md:grid-cols-2">
        <div className="rounded-2xl border border-amber-200 bg-amber-50/60 p-6">
          <div className="flex items-center gap-2 text-sm font-bold text-amber-950">
            <AlertTriangle className="h-4 w-4 text-amber-700" />
            Limitações Declaradas
          </div>
          <ul className="mt-3 list-disc space-y-2 pl-4 text-xs leading-relaxed text-slate-700">
            <li>
              <strong>Moradia:</strong> usa o subitem oficial <em>Aluguel residencial</em> do IPCA
              RM Recife (IBGE), que captura a variação média de aluguéis da região metropolitana e
              não exclusivamente quartos/kitnets próximos aos campi da UFRPE/UFPE. Evolução prevista
              para v2.
            </li>
            <li>
              <strong>Recorte vs. IPCA:</strong> o índice reflete uma cesta estilizada de estudante
              e não substitui indicadores oficiais de inflação geral.
            </li>
            <li>
              <strong>Pesos iniciais:</strong> a estrutura 40% / 35% / 25% é ponto de partida
              auditável para calibração empírica após entrevistas com estudantes no campus.
            </li>
          </ul>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <History className="h-4 w-4 text-slate-600" />
            Histórico de Revisões
          </div>
          <div className="mt-3 space-y-3">
            {revisions.map((rev) => (
              <div key={rev.version} className="rounded-lg bg-slate-50 p-3 text-xs">
                <div className="flex items-center justify-between font-semibold text-slate-900">
                  <span>Versão {rev.version}</span>
                  <span className="text-slate-500">{fmtDateBR(rev.date)}</span>
                </div>
                <p className="mt-1 text-slate-600">{rev.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
