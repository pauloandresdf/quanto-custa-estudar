import {
  ArrowRight,
  BarChart3,
  Calculator,
  CheckCircle2,
  FileText,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import type { ComponentKey, IndexDataset, TabId } from '../types';
import {
  COMPONENT_COLORS,
  COMPONENT_LABELS,
  fmtDateBR,
  fmtNumber,
  fmtPP,
  fmtPct,
} from '../utils/format';

interface HomeViewProps {
  data: IndexDataset;
  onNavigate: (tab: TabId) => void;
}

export function HomeView({ data, onNavigate }: HomeViewProps) {
  const { latest, metadata, config } = data;
  const v1m = latest.variacoes_pct['1m'];
  const v3m = latest.variacoes_pct['3m'];
  const v6m = latest.variacoes_pct['6m'];
  const v12m = latest.variacoes_pct['12m'];
  const c1m = latest.contribuicoes_pp['1m'];

  const topComp = latest.top_contributor_pos_1m;
  const topContribVal = c1m[topComp] ?? 0;

  const components: ComponentKey[] = ['moradia', 'alimentacao', 'transporte'];

  return (
    <div className="space-y-8">
      {/* Hero */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-gradient-to-br from-slate-900 via-slate-900 to-slate-800 p-6 text-white shadow-sm sm:p-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl space-y-3">
            <div className="inline-flex items-center gap-2 rounded-full border border-teal-400/30 bg-teal-500/10 px-3 py-1 text-xs font-medium text-teal-300">
              <CheckCircle2 className="h-3.5 w-3.5" />
              100% Dados Públicos · IBGE/IPCA RM Recife · Base {metadata.base_month} = 100
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight sm:text-4xl">
              Observatório do Custo de Vida do Estudante no Recife
            </h1>
            <p className="text-sm leading-relaxed text-slate-300 sm:text-base">
              Um índice mensal, aberto e auditável que reúne <strong>moradia</strong>,{' '}
              <strong>alimentação</strong> e <strong>transporte/combustíveis</strong> no recorte de
              quem estuda — para planejar o orçamento e entender o que está encarecendo a vida no
              campus.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={() => onNavigate('painel')}
                className="inline-flex items-center gap-2 rounded-lg bg-teal-500 px-4 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-teal-400"
              >
                <BarChart3 className="h-4 w-4" />
                Explorar Painel e Excel
              </button>
              <button
                type="button"
                onClick={() => onNavigate('simulador')}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-600 bg-slate-800/80 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-700"
              >
                <Calculator className="h-4 w-4" />
                Simular Meu Orçamento
              </button>
              <button
                type="button"
                onClick={() => onNavigate('briefings')}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-600/70 px-4 py-2.5 text-sm font-medium text-slate-200 transition hover:bg-slate-800"
              >
                <FileText className="h-4 w-4" />
                Ler Briefing do Mês
              </button>
            </div>
          </div>

          {/* Highlight Card */}
          <div className="w-full shrink-0 rounded-xl border border-slate-700 bg-slate-800/80 p-5 lg:w-80">
            <div className="flex items-center justify-between text-xs font-medium uppercase tracking-wider text-slate-400">
              <span>Índice do Mês</span>
              <span className="capitalize text-teal-300">{latest.mes_label}</span>
            </div>
            <div className="mt-2 flex items-baseline gap-3">
              <span className="tabular-nums text-5xl font-extrabold tracking-tight text-white">
                {fmtNumber(latest.indice_geral)}
              </span>
              <span className="text-xs text-slate-400">pts</span>
            </div>
            <div className="mt-3 flex items-center gap-2 text-sm">
              {(v1m.geral ?? 0) >= 0 ? (
                <TrendingUp className="h-4 w-4 text-amber-400" />
              ) : (
                <TrendingDown className="h-4 w-4 text-emerald-400" />
              )}
              <span className="tabular-nums font-semibold text-white">
                {fmtPct(v1m.geral)} no mês
              </span>
              <span className="text-xs text-slate-400">
                (IPCA RM Recife: {fmtPct(v1m.ipca_geral)})
              </span>
            </div>
            <div className="mt-4 rounded-lg bg-slate-900/70 p-3 text-xs text-slate-300">
              <div className="text-slate-400">Componente que mais puxou o índice</div>
              <div className="mt-1 flex items-center justify-between font-semibold text-white">
                <span>{COMPONENT_LABELS[topComp]}</span>
                <span className="tabular-nums text-amber-300">{fmtPP(topContribVal)}</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 1/3/6/12m KPI Strip */}
      <section aria-label="Variações por horizonte temporal">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-500">
            Recorte Temporal Honesto — Variações Acumuladas
          </h2>
          <span className="text-xs text-slate-500">
            Coleta: {fmtDateBR(metadata.collected_date)}
          </span>
        </div>
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {[
            { label: 'No mês (1m)', val: v1m.geral, ipca: v1m.ipca_geral },
            { label: 'Últimos 3 meses', val: v3m.geral, ipca: v3m.ipca_geral },
            { label: 'Últimos 6 meses', val: v6m.geral, ipca: v6m.ipca_geral },
            { label: 'Em 12 meses (YoY)', val: v12m.geral, ipca: v12m.ipca_geral },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs"
            >
              <div className="text-xs font-medium text-slate-500">{item.label}</div>
              <div
                className={`tabular-nums mt-1.5 text-2xl font-bold ${
                  (item.val ?? 0) > 0 ? 'text-slate-900' : 'text-emerald-700'
                }`}
              >
                {fmtPct(item.val)}
              </div>
              <div className="mt-1 text-xs text-slate-500">
                IPCA RM Recife:{' '}
                <span className="tabular-nums font-medium text-slate-700">
                  {fmtPct(item.ipca)}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Component Breakdown */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              O que puxou o custo em {latest.mes_label}?
            </h2>
            <p className="text-sm text-slate-600">
              Contribuição de cada componente em pontos percentuais (p.p.) — a soma fecha exatamente
              a variação do mês ({fmtPct(v1m.geral)}).
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('painel')}
            className="inline-flex items-center gap-1 text-sm font-semibold text-teal-700 hover:text-teal-800"
          >
            Ver série completa <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-5 grid gap-4 md:grid-cols-3">
          {components.map((comp) => {
            const subVal = latest.subindices[comp];
            const var1m = v1m[comp];
            const var12m = v12m[comp];
            const contrib = c1m[comp] ?? 0;
            const weightPct = Math.round(config.weights[comp] * 100);
            return (
              <div
                key={comp}
                className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 transition hover:border-slate-300"
              >
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: COMPONENT_COLORS[comp] }}
                    />
                    {COMPONENT_LABELS[comp]}
                  </span>
                  <span className="rounded-full bg-white px-2 py-0.5 text-xs font-semibold text-slate-600 ring-1 ring-slate-200">
                    Peso {weightPct}%
                  </span>
                </div>
                <div className="mt-3 flex items-baseline justify-between">
                  <div>
                    <div className="text-xs text-slate-500">Subíndice</div>
                    <div className="tabular-nums text-2xl font-bold text-slate-900">
                      {fmtNumber(subVal)}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs text-slate-500">Contribuição (1m)</div>
                    <div
                      className={`tabular-nums text-lg font-bold ${
                        contrib > 0
                          ? 'text-amber-700'
                          : contrib < 0
                            ? 'text-emerald-700'
                            : 'text-slate-600'
                      }`}
                    >
                      {fmtPP(contrib)}
                    </div>
                  </div>
                </div>
                <div className="mt-3 flex justify-between border-t border-slate-200 pt-2.5 text-xs text-slate-600">
                  <span>
                    1m: <strong className="tabular-nums">{fmtPct(var1m)}</strong>
                  </span>
                  <span>
                    12m: <strong className="tabular-nums">{fmtPct(var12m)}</strong>
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
