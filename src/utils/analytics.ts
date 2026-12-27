import type { AnalyticsConfig } from '../types';

export type ImpactEventName =
  | 'page_view'
  | 'profile_switch'
  | 'excel_download_slice'
  | 'excel_download_full'
  | 'briefing_pdf_download'
  | 'simulator_interaction'
  | 'quiz_answer'
  | 'feedback_click';

export interface LocalImpactStats {
  page_views: number;
  excel_downloads: number;
  pdf_downloads: number;
  simulator_uses: number;
  profile_switches: number;
  quiz_answers: number;
  last_updated: string;
}

const STORAGE_KEY = 'qce_recife_impact_stats_v1';

declare global {
  interface Window {
    goatcounter?: {
      count?: (vars: { path: string; title?: string; event?: boolean }) => void;
    };
    gtag?: (...args: unknown[]) => void;
    dataLayer?: unknown[];
  }
}

let initialized = false;

export function initAnalytics(cfg?: AnalyticsConfig): void {
  if (initialized || !cfg) return;
  initialized = true;

  if (cfg.goatcounter_code && cfg.goatcounter_code.trim().length > 0) {
    const code = cfg.goatcounter_code.trim();
    const script = document.createElement('script');
    script.async = true;
    script.src = '//gc.zgo.at/count.js';
    script.setAttribute('data-goatcounter', `https://${code}.goatcounter.com/count`);
    document.head.appendChild(script);
  }

  if (cfg.ga4_measurement_id && cfg.ga4_measurement_id.trim().length > 0) {
    const id = cfg.ga4_measurement_id.trim();
    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`;
    document.head.appendChild(script);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function gtag(...args: unknown[]) {
      window.dataLayer?.push(args);
    };
    window.gtag('js', new Date());
    window.gtag('config', id, { anonymize_ip: true });
  }
}

export function getLocalImpactStats(): LocalImpactStats {
  const empty: LocalImpactStats = {
    page_views: 0,
    excel_downloads: 0,
    pdf_downloads: 0,
    simulator_uses: 0,
    profile_switches: 0,
    quiz_answers: 0,
    last_updated: new Date().toISOString(),
  };
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return empty;
    return { ...empty, ...(JSON.parse(raw) as Partial<LocalImpactStats>) };
  } catch {
    return empty;
  }
}

export function trackImpactEvent(event: ImpactEventName, detail?: string): LocalImpactStats {
  const stats = getLocalImpactStats();
  if (event === 'page_view') stats.page_views += 1;
  if (event === 'excel_download_slice' || event === 'excel_download_full') {
    stats.excel_downloads += 1;
  }
  if (event === 'briefing_pdf_download') stats.pdf_downloads += 1;
  if (event === 'simulator_interaction') stats.simulator_uses += 1;
  if (event === 'profile_switch') stats.profile_switches += 1;
  if (event === 'quiz_answer') stats.quiz_answers += 1;
  stats.last_updated = new Date().toISOString();

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(stats));
  } catch {
    // Ignore storage quota / private mode errors
  }

  const eventPath = detail ? `${event}/${detail}` : event;
  try {
    window.goatcounter?.count?.({
      path: eventPath,
      title: `Evento: ${event}`,
      event: true,
    });
    window.gtag?.('event', event, { detail: detail ?? '' });
  } catch {
    // Ignore third-party script errors
  }

  return stats;
}
