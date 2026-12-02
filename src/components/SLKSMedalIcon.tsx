import React, { useId } from 'react';
import { TingkatSLKS } from '../types/slks';

interface SLKSMedalIconProps {
  tingkat: TingkatSLKS;
  className?: string;
}

export const SLKSMedalIcon: React.FC<SLKSMedalIconProps> = ({
  tingkat,
  className = 'w-6 h-6',
}) => {
  const uid = useId().replace(/:/g, '');

  const palette = {
    XXX: {
      label: '30',
      rimLight: '#FEF08A',
      rimMid: '#F59E0B',
      rimDark: '#92400E',
      discLight: '#FFFBEB',
      discMid: '#FBBF24',
      discDark: '#B45309',
      ribbonSide: '#1E3A8A',
      ribbonCenter: '#F59E0B',
      textFill: '#78350F',
      starFill: '#FEF9C3',
    },
    XX: {
      label: '20',
      rimLight: '#F8FAFC',
      rimMid: '#CBD5E1',
      rimDark: '#475569',
      discLight: '#FFFFFF',
      discMid: '#E2E8F0',
      discDark: '#64748B',
      ribbonSide: '#1E3A8A',
      ribbonCenter: '#E2E8F0',
      textFill: '#1E293B',
      starFill: '#F8FAFC',
    },
    X: {
      label: '10',
      rimLight: '#FED7AA',
      rimMid: '#D97736',
      rimDark: '#6C2B0C',
      discLight: '#FFEDD5',
      discMid: '#C86D32',
      discDark: '#7C2D12',
      ribbonSide: '#1E3A8A',
      ribbonCenter: '#D97736',
      textFill: '#431407',
      starFill: '#FFEDD5',
    },
  }[tingkat];

  const rimGradId = `rim-${tingkat}-${uid}`;
  const discGradId = `disc-${tingkat}-${uid}`;

  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={rimGradId} x1="12" y1="18" x2="52" y2="60" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={palette.rimLight} />
          <stop offset="48%" stopColor={palette.rimMid} />
          <stop offset="100%" stopColor={palette.rimDark} />
        </linearGradient>
        <radialGradient id={discGradId} cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor={palette.discLight} />
          <stop offset="55%" stopColor={palette.discMid} />
          <stop offset="100%" stopColor={palette.discDark} />
        </radialGradient>
      </defs>

      {/* Pita Kehormatan */}
      <path d="M21 4H43L40 20H24L21 4Z" fill={palette.ribbonSide} />
      <path d="M27.5 4H36.5L35.2 20H28.8L27.5 4Z" fill={palette.ribbonCenter} />
      <rect x="20" y="3" width="24" height="3.5" rx="1.5" fill={`url(#${rimGradId})`} />

      {/* Ring Pengait */}
      <circle cx="32" cy="21" r="3" stroke={palette.rimDark} strokeWidth="1.8" fill={palette.rimLight} />

      {/* Bintang / Segi Delapan Medali Luar */}
      <polygon
        points="32,20 37.5,24.5 44.5,23.5 47,30.2 53,34 50,40.5 52,47.5 45,50 41.5,56.5 34.5,55 32,60 29.5,55 22.5,56.5 19,50 12,47.5 14,40.5 11,34 17,30.2 19.5,23.5 26.5,24.5"
        fill={`url(#${rimGradId})`}
        stroke={palette.rimDark}
        strokeWidth="1.2"
        strokeLinejoin="round"
      />

      {/* Cakram Medali Tengah */}
      <circle
        cx="32"
        cy="40"
        r="15.5"
        fill={`url(#${discGradId})`}
        stroke={palette.rimLight}
        strokeWidth="1.5"
      />
      <circle
        cx="32"
        cy="40"
        r="12.5"
        fill="none"
        stroke={palette.rimDark}
        strokeOpacity="0.35"
        strokeWidth="1"
        strokeDasharray="2 1.5"
      />

      {/* Kilau Bintang Kecil Atas */}
      <path
        d="M32 28.5L33.2 31.3L36.2 31.6L33.9 33.5L34.6 36.4L32 34.8L29.4 36.4L30.1 33.5L27.8 31.6L30.8 31.3L32 28.5Z"
        fill={palette.starFill}
        fillOpacity="0.85"
      />

      {/* Angka Masa Bakti (10 / 20 / 30) */}
      <text
        x="32"
        y="46.5"
        textAnchor="middle"
        fill={palette.textFill}
        fontSize="13.5"
        fontWeight="900"
        fontFamily="JetBrains Mono, ui-monospace, monospace"
        letterSpacing="-0.5"
      >
        {palette.label}
      </text>
    </svg>
  );
};

export const SLKSAppLogo: React.FC<{ className?: string }> = ({ className = 'w-10 h-10' }) => {
  const uid = useId().replace(/:/g, '');
  const shieldGrad = `logo-shield-${uid}`;
  const goldGrad = `logo-gold-${uid}`;

  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={shieldGrad} x1="8" y1="6" x2="56" y2="58" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#1E293B" />
          <stop offset="100%" stopColor="#0F172A" />
        </linearGradient>
        <linearGradient id={goldGrad} x1="16" y1="12" x2="48" y2="52" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FEF08A" />
          <stop offset="45%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#EA580C" />
        </linearGradient>
      </defs>

      {/* Perisai Utama */}
      <path
        d="M32 4L54 12V30C54 44.5 44.2 55.2 32 60C19.8 55.2 10 44.5 10 30V12L32 4Z"
        fill={`url(#${shieldGrad})`}
        stroke={`url(#${goldGrad})`}
        strokeWidth="2.5"
      />

      {/* Pita Kehormatan di Atas Perisai */}
      <path d="M24 12H40L38 23H26L24 12Z" fill="#DC2626" />
      <path d="M29 12H35L34.2 23H29.8L29 12Z" fill="#FBBF24" />

      {/* Bintang Satyalancana Emas */}
      <circle cx="32" cy="36" r="14" fill={`url(#${goldGrad})`} stroke="#FFFBEB" strokeWidth="1.5" />
      <path
        d="M32 24.5L35.1 31.1L42.3 32L37 37L38.3 44.2L32 40.7L25.7 44.2L27 37L21.7 32L28.9 31.1L32 24.5Z"
        fill="#FFFBEB"
      />
    </svg>
  );
};
