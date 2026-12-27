import { useEffect, useState } from 'react';
import type { IndexDataset, ProfileId, SeriesPoint, TabId } from './types';
import { Navbar } from './components/Navbar';
import { HomeView } from './components/HomeView';
import { DashboardView } from './components/DashboardView';
import { SimulatorView } from './components/SimulatorView';
import { BriefingView } from './components/BriefingView';
import { LearnView } from './components/LearnView';
import { MethodologyView } from './components/MethodologyView';
import { exportIndexWorkbook } from './utils/excelExport';
import { fmtDateBR } from './utils/format';

const REPO_URL = 'https://github.com/pauloandresdf/quanto-custa-estudar';

export default function App() {
  const [data, setData] = useState<IndexDataset | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<TabId>('inicio');
  const [profileId, setProfileId] = useState<ProfileId>('republica');

  useEffect(() => {
    fetch('./data/index_data.json')
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<IndexDataset>;
      })
      .then((loaded) => {
        setData(loaded);
        if (loaded.metadata.default_profile) {
          setProfileId(loaded.metadata.default_profile);
        }
      })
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

  const activeProfile = data.profiles[profileId] ?? data.profiles.republica;

  const handleExportSlice = (slice: SeriesPoint[], label: string) => {
    const slug = label.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    exportIndexWorkbook(
      data,
      activeProfile,
      slice,
      label,
      `quanto-custa-estudar-recife-${activeProfile.id}-${slug}-${data.metadata.last_month}.xlsx`
    );
  };

  const handleExportFull = () => {
    exportIndexWorkbook(
      data,
      activeProfile,
      activeProfile.series,
      'Base Completa',
      `quanto-custa-estudar-recife-${activeProfile.id}-base-completa-${data.metadata.last_month}.xlsx`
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
        {activeTab === 'inicio' && (
          <HomeView
            data={data}
            profile={activeProfile}
            onSelectProfile={setProfileId}
            onNavigate={setActiveTab}
          />
        )}
        {activeTab === 'painel' && (
          <DashboardView
            data={data}
            profile={activeProfile}
            onSelectProfile={setProfileId}
            onExportSlice={handleExportSlice}
            onExportFull={handleExportFull}
          />
        )}
        {activeTab === 'simulador' && <SimulatorView data={data} />}
        {activeTab === 'briefings' && <BriefingView data={data} />}
        {activeTab === 'aprenda' && <LearnView data={data} />}
        {activeTab === 'metodologia' && <MethodologyView data={data} />}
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
            <span>Coleta: {fmtDateBR(data.metadata.collected_date)}</span>
            <span>·</span>
            <a
              href={`${REPO_URL}/blob/main/docs/documentacao-tecnica.md`}
              target="_blank"
              rel="noreferrer"
              className="font-medium text-teal-700 hover:underline"
            >
              Doc. Técnica
            </a>
            <span>·</span>
            <a
              href={`${REPO_URL}/blob/main/docs/manual-de-uso.md`}
              target="_blank"
              rel="noreferrer"
              className="font-medium text-teal-700 hover:underline"
            >
              Manual de Uso
            </a>
            <span>·</span>
            <a
              href={REPO_URL}
              target="_blank"
              rel="noreferrer"
              className="font-medium text-teal-700 hover:underline"
            >
              GitHub
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
