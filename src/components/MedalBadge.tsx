import React from 'react';
import { TingkatSLKS } from '../types/slks';
import { SLKSMedalIcon } from './SLKSMedalIcon';

interface MedalBadgeProps {
  tingkat: TingkatSLKS;
  size?: 'sm' | 'md';
}

export const MedalBadge: React.FC<MedalBadgeProps> = ({ tingkat, size = 'md' }) => {
  const config = {
    X: {
      label: '10 Thn',
      sub: 'Perunggu',
      romawi: 'X',
      boxClass:
        'bg-gradient-to-r from-orange-100 via-amber-50 to-orange-100 border-[#C26B31] text-[#5C2B0C]',
      subClass: 'text-[#8C451A]',
    },
    XX: {
      label: '20 Thn',
      sub: 'Perak',
      romawi: 'XX',
      boxClass:
        'bg-gradient-to-r from-slate-200 via-white to-slate-200 border-slate-400 text-slate-900',
      subClass: 'text-slate-600',
    },
    XXX: {
      label: '30 Thn',
      sub: 'Emas',
      romawi: 'XXX',
      boxClass:
        'bg-gradient-to-r from-amber-200 via-yellow-50 to-amber-200 border-amber-500 text-amber-950 shadow-xs',
      subClass: 'text-amber-800',
    },
  }[tingkat];

  if (size === 'sm') {
    return (
      <span
        className={`inline-flex items-center gap-1.5 pl-1.5 pr-2.5 py-1 rounded-lg border text-xs font-extrabold tabular-nums whitespace-nowrap ${config.boxClass}`}
      >
        <SLKSMedalIcon tingkat={tingkat} className="w-5 h-5 shrink-0 drop-shadow-2xs" />
        <span>SLKS {config.romawi}</span>
        <span className={`font-semibold ${config.subClass}`}>· {config.sub}</span>
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-lg border text-xs font-extrabold tabular-nums whitespace-nowrap ${config.boxClass}`}
    >
      <SLKSMedalIcon tingkat={tingkat} className="w-6 h-6 shrink-0 drop-shadow-2xs" />
      <span>SLKS {config.romawi}</span>
      <span className={`font-semibold ${config.subClass}`}>
        · {config.label} ({config.sub})
      </span>
    </span>
  );
};
