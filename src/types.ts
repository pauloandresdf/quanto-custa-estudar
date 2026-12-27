export type HorizonKey = '1m' | '3m' | '6m' | '12m';
export type ComponentKey = 'moradia' | 'alimentacao' | 'transporte';
export type TabId = 'inicio' | 'painel' | 'simulador' | 'briefings' | 'aprenda' | 'metodologia';

export interface Subindices {
  moradia: number;
  alimentacao: number;
  transporte: number;
  ipca_geral: number;
  onibus_urbano: number;
  gasolina: number;
  etanol: number;
  alimentacao_domicilio: number;
  alimentacao_fora: number;
}

export interface HorizonVariations {
  geral: number | null;
  moradia: number | null;
  alimentacao: number | null;
  transporte: number | null;
  ipca_geral: number | null;
}

export interface HorizonContributions {
  moradia: number | null;
  alimentacao: number | null;
  transporte: number | null;
  total: number | null;
}

export interface SeriesPoint {
  mes_referencia: string;
  mes_label: string;
  indice_geral: number;
  subindices: Subindices;
  variacoes_pct: Record<HorizonKey, HorizonVariations>;
  contribuicoes_pp: Record<HorizonKey, HorizonContributions>;
  raw_monthly_pct: {
    ipca_geral: number;
    moradia_aluguel: number;
    alimentacao: number;
    alimentacao_domicilio: number;
    alimentacao_fora: number;
    onibus_urbano: number;
    gasolina: number;
    etanol: number;
  };
  proveniencia: {
    fonte: string;
    url_fonte: string;
    data_coleta: string;
  };
}

export interface IndexDataset {
  metadata: {
    project: string;
    region: string;
    base_month: string;
    months_count: number;
    first_month: string;
    last_month: string;
    last_month_label: string;
    collected_at_utc: string;
    collected_date: string;
  };
  config: {
    weights: Record<ComponentKey, number>;
    transport_subweights: {
      onibus_urbano: number;
      gasolina: number;
      etanol: number;
    };
    simulator_defaults: {
      moradia_brl: number;
      alimentacao_brl: number;
      transporte_modo: 'onibus' | 'veiculo';
      passagens_por_semana: number;
      tarifa_onibus_brl: number;
      meia_estudante: boolean;
      km_por_semana: number;
      consumo_km_por_litro: number;
      preco_gasolina_brl: number;
    };
  };
  latest: {
    mes_referencia: string;
    mes_label: string;
    indice_geral: number;
    subindices: Subindices;
    variacoes_pct: Record<HorizonKey, HorizonVariations>;
    contribuicoes_pp: Record<HorizonKey, HorizonContributions>;
    top_contributor_abs_1m: ComponentKey;
    top_contributor_pos_1m: ComponentKey;
  };
  sources: Record<
    string,
    {
      name: string;
      url: string;
      api_url?: string;
      license?: string;
      frequency?: string;
      note?: string;
    }
  >;
  revisions: Array<{
    version: string;
    date: string;
    description: string;
  }>;
  series: SeriesPoint[];
}
