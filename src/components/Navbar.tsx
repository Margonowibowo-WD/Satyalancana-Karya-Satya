import React from 'react';
import { Plus } from 'lucide-react';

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
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-stone-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-8 h-14">
          <div className="flex items-center gap-2.5 shrink-0">
            <img
              src="./logo-slks.png"
              alt="Logo SI-SLKS"
              className="w-9 h-9 rounded-lg shrink-0 object-cover shadow-xs"
            />
            <div className="leading-tight">
              <span className="text-base font-extrabold tracking-tight text-stone-900 whitespace-nowrap block">
                SI-SLKS
              </span>
              <span className="text-[10px] font-semibold text-orange-700 tracking-wide uppercase whitespace-nowrap block">
                Satyalancana Karya Satya
              </span>
            </div>
          </div>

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
                      ? 'bg-orange-50 text-orange-700 border border-orange-200'
                      : 'text-stone-600 hover:text-stone-900 hover:bg-stone-100/70'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-4 shrink-0">
            {namaDaerah && (
              <span className="hidden lg:inline text-xs font-medium text-stone-500 whitespace-nowrap">
                {namaDaerah}
                {kodeWilayah ? <span className="font-mono text-stone-400"> · {kodeWilayah}</span> : null}
              </span>
            )}
            <button
              type="button"
              onClick={() => {
                onNewProposal();
                setActiveTab('input');
              }}
              className="px-3.5 py-2 text-xs font-bold text-white bg-orange-600 hover:bg-orange-700 rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Usul Baru</span>
            </button>
          </div>
        </div>

        <div className="flex md:hidden items-center py-2 border-t border-stone-100 gap-1 overflow-x-auto">
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap cursor-pointer ${
                  isActive ? 'bg-orange-600 text-white' : 'text-stone-600'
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
