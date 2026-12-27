import * as XLSX from 'xlsx';
import type { IndexDataset, SeriesPoint, StudentProfile } from '../types';

function buildDataRows(points: SeriesPoint[]) {
  return points.map((p) => ({
    mes_referencia: p.mes_referencia,
    mes_label: p.mes_label,
    indice_geral: Number(p.indice_geral.toFixed(4)),
    sub_moradia: Number(p.subindices.moradia.toFixed(4)),
    sub_alimentacao: Number(p.subindices.alimentacao.toFixed(4)),
    sub_transporte: Number(p.subindices.transporte.toFixed(4)),
    sub_ipca_geral_rm_recife: Number(p.subindices.ipca_geral.toFixed(4)),
    var_1m_geral_pct: p.variacoes_pct['1m'].geral,
    var_3m_geral_pct: p.variacoes_pct['3m'].geral,
    var_6m_geral_pct: p.variacoes_pct['6m'].geral,
    var_12m_geral_pct: p.variacoes_pct['12m'].geral,
    var_1m_moradia_pct: p.variacoes_pct['1m'].moradia,
    var_1m_alimentacao_pct: p.variacoes_pct['1m'].alimentacao,
    var_1m_transporte_pct: p.variacoes_pct['1m'].transporte,
    contrib_1m_moradia_pp: p.contribuicoes_pp['1m'].moradia,
    contrib_1m_alimentacao_pp: p.contribuicoes_pp['1m'].alimentacao,
    contrib_1m_transporte_pp: p.contribuicoes_pp['1m'].transporte,
    contrib_1m_total_pp: p.contribuicoes_pp['1m'].total,
    fonte: p.proveniencia.fonte,
    url_fonte: p.proveniencia.url_fonte,
    data_coleta: p.proveniencia.data_coleta,
  }));
}

function buildDictionaryRows(profile: StudentProfile) {
  const wm = (profile.weights.moradia * 100).toFixed(2);
  const wa = (profile.weights.alimentacao * 100).toFixed(2);
  const wt = (profile.weights.transporte * 100).toFixed(2);
  return [
    { coluna: 'mes_referencia', tipo: 'Texto (YYYY-MM)', unidade: 'Mês', descricao: 'Mês de referência oficial do IBGE/IPCA RM Recife' },
    { coluna: 'mes_label', tipo: 'Texto', unidade: 'Mês', descricao: 'Rótulo legível do mês de referência' },
    { coluna: 'indice_geral', tipo: 'Número', unidade: 'Pontos (base=100)', descricao: `Índice Laspeyres (${profile.label}): ${wm}% Moradia + ${wa}% Alimentação + ${wt}% Transporte` },
    { coluna: 'sub_moradia', tipo: 'Número', unidade: 'Pontos (base=100)', descricao: 'Subíndice de Moradia encadeado do subitem Aluguel residencial (IPCA RM Recife)' },
    { coluna: 'sub_alimentacao', tipo: 'Número', unidade: 'Pontos (base=100)', descricao: 'Subíndice de Alimentação encadeado do grupo Alimentação e bebidas (IPCA RM Recife)' },
    { coluna: 'sub_transporte', tipo: 'Número', unidade: 'Pontos (base=100)', descricao: 'Subíndice composto de Transporte: 60% Ônibus urbano + 30% Gasolina + 10% Etanol' },
    { coluna: 'sub_ipca_geral_rm_recife', tipo: 'Número', unidade: 'Pontos (base=100)', descricao: 'Benchmark oficial: IPCA Geral RM Recife encadeado na mesma base=100' },
    { coluna: 'var_1m_geral_pct', tipo: 'Número', unidade: '%', descricao: 'Variação percentual mensal (t contra t-1)' },
    { coluna: 'var_3m_geral_pct', tipo: 'Número', unidade: '%', descricao: 'Variação percentual acumulada em 3 meses (t contra t-3)' },
    { coluna: 'var_6m_geral_pct', tipo: 'Número', unidade: '%', descricao: 'Variação percentual acumulada em 6 meses (t contra t-6)' },
    { coluna: 'var_12m_geral_pct', tipo: 'Número', unidade: '%', descricao: 'Variação percentual acumulada em 12 meses / YoY (t contra t-12)' },
    { coluna: 'contrib_1m_*_pp', tipo: 'Número', unidade: 'Pontos percentuais (p.p.)', descricao: 'Contribuição exata de cada componente para a variação mensal: w_i * (S_i,t - S_i,t-1) / I_t-1 * 100' },
    { coluna: 'contrib_1m_total_pp', tipo: 'Número', unidade: 'Pontos percentuais (p.p.)', descricao: 'Soma das contribuições (identidade exata: igual a var_1m_geral_pct)' },
    { coluna: 'fonte', tipo: 'Texto', unidade: '-', descricao: 'Órgão e tabela pública de origem' },
    { coluna: 'url_fonte', tipo: 'URL', unidade: '-', descricao: 'Endereço oficial verificável da fonte pública' },
    { coluna: 'data_coleta', tipo: 'Data (YYYY-MM-DD)', unidade: '-', descricao: 'Data em que o script determinístico coletou os dados' },
  ];
}

