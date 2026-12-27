import {
  BarChart3,
  BookOpen,
  Calculator,
  FileText,
  GraduationCap,
  Home,
  Scale,
} from 'lucide-react';
import type { TabId } from '../types';

interface NavbarProps {
  activeTab: TabId;
  onSelectTab: (tab: TabId) => void;
  lastMonthLabel: string;
}

const NAV_ITEMS: Array<{ id: TabId; label: string; icon: typeof Home }> = [
  { id: 'inicio', label: 'Início', icon: Home },
  { id: 'painel', label: 'Painel', icon: BarChart3 },
  { id: 'simulador', label: 'Simulador', icon: Calculator },
  { id: 'briefings', label: 'Briefing', icon: FileText },
  { id: 'aprenda', label: 'Aprenda', icon: GraduationCap },
  { id: 'metodologia', label: 'Metodologia', icon: Scale },
];

export function Navbar({ activeTab, onSelectTab, lastMonthLabel }: NavbarProps) {
  return (
    <header className="no-print sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
        <button
          type="button"
          onClick={() => onSelectTab('inicio')}
          className="flex items-center gap-2.5 text-left focus:outline-none"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-900 text-teal-400 shadow-sm">
            <BookOpen className="h-5 w-5" />
          </div>
          <div>
            <div className="text-sm font-bold tracking-tight text-slate-900 sm:text-base">
              Quanto Custa Estudar?
            </div>
            <div className="text-[11px] font-medium text-slate-500">
              Recife · Ref. {lastMonthLabel}
            </div>
          </div>
        </button>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Navegação principal">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onSelectTab(id)}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  active
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Icon className="h-4 w-4" />
                {label}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Mobile horizontal nav */}
      <nav
        className="flex gap-1 overflow-x-auto border-t border-slate-100 px-3 py-2 md:hidden"
        aria-label="Navegação móvel"
      >
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelectTab(id)}
              className={`flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                active
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {label}
            </button>
          );
        })}
      </nav>
    </header>
  );
}
