import { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Download, Layers, Table as TableIcon, Users } from 'lucide-react';
import type { HorizonKey, IndexDataset, ProfileId, SeriesPoint, StudentProfile } from '../types';
import {
  COMPONENT_COLORS,
  COMPONENT_SHORT_LABELS,
  fmtNumber,
  fmtPP,
  fmtPct,
  fmtShortMonth,
} from '../utils/format';

type WindowFilter = '1m' | '3m' | '6m' | '12m' | 'all' | 'yoy';

interface DashboardViewProps {
  data: IndexDataset;
  profile: StudentProfile;
  onSelectProfile: (pid: ProfileId) => void;
  onExportSlice?: (slice: SeriesPoint[], label: string) => void;
  onExportFull?: () => void;
}

const FILTER_OPTIONS: Array<{ id: WindowFilter; label: string }> = [
  { id: '1m', label: '1 mês' },
  { id: '3m', label: '3 meses' },
  { id: '6m', label: '6 meses' },
  { id: '12m', label: '12 meses' },
  { id: 'yoy', label: 'Ano contra Ano (YoY)' },
  { id: 'all', label: 'Série completa' },
];

const PROFILE_ORDER: ProfileId[] = ['republica', 'familia', 'ibge_recife'];

export function DashboardView({
  data,
  profile,
  onSelectProfile,
  onExportSlice,
  onExportFull,
}: DashboardViewProps) {
  const [windowFilter, setWindowFilter] = useState<WindowFilter>('12m');
  const [layers, setLayers] = useState({
    geral: true,
    moradia: false,
    alimentacao: false,
    transporte: false,
    ipca_geral: false,
  });

  const filteredSeries = useMemo(() => {
    const all = profile.series;
    if (windowFilter === 'all') return all;
    if (windowFilter === '1m') return all.slice(-2);
    if (windowFilter === '3m') return all.slice(-4);
    if (windowFilter === '6m') return all.slice(-7);
    if (windowFilter === '12m') return all.slice(-13);
    return all.filter((p) => p.variacoes_pct['12m'].geral !== null);
  }, [profile.series, windowFilter]);

  const activeHorizon: HorizonKey =
    windowFilter === '1m'
      ? '1m'
      : windowFilter === '3m'
        ? '3m'
        : windowFilter === '6m'
          ? '6m'
          : '12m';

  const latestPoint = profile.series[profile.series.length - 1];
  const latestContribs = latestPoint.contribuicoes_pp[activeHorizon];
  const latestVar = latestPoint.variacoes_pct[activeHorizon].geral;

  const chartData = useMemo(
    () =>
      filteredSeries.map((pt) => ({
        mes: fmtShortMonth(pt.mes_referencia),
        mes_referencia: pt.mes_referencia,
        geral: windowFilter === 'yoy' ? pt.variacoes_pct['12m'].geral : pt.indice_geral,
        moradia: windowFilter === 'yoy' ? pt.variacoes_pct['12m'].moradia : pt.subindices.moradia,
        alimentacao:
          windowFilter === 'yoy' ? pt.variacoes_pct['12m'].alimentacao : pt.subindices.alimentacao,
        transporte:
          windowFilter === 'yoy' ? pt.variacoes_pct['12m'].transporte : pt.subindices.transporte,
        ipca_geral:
          windowFilter === 'yoy' ? pt.variacoes_pct['12m'].ipca_geral : pt.subindices.ipca_geral,
      })),
    [filteredSeries, windowFilter]
  );

  const contribBarData = useMemo(
    () => [
      {
        name: COMPONENT_SHORT_LABELS.moradia,
        pp: latestContribs.moradia ?? 0,
        color: COMPONENT_COLORS.moradia,
      },
      {
        name: COMPONENT_SHORT_LABELS.alimentacao,
        pp: latestContribs.alimentacao ?? 0,
        color: COMPONENT_COLORS.alimentacao,
      },
      {
        name: COMPONENT_SHORT_LABELS.transporte,
        pp: latestContribs.transporte ?? 0,
        color: COMPONENT_COLORS.transporte,
      },
    ],
    [latestContribs]
  );

  const toggleLayer = (key: keyof typeof layers) => {
    setLayers((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const filterLabel = FILTER_OPTIONS.find((f) => f.id === windowFilter)?.label ?? windowFilter;

  return (
    <div className="space-y-6">
      {/* Controls & Export Header */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h1 className="text-xl font-bold text-slate-900">
              Painel da Série Histórica — Recife
            </h1>
            <p className="text-sm text-slate-600">
              Alterne entre os 3 perfis públicos, filtre o horizonte temporal e exporte a base
              auditável em Excel.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {onExportSlice && (
              <button
                type="button"
                onClick={() => onExportSlice(filteredSeries, filterLabel)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-teal-600 bg-teal-50 px-3.5 py-2 text-xs font-semibold text-teal-800 transition hover:bg-teal-100"
              >
                <Download className="h-4 w-4" />
                Baixar Excel (recorte)
              </button>
            )}
            {onExportFull && (
              <button
                type="button"
                onClick={onExportFull}
                className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-slate-800"
              >
                <Download className="h-4 w-4" />
                Baixar base completa
              </button>
            )}
          </div>
        </div>

        {/* Profile Selector */}
        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4">
          <span className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-slate-500">
            <Users className="h-3.5 w-3.5" /> Perfil:
          </span>
          {PROFILE_ORDER.map((pid) => {
            const p = data.profiles[pid];
            if (!p) return null;
            return (
              <button
                key={pid}
                type="button"
                onClick={() => onSelectProfile(pid)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  profile.id === pid
                    ? 'bg-teal-700 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {p.short_label} ({(p.weights.moradia * 100).toFixed(0)}/
                {(p.weights.alimentacao * 100).toFixed(0)}/
                {(p.weights.transporte * 100).toFixed(0)}%)
              </button>
            );
          })}
        </div>

        {/* Temporal Filters */}
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Período:
          </span>
          {FILTER_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setWindowFilter(opt.id)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                windowFilter === opt.id
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        {/* Layer toggles */}
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-slate-500">
            <Layers className="h-3.5 w-3.5" /> Camadas:
          </span>
          {(
            [
              { key: 'geral', label: `Índice Geral (${profile.short_label})` },
              {
                key: 'moradia',
                label: `Moradia (${(profile.weights.moradia * 100).toFixed(0)}%)`,
              },
              {
                key: 'alimentacao',
                label: `Alimentação (${(profile.weights.alimentacao * 100).toFixed(0)}%)`,
              },
              {
                key: 'transporte',
                label: `Transporte (${(profile.weights.transporte * 100).toFixed(0)}%)`,
              },
              { key: 'ipca_geral', label: 'IPCA RM Recife (benchmark)' },
            ] as const
          ).map(({ key, label }) => (
            <button
              key={key}
              type="button"
              onClick={() => toggleLayer(key)}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition ${
                layers[key]
                  ? 'border-slate-900 bg-slate-900/5 text-slate-900'
                  : 'border-slate-200 bg-white text-slate-500 hover:bg-slate-50'
              }`}
            >
              <span
                className="h-2 w-2 rounded-full"
                style={{
                  backgroundColor: layers[key] ? COMPONENT_COLORS[key] : '#cbd5e1',
                }}
              />
              {label}
            </button>
          ))}
        </div>
      </section>

      {/* Main Charts Grid */}
      <div className="grid gap-6 lg:grid-cols-3">
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs lg:col-span-2">
          <div className="mb-4">
            <h2 className="text-base font-bold text-slate-900">
              {windowFilter === 'yoy'
                ? `Variação em 12 Meses — YoY (%) · ${profile.short_label}`
                : `Evolução do Índice (Base ${data.metadata.base_month} = 100) · ${profile.short_label}`}
            </h2>
            <p className="text-xs text-slate-500">
              Recorte: {filteredSeries[0]?.mes_referencia} a{' '}
              {filteredSeries[filteredSeries.length - 1]?.mes_referencia} ({filteredSeries.length}{' '}
              meses)
            </p>
          </div>

          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 8, right: 16, left: 0, bottom: 8 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="mes" tick={{ fontSize: 11, fill: '#475569' }} />
                <YAxis
                  domain={['auto', 'auto']}
                  tick={{ fontSize: 11, fill: '#475569' }}
                  tickFormatter={(v) => (windowFilter === 'yoy' ? `${v}%` : `${v}`)}
                />
                <Tooltip
                  formatter={(value: number, name: string) => [
                    windowFilter === 'yoy' ? fmtPct(value) : fmtNumber(value),
                    name,
                  ]}
                  contentStyle={{
                    borderRadius: '0.75rem',
                    border: '1px solid #e2e8f0',
                    fontSize: '12px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                {windowFilter !== 'yoy' && (
                  <ReferenceLine y={100} stroke="#cbd5e1" strokeDasharray="4 4" />
                )}
                {windowFilter === 'yoy' && <ReferenceLine y={0} stroke="#94a3b8" />}

                {layers.geral && (
                  <Line
                    type="monotone"
                    dataKey="geral"
                    name="Índice Geral"
                    stroke={COMPONENT_COLORS.geral}
                    strokeWidth={3}
                    dot={{ r: 3 }}
                    activeDot={{ r: 5 }}
                  />
                )}
                {layers.moradia && (
                  <Line
                    type="monotone"
                    dataKey="moradia"
                    name="Moradia"
                    stroke={COMPONENT_COLORS.moradia}
                    strokeWidth={2}
                    dot={false}
                  />
                )}
                {layers.alimentacao && (
                  <Line
                    type="monotone"
                    dataKey="alimentacao"
                    name="Alimentação"
                    stroke={COMPONENT_COLORS.alimentacao}
                    strokeWidth={2}
                    dot={false}
                  />
                )}
                {layers.transporte && (
                  <Line
                    type="monotone"
                    dataKey="transporte"
                    name="Transporte"
                    stroke={COMPONENT_COLORS.transporte}
                    strokeWidth={2}
                    dot={false}
                  />
                )}
                {layers.ipca_geral && (
                  <Line
                    type="monotone"
                    dataKey="ipca_geral"
                    name="IPCA RM Recife"
                    stroke={COMPONENT_COLORS.ipca_geral}
                    strokeWidth={2}
                    strokeDasharray="5 5"
                    dot={false}
                  />
                )}
              </LineChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* Contribution Chart */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
          <h2 className="text-base font-bold text-slate-900">
            Contribuição ({activeHorizon}) · {profile.short_label}
          </h2>
          <p className="text-xs text-slate-500">
            Referência: {latestPoint.mes_label}. Soma ={' '}
            <strong className="tabular-nums text-slate-800">{fmtPct(latestVar)}</strong>
          </p>

          <div className="mt-4 h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={contribBarData}
                layout="vertical"
                margin={{ top: 4, right: 20, left: 10, bottom: 4 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" horizontal={false} />
                <XAxis
                  type="number"
                  tick={{ fontSize: 11, fill: '#475569' }}
                  tickFormatter={(v) => `${v} p.p.`}
                />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={82}
                  tick={{ fontSize: 12, fill: '#1e293b', fontWeight: 500 }}
                />
                <ReferenceLine x={0} stroke="#64748b" />
                <Tooltip
                  formatter={(value: number) => [fmtPP(value), 'Contribuição']}
                  contentStyle={{
                    borderRadius: '0.75rem',
                    border: '1px solid #e2e8f0',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="pp" radius={[4, 4, 4, 4]}>
                  {contribBarData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-3 rounded-lg bg-slate-50 p-3 text-xs text-slate-600">
            <div className="flex justify-between font-semibold text-slate-900">
              <span>Soma das contribuições</span>
              <span className="tabular-nums">{fmtPP(latestContribs.total)}</span>
            </div>
            <div className="mt-1 flex justify-between">
              <span>Variação total ({activeHorizon})</span>
              <span className="tabular-nums font-medium">{fmtPct(latestVar)}</span>
            </div>
          </div>
        </section>
      </div>

      {/* Audit Table */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <TableIcon className="h-4 w-4 text-slate-600" />
            <h2 className="text-base font-bold text-slate-900">
              Tabela Mensal Auditável — {profile.short_label} ({filteredSeries.length} meses)
            </h2>
          </div>
          <span className="text-xs text-slate-500">Ordem decrescente</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                <th className="px-3 py-2.5 font-semibold">Mês</th>
                <th className="px-3 py-2.5 text-right font-semibold">Índice Geral</th>
                <th className="px-3 py-2.5 text-right font-semibold">Var. 1m</th>
                <th className="px-3 py-2.5 text-right font-semibold">Var. 12m</th>
                <th className="px-3 py-2.5 text-right font-semibold">Moradia</th>
                <th className="px-3 py-2.5 text-right font-semibold">Alimentação</th>
                <th className="px-3 py-2.5 text-right font-semibold">Transporte</th>
                <th className="px-3 py-2.5 text-right font-semibold">Contrib. 1m (M/A/T)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 tabular-nums">
              {[...filteredSeries].reverse().map((row) => (
                <tr key={row.mes_referencia} className="hover:bg-slate-50/80">
                  <td className="px-3 py-2 font-medium text-slate-900">{row.mes_referencia}</td>
                  <td className="px-3 py-2 text-right font-bold text-slate-900">
                    {fmtNumber(row.indice_geral)}
                  </td>
                  <td
                    className={`px-3 py-2 text-right font-medium ${
                      (row.variacoes_pct['1m'].geral ?? 0) > 0
                        ? 'text-amber-700'
                        : 'text-emerald-700'
                    }`}
                  >
                    {fmtPct(row.variacoes_pct['1m'].geral)}
                  </td>
                  <td className="px-3 py-2 text-right text-slate-700">
                    {fmtPct(row.variacoes_pct['12m'].geral)}
                  </td>
                  <td className="px-3 py-2 text-right text-slate-700">
                    {fmtNumber(row.subindices.moradia)}
                  </td>
                  <td className="px-3 py-2 text-right text-slate-700">
                    {fmtNumber(row.subindices.alimentacao)}
                  </td>
                  <td className="px-3 py-2 text-right text-slate-700">
                    {fmtNumber(row.subindices.transporte)}
                  </td>
                  <td className="px-3 py-2 text-right text-[11px] text-slate-600">
                    {row.contribuicoes_pp['1m'].total !== null
                      ? `${fmtNumber(row.contribuicoes_pp['1m'].moradia)} / ${fmtNumber(
                          row.contribuicoes_pp['1m'].alimentacao
                        )} / ${fmtNumber(row.contribuicoes_pp['1m'].transporte)}`
                      : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
