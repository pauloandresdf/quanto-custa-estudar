import { useEffect, useState } from 'react';
import type { IndexDataset, SeriesPoint, TabId } from './types';
import { Navbar } from './components/Navbar';
import { HomeView } from './components/HomeView';
import { DashboardView } from './components/DashboardView';
import { SimulatorView } from './components/SimulatorView';
import { exportIndexWorkbook } from './utils/excelExport';
import { fmtDateBR } from './utils/format';

export default function App() {
  const [data, setData] = useState<IndexDataset | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<TabId>('inicio');

  useEffect(() => {
    fetch('./data/index_data.json')
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<IndexDataset>;
      })
      .then(setData)
      .catch((err: Error) => setError(`Não foi possível carregar a base de dados: ${err.message}`));
  }, []);

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center p-6">
        <div className="max-w-md rounded-xl border border-red-200 bg-red-50 p-6 text-center text-sm text-red-800">
          {error}
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="flex min-h-screen items-center justify-center p-6">
        <div className="text-sm font-medium text-slate-500">
          Carregando série pública do observatório...
        </div>
      </div>
    );
  }

  const handleExportSlice = (slice: SeriesPoint[], label: string) => {
    if (!data) return;
    const slug = label.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    exportIndexWorkbook(
      data,
      slice,
      label,
      `quanto-custa-estudar-recife-${slug}-${data.metadata.last_month}.xlsx`
    );
  };

  const handleExportFull = () => {
    if (!data) return;
    exportIndexWorkbook(
      data,
      data.series,
      'Base Completa',
      `quanto-custa-estudar-recife-base-completa-${data.metadata.last_month}.xlsx`
    );
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <Navbar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        lastMonthLabel={data.latest.mes_label}
      />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        {activeTab === 'inicio' && <HomeView data={data} onNavigate={setActiveTab} />}
        {activeTab === 'painel' && (
          <DashboardView
            data={data}
            onExportSlice={handleExportSlice}
            onExportFull={handleExportFull}
          />
        )}
        {activeTab === 'simulador' && <SimulatorView data={data} />}
        {activeTab !== 'inicio' && activeTab !== 'painel' && activeTab !== 'simulador' && (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-600">
            Módulo <strong>{activeTab}</strong> em integração na próxima entrega.
          </div>
        )}
      </main>

      <footer className="no-print border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-6 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div>
            <strong className="text-slate-700">Quanto Custa Estudar?</strong> · Observatório do
            Custo de Vida do Estudante no Recife · Paulo Andre (UFRPE / ESALQ · Embaixador
            Estudantil do Google)
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <span>Fonte: IBGE/IPCA RM Recife</span>
            <span>·</span>
            <span>Última coleta: {fmtDateBR(data.metadata.collected_date)}</span>
            <span>·</span>
            <a
              href="https://github.com/pauloandresdf/quanto-custa-estudar"
              target="_blank"
              rel="noreferrer"
              className="font-medium text-teal-700 hover:underline"
            >
              Repositório GitHub
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
