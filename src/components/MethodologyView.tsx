import {
  AlertTriangle,
  BookOpen,
  Compass,
  ExternalLink,
  FileCode2,
  History,
  ShieldCheck,
  Users,
} from 'lucide-react';
import type { IndexDataset, ProfileId } from '../types';
import { fmtDateBR, fmtNumber } from '../utils/format';

interface MethodologyViewProps {
  data: IndexDataset;
}

const REPO_URL = 'https://github.com/pauloandresdf/quanto-custa-estudar';
const PROFILE_ORDER: ProfileId[] = ['republica', 'familia', 'ibge_recife'];

export function MethodologyView({ data }: MethodologyViewProps) {
  const { metadata, config, sources, revisions, profiles } = data;
  const officialW = config.official_weights_rm_recife;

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
          Nenhuma premissa invisível e zero dependência de pesquisa manual em campo: os 3 perfis de
          cesta combinam parâmetros oficiais do <strong>IBGE/SIDRA (RM Recife — v/66)</strong> e
          referências públicas da <strong>ANDIFES/FONAPRACE</strong>, todos abertos abaixo e no
          Excel exportado.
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

      {/* 3 Profiles Table */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
        <div className="flex items-center gap-2 text-base font-bold text-slate-900">
          <Users className="h-4 w-4 text-teal-700" />
          Perfis de Cesta (Calibração sem Dependência de Entrevistas)
        </div>
        <p className="mt-1 text-xs text-slate-500">
          Centralizados em <code>data/config.json</code> · Mês-base:{' '}
          <strong>{metadata.base_month} = 100</strong>
        </p>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="py-2 font-semibold">Perfil</th>
                <th className="py-2 text-right font-semibold">Moradia</th>
                <th className="py-2 text-right font-semibold">Alimentação</th>
                <th className="py-2 text-right font-semibold">Transporte</th>
                <th className="py-2 pl-4 font-semibold">Fundamento Público</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {PROFILE_ORDER.map((pid) => {
                const p = profiles[pid];
                if (!p) return null;
                return (
                  <tr key={pid}>
                    <td className="py-2.5 font-semibold text-slate-900">{p.label}</td>
                    <td className="py-2.5 text-right tabular-nums font-bold">
                      {fmtNumber(p.weights.moradia * 100, 2)}%
                    </td>
                    <td className="py-2.5 text-right tabular-nums font-bold">
                      {fmtNumber(p.weights.alimentacao * 100, 2)}%
                    </td>
                    <td className="py-2.5 text-right tabular-nums font-bold">
                      {fmtNumber(p.weights.transporte * 100, 2)}%
                    </td>
                    <td className="py-2.5 pl-4 text-slate-600">{p.source_note}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {officialW && (
          <div className="mt-4 rounded-xl bg-slate-50 p-3.5 text-xs text-slate-600">
            <strong className="text-slate-800">
              Auditoria dos pesos oficiais IBGE RM Recife (Ref. {officialW.mes_referencia}):
            </strong>{' '}
            pesos originais na Tabela SIDRA 7060 (variável 66 — IPCA Peso mensal) foram Habitação{' '}
            <span className="tabular-nums font-semibold">
              {fmtNumber(officialW.raw_ipca_weight_pct.moradia, 2)}%
            </span>
            , Alimentação e bebidas{' '}
            <span className="tabular-nums font-semibold">
              {fmtNumber(officialW.raw_ipca_weight_pct.alimentacao, 2)}%
            </span>{' '}
            e Transportes{' '}
            <span className="tabular-nums font-semibold">
              {fmtNumber(officialW.raw_ipca_weight_pct.transporte, 2)}%
            </span>{' '}
            (soma de {fmtNumber(officialW.raw_ipca_sum_pct, 2)}% do IPCA total), renormalizados
            exatamente para 100%.
          </div>
        )}
      </section>

      {/* Formulas & Practical Impact */}
      <section className="grid gap-6 md:grid-cols-2">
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
                I[t] = w_moradia * S_m[t] + w_alimentacao * S_a[t] + w_transporte * S_t[t]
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
                Identidade garantida por teste automatizado nos 3 perfis e 4 horizontes (1/3/6/12m).
              </p>
            </div>
          </div>
        </div>

        {/* Practical Value of Knowing These Numbers */}
        <div className="rounded-2xl border border-teal-200 bg-teal-50/40 p-6 shadow-2xs">
          <div className="flex items-center gap-2 text-base font-bold text-slate-900">
            <Compass className="h-4 w-4 text-teal-700" />
            Qual é o impacto prático de acompanhar esses dados?
          </div>
          <ul className="mt-3 space-y-2.5 text-xs leading-relaxed text-slate-700">
            <li>
              <strong className="text-slate-900">1. Medir a corrosão real de bolsas e auxílios:</strong>{' '}
              traduzir o índice em poder de compra mostra exatamente quanto uma bolsa fixa (PIBIC,
              PNAES, estágio) perdeu em R$/mês e qual reajuste reporia a inflação estudantil.
            </li>
            <li>
              <strong className="text-slate-900">2. Decidir onde agir no orçamento pessoal:</strong>{' '}
              as contribuições em p.p. separam ruído de tendência — mostram se o aperto veio de
              alimentação fora de casa, aluguel ou tarifa/combustível.
            </li>
            <li>
              <strong className="text-slate-900">3. Qualificar o debate público com evidência:</strong>{' '}
              substitui percepção subjetiva por uma série auditável do IBGE/Recife que pode ser
              baixada em Excel e usada em aulas, pesquisas e discussões sobre permanência estudantil.
            </li>
          </ul>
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
              <strong>Recorte vs. IPCA:</strong> o índice reflete cestas estudantis e não substitui
              indicadores oficiais de inflação geral.
            </li>
            <li>
              <strong>Defasagem IBGE:</strong> o IPCA mensal é publicado com ~10 dias de defasagem
              após o fim do mês de referência.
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