function buildMethodologyRows(
  dataset: IndexDataset,
  profile: StudentProfile,
  sliceLabel: string,
  rowCount: number
) {
  const { metadata, config, sources } = dataset;
  return [
    { campo: 'Projeto', valor: metadata.project },
    { campo: 'Perfil Selecionado', valor: `${profile.label} (${profile.id})` },
    { campo: 'Origem dos Pesos do Perfil', valor: profile.source_note },
    { campo: 'Recorte exportado', valor: `${sliceLabel} (${rowCount} meses)` },
    { campo: 'Região', valor: metadata.region },
    { campo: 'Mês-base (= 100)', valor: metadata.base_month },
    { campo: 'Período total da base', valor: `${metadata.first_month} a ${metadata.last_month} (${metadata.months_count} meses)` },
    { campo: 'Data da coleta', valor: metadata.collected_date },
    { campo: 'Peso — Moradia', valor: `${(profile.weights.moradia * 100).toFixed(2)}%` },
    { campo: 'Peso — Alimentação', valor: `${(profile.weights.alimentacao * 100).toFixed(2)}%` },
    { campo: 'Peso — Transporte/Combustíveis', valor: `${(profile.weights.transporte * 100).toFixed(2)}%` },
    {
      campo: 'Subpesos de Transporte',
      valor: `Ônibus urbano ${(config.transport_subweights.onibus_urbano * 100).toFixed(0)}% | Gasolina ${(
        config.transport_subweights.gasolina * 100
      ).toFixed(0)}% | Etanol ${(config.transport_subweights.etanol * 100).toFixed(0)}%`,
    },
    { campo: 'Fórmula do Índice Geral', valor: 'I_t = w_moradia*S_moradia,t + w_alimentacao*S_alimentacao,t + w_transporte*S_transporte,t' },
    { campo: 'Fórmula de Contribuição (p.p.)', valor: 'Contrib_i(t0->t1) = w_i * (S_i,t1 - S_i,t0) / I_t0 * 100; soma(Contrib_i) == Variacao_Total(%)' },
    { campo: 'Fonte Principal', valor: `${sources.ibge_sidra_7060.name} — ${sources.ibge_sidra_7060.url}` },
    { campo: 'Referência Perfil Estudantil', valor: `${sources.andifes_fonaprace.name} — ${sources.andifes_fonaprace.url}` },
    { campo: 'Referência Tarifa RMR', valor: `${sources.grande_recife_tarifa.name} — ${sources.grande_recife_tarifa.url}` },
    { campo: 'Referência Combustíveis ANP', valor: `${sources.anp_combustiveis.name} — ${sources.anp_combustiveis.url}` },
  ];
}

export function exportIndexWorkbook(
  dataset: IndexDataset,
  profile: StudentProfile,
  points: SeriesPoint[],
  sliceLabel: string,
  filename: string
): void {
  const wb = XLSX.utils.book_new();

  const wsData = XLSX.utils.json_to_sheet(buildDataRows(points));
  const wsDict = XLSX.utils.json_to_sheet(buildDictionaryRows(profile));
  const wsMeta = XLSX.utils.json_to_sheet(
    buildMethodologyRows(dataset, profile, sliceLabel, points.length)
  );

  XLSX.utils.book_append_sheet(wb, wsData, 'Dados');
  XLSX.utils.book_append_sheet(wb, wsDict, 'Dicionario');
  XLSX.utils.book_append_sheet(wb, wsMeta, 'Metodologia_e_Fontes');

  XLSX.writeFile(wb, filename);
}
