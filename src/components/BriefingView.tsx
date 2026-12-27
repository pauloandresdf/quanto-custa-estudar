import { BookMarked, Download, Printer } from 'lucide-react';
import type { IndexDataset } from '../types';
import { fmtDateBR, fmtNumber, fmtPP, fmtPct } from '../utils/format';

interface BriefingViewProps {
  data: IndexDataset;
  onPdfDownload?: () => void;
}

export function BriefingView({ data, onPdfDownload }: BriefingViewProps) {
  const { latest, metadata, series } = data;
  const lastRow = series[series.length - 1];
  const v1m = latest.variacoes_pct['1m'];
  const v3m = latest.variacoes_pct['3m'];
  const v6m = latest.variacoes_pct['6m'];
  const v12m = latest.variacoes_pct['12m'];
  const c1m = latest.contribuicoes_pp['1m'];
  const pdfHref = `./briefings/briefing-${latest.mes_referencia}.pdf`;

  return (
    <div className="space-y-6">
      {/* Action bar */}
      <div className="no-print flex flex-col justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs sm:flex-row sm:items-center">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Briefing Mensal — 1 Página</h1>
          <p className="text-sm text-slate-600">
            Análise objetiva do mês com os números reais da RM Recife e um conceito de economia
            aplicado.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <a
            href={pdfHref}
            download={`briefing-quanto-custa-estudar-${latest.mes_referencia}.pdf`}
            onClick={onPdfDownload}
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-slate-800"
          >
            <Download className="h-4 w-4" />
            Baixar PDF (1 página)
          </a>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            <Printer className="h-4 w-4" />
            Imprimir
          </button>
        </div>
      </div>

      {/* Printable 1-page Briefing Sheet */}
      <article className="mx-auto max-w-4xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <header className="border-b-4 border-teal-500 bg-slate-900 px-6 py-6 text-white sm:px-8">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-medium uppercase tracking-wider text-teal-300">
            <span>Observatório do Custo de Vida do Estudante · Recife</span>
            <span>Edição {latest.mes_referencia}</span>
          </div>
          <h2 className="mt-2 text-2xl font-extrabold tracking-tight capitalize">
            Briefing Mensal — {latest.mes_label}
          </h2>
          <p className="mt-1 text-xs text-slate-300">
            Base {metadata.base_month} = 100 · Fonte oficial: IBGE/IPCA RM Recife (SIDRA 7060) ·
            Coleta em {fmtDateBR(metadata.collected_date)}
          </p>
        </header>

        <div className="space-y-6 p-6 sm:p-8">
          {/* KPIs */}
          <div className="grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-4 sm:grid-cols-4">
            <div>
              <div className="text-[11px] font-medium text-slate-500">Índice Geral</div>
              <div className="tabular-nums text-2xl font-extrabold text-slate-900">
                {fmtNumber(latest.indice_geral)}
              </div>
            </div>
            <div>
              <div className="text-[11px] font-medium text-slate-500">No mês (1m)</div>
              <div className="tabular-nums text-2xl font-extrabold text-amber-700">
                {fmtPct(v1m.geral)}
              </div>
            </div>
            <div>
              <div className="text-[11px] font-medium text-slate-500">Últimos 3m / 6m</div>
              <div className="tabular-nums text-base font-bold text-slate-800">
                {fmtPct(v3m.geral)} / {fmtPct(v6m.geral)}
              </div>
            </div>
            <div>
              <div className="text-[11px] font-medium text-slate-500">12 meses (YoY)</div>
              <div className="tabular-nums text-2xl font-extrabold text-teal-700">
                {fmtPct(v12m.geral)}
              </div>
            </div>
          </div>

          {/* 1. O que mudou */}
          <section className="space-y-2">
            <h3 className="text-sm font-bold uppercase tracking-wider text-teal-800">
              1. O que mudou no mês
            </h3>
            <p className="text-sm leading-relaxed text-slate-700">
              Em <strong className="capitalize">{latest.mes_label}</strong>, o Índice do Custo de
              Vida do Estudante no Recife chegou a{' '}
              <strong className="tabular-nums">{fmtNumber(latest.indice_geral)} pontos</strong>{' '}
              (base {metadata.base_month} = 100), com alta mensal de{' '}
              <strong className="tabular-nums">{fmtPct(v1m.geral)}</strong>. No mesmo mês, o IPCA
              Geral da Região Metropolitana do Recife ficou praticamente estável em{' '}
              <strong className="tabular-nums">{fmtPct(v1m.ipca_geral)}</strong> — mostrando que a
              cesta estudantil sentiu pressão mais forte do que a média geral da cidade. Em 12
              meses, o custo de estudar acumula alta de{' '}
              <strong className="tabular-nums">{fmtPct(v12m.geral)}</strong> (contra{' '}
              <span className="tabular-nums">{fmtPct(v12m.ipca_geral)}</span> do IPCA RM Recife).
            </p>
          </section>

          {/* 2. Quem puxou */}
          <section className="space-y-2">
            <h3 className="text-sm font-bold uppercase tracking-wider text-teal-800">
              2. Qual componente mais contribuiu e por quê
            </h3>
            <ul className="space-y-2 text-sm leading-relaxed text-slate-700">
              <li>
                <strong>Alimentação (peso 35%)</strong> foi o principal vetor de alta do mês:
                avançou <strong className="tabular-nums">{fmtPct(v1m.alimentacao)}</strong> e
                adicionou <strong className="tabular-nums">{fmtPP(c1m.alimentacao)}</strong> ao
                índice geral, com pressão tanto em alimentação fora do domicílio (
                <span className="tabular-nums">{fmtPct(lastRow.raw_monthly_pct.alimentacao_fora)}</span>
                ) quanto no domicílio (
                <span className="tabular-nums">
                  {fmtPct(lastRow.raw_monthly_pct.alimentacao_domicilio)}
                </span>
                ).
              </li>
              <li>
                <strong>Moradia / Aluguel (peso 40%)</strong> avançou{' '}
                <strong className="tabular-nums">{fmtPct(v1m.moradia)}</strong> e somou{' '}
                <strong className="tabular-nums">{fmtPP(c1m.moradia)}</strong> à variação mensal.
              </li>
              <li>
                <strong>Transporte e Combustíveis (peso 25%)</strong> atuou como freio no mês,
                recuando <strong className="tabular-nums">{fmtPct(v1m.transporte)}</strong> (
                <strong className="tabular-nums">{fmtPP(c1m.transporte)}</strong>), puxado pela
                queda da gasolina (
                <span className="tabular-nums">{fmtPct(lastRow.raw_monthly_pct.gasolina)}</span>) e
                do etanol (
                <span className="tabular-nums">{fmtPct(lastRow.raw_monthly_pct.etanol)}</span>),
                enquanto a tarifa de ônibus urbano permaneceu estável (
                <span className="tabular-nums">
                  {fmtPct(lastRow.raw_monthly_pct.onibus_urbano)}
                </span>
                ).
              </li>
            </ul>
            <div className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs text-slate-700">
              <strong>Conferência de soma (auditoria):</strong>{' '}
              <span className="tabular-nums">
                {fmtPP(c1m.alimentacao)} + {fmtPP(c1m.moradia)} + {fmtPP(c1m.transporte)} ={' '}
                <strong>{fmtPP(c1m.total)}</strong>
              </span>{' '}
              (exatamente igual à variação total de{' '}
              <strong className="tabular-nums">{fmtPct(v1m.geral)}</strong>).
            </div>
          </section>

          {/* 3. Conceito de Economia */}
          <section className="rounded-xl border border-teal-200 bg-teal-50/60 p-5">
            <div className="flex items-center gap-2 text-sm font-bold text-teal-900">
              <BookMarked className="h-4 w-4 text-teal-700" />
              3. Conceito de Economia do Mês: Efeito Composição e Inflação Pessoal
            </div>
            <p className="mt-2 text-sm leading-relaxed text-slate-700">
              Por que o estudante sente o orçamento apertar mesmo quando a manchete do IPCA diz que
              a inflação do mês foi quase zero? A resposta está no{' '}
              <strong>efeito composição</strong>. O IPCA geral pondera centenas de itens de uma
              família-tipo (saúde, vestuário, eletrodomésticos, comunicação), enquanto o orçamento
              universitário concentra quase tudo em <strong>moradia, comida e transporte</strong>.
              Em {latest.mes_label}, a alimentação subiu {fmtPct(v1m.alimentacao)} e representa 35%
              da cesta do observatório — o suficiente para puxar o índice estudantil para{' '}
              {fmtPct(v1m.geral)} contra apenas {fmtPct(v1m.ipca_geral)} do IPCA da RM Recife.
            </p>
          </section>

          {/* 4. Limites */}
          <section className="border-t border-slate-200 pt-4 text-xs leading-relaxed text-slate-500">
            <strong className="text-slate-700">4. Limites da análise:</strong> Este observatório
            mede um recorte específico (cesta estudantil) e não substitui o IPCA oficial. O
            subíndice de moradia utiliza o subitem <em>Aluguel Residencial</em> do IPCA RM Recife
            (proxy pública reproduzível, não exclusiva de repúblicas/kitnets universitárias). Pesos
            iniciais (40%/35%/25%) configuráveis e auditáveis em <code>data/config.json</code>.
          </section>
        </div>
      </article>
    </div>
  );
}
