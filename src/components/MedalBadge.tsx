import React from 'react';
import { TingkatSLKS } from '../types/slks';
import { Award } from 'lucide-react';

interface MedalBadgeProps {
  tingkat: TingkatSLKS;
  size?: 'sm' | 'md';
}

export const MedalBadge: React.FC<MedalBadgeProps> = ({ tingkat, size = 'md' }) => {
  const config = {
    X: {
      label: '10 Tahun',
      sub: 'Perunggu',
      romawi: 'X',
      iconColor: 'text-amber-700',
      textColor: 'text-amber-900',
      dotColor: 'bg-amber-700',
    },
    XX: {
      label: '20 Tahun',
      sub: 'Perak',
      romawi: 'XX',
      iconColor: 'text-slate-600',
      textColor: 'text-slate-800',
      dotColor: 'bg-slate-500',
    },
    XXX: {
      label: '30 Tahun',
      sub: 'Emas',
      romawi: 'XXX',
      iconColor: 'text-amber-500',
      textColor: 'text-amber-950',
      dotColor: 'bg-amber-500',
    },
  }[tingkat];

  if (size === 'sm') {
    return (
      <span className={`inline-flex items-center gap-1.5 text-xs font-semibold ${config.textColor} tabular-nums whitespace-nowrap`}>
        <Award className={`w-3.5 h-3.5 shrink-0 ${config.iconColor}`} />
        <span>SLKS {config.romawi}</span>
        <span className="text-slate-400 font-normal">· {config.label}</span>
      </span>
    );
  }

  return (
    <span className={`inline-flex items-center gap-2 text-xs font-semibold ${config.textColor} tabular-nums whitespace-nowrap`}>
      <span className={`w-2 h-2 rounded-full ${config.dotColor}`} />
      <span>SLKS {config.romawi}</span>
      <span className="text-slate-500 font-normal">· {config.label} ({config.sub})</span>
    </span>
  );
};
