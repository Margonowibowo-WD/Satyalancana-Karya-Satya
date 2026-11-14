import React from 'react';
import { Award, Plus } from 'lucide-react';

export type ActiveTab = 'input' | 'daftar' | 'master';

interface NavbarProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  onNewProposal: () => void;
  namaDaerah?: string;
  kodeWilayah?: string;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  onNewProposal,
  namaDaerah,
  kodeWilayah,
}) => {
  const navItems: { id: ActiveTab; label: string }[] = [
    { id: 'input', label: 'Input Usulan' },
    { id: 'daftar', label: 'Daftar & Statistik' },
    { id: 'master', label: 'Master Data' },
  ];

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-8 h-14">
          {/* Zone 1: Clean single-line brand wordmark */}
          <div className="flex items-center gap-2.5 shrink-0">
            <div className="w-8 h-8 rounded-lg bg-teal-800 text-amber-300 flex items-center justify-center shrink-0">
              <Award className="w-4 h-4" />
            </div>
            <span className="text-base font-extrabold tracking-tight text-slate-900 whitespace-nowrap">
              SI-SLKS
            </span>
          </div>

          {/* Zone 2: Clean text navigation links (Panduan dihapus) */}
          <nav className="hidden md:flex items-center gap-1" aria-label="Navigasi Utama">
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'bg-teal-50 text-teal-900'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/70'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Unboxed context + 1 primary CTA */}
          <div className="flex items-center gap-4 shrink-0">
            {namaDaerah && (
              <span className="hidden lg:inline text-xs font-medium text-slate-500 whitespace-nowrap">
                {namaDaerah}
                {kodeWilayah ? <span className="font-mono text-slate-400"> · {kodeWilayah}</span> : null}
              </span>
            )}
            <button
              type="button"
              onClick={() => {
                onNewProposal();
                setActiveTab('input');
              }}
              className="px-3.5 py-2 text-xs font-bold text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Usul Baru</span>
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        <div className="flex md:hidden items-center py-2 border-t border-slate-100 gap-1 overflow-x-auto">
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap cursor-pointer ${
                  isActive ? 'bg-teal-700 text-white' : 'text-slate-600'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
};
