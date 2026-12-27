import type { ComponentKey } from '../types';

export const COMPONENT_LABELS: Record<ComponentKey, string> = {
  moradia: 'Moradia (Aluguel)',
  alimentacao: 'Alimentação',
  transporte: 'Transporte e Combustíveis',
};

export const COMPONENT_SHORT_LABELS: Record<ComponentKey, string> = {
  moradia: 'Moradia',
  alimentacao: 'Alimentação',
  transporte: 'Transporte',
};

export const COMPONENT_COLORS: Record<ComponentKey | 'geral' | 'ipca_geral', string> = {
  geral: '#0f172a',
  moradia: '#2563eb',
  alimentacao: '#0d9488',
  transporte: '#d97706',
  ipca_geral: '#94a3b8',
};

export function fmtNumber(val: number | null | undefined, decimals = 2): string {
  if (val === null || val === undefined || Number.isNaN(val)) return '—';
  return val.toLocaleString('pt-BR', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

export function fmtPct(val: number | null | undefined, decimals = 2): string {
  if (val === null || val === undefined || Number.isNaN(val)) return '—';
  const sign = val > 0 ? '+' : '';
  return `${sign}${fmtNumber(val, decimals)}%`;
}

export function fmtPP(val: number | null | undefined, decimals = 2): string {
  if (val === null || val === undefined || Number.isNaN(val)) return '—';
  const sign = val > 0 ? '+' : '';
  return `${sign}${fmtNumber(val, decimals)} p.p.`;
}

export function fmtBRL(val: number): string {
  return val.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function fmtShortMonth(yyyyMm: string): string {
  const [y, m] = yyyyMm.split('-');
  const names = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
  const idx = Number(m) - 1;
  if (idx < 0 || idx > 11) return yyyyMm;
  return `${names[idx]}/${y.slice(2)}`;
}

export function fmtDateBR(isoDate: string): string {
  const [y, m, d] = isoDate.split('-');
  if (!y || !m || !d) return isoDate;
  return `${d}/${m}/${y}`;
}
