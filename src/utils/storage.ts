import { Pegawai, UsulanSLKS, PengaturanInstansi } from '../types/slks';
import { SAMPLE_PEGAWAI, INITIAL_USULAN } from '../data/samplePegawai';
import { DEFAULT_PENGATURAN_INSTANSI } from '../data/wilayahIndonesia';
import { resolvePangkat } from '../data/pangkatData';

const STORAGE_KEYS = {
  PEGAWAI: 'si_slks_pegawai_v1',
  USULAN: 'si_slks_usulan_v1',
};

export function getPengaturanInstansi(): PengaturanInstansi {
  return DEFAULT_PENGATURAN_INSTANSI;
}

export function getPegawaiList(): Pegawai[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.PEGAWAI);
    if (!raw) {
      localStorage.setItem(STORAGE_KEYS.PEGAWAI, JSON.stringify(SAMPLE_PEGAWAI));
      return SAMPLE_PEGAWAI;
    }
    return JSON.parse(raw);
  } catch (err) {
    console.error('Error loading pegawai:', err);
    return SAMPLE_PEGAWAI;
  }
}

export function savePegawai(pegawai: Pegawai): Pegawai[] {
  const current = getPegawaiList();
  const idx = current.findIndex((p) => p.nip === pegawai.nip);
  let updated: Pegawai[];
  if (idx >= 0) {
    updated = [...current];
    updated[idx] = pegawai;
  } else {
    updated = [pegawai, ...current];
  }
  localStorage.setItem(STORAGE_KEYS.PEGAWAI, JSON.stringify(updated));
  return updated;
}

export function replacePegawaiList(incoming: Pegawai[]): { total: number } {
  const validList = incoming.filter((p) => p.nip && p.nip.length >= 18);
  localStorage.setItem(STORAGE_KEYS.PEGAWAI, JSON.stringify(validList));
  return { total: validList.length };
}

export function deletePegawai(nip: string): Pegawai[] {
  const current = getPegawaiList();
  const updated = current.filter((p) => p.nip !== nip);
  localStorage.setItem(STORAGE_KEYS.PEGAWAI, JSON.stringify(updated));
  return updated;
}

const PANGKAT_WEIGHTS: Record<string, number> = {
  'IV/E': 17, 'IV/D': 16, 'IV/C': 15, 'IV/B': 14, 'IV/A': 13,
  'III/D': 12, 'III/C': 11, 'III/B': 10, 'III/A': 9,
  'II/D': 8, 'II/C': 7, 'II/B': 6, 'II/A': 5,
  'I/D': 4, 'I/C': 3, 'I/B': 2, 'I/A': 1,
};

export function getPangkatRank(kdPangkat?: string, namaPangkat?: string): number {
  const tryResolveWeight = (raw?: string): number => {
    if (!raw || !raw.trim()) return 0;
    const clean = raw
      .trim()
      .toUpperCase()
      .replace(/\s+/g, '')
      .replace(/\./g, '/')
      .replace(/^GOL\/?/, '');
    if (PANGKAT_WEIGHTS[clean]) return PANGKAT_WEIGHTS[clean];

    const resolved = resolvePangkat(raw);
    const resolvedUpper = resolved.kode.trim().toUpperCase();
    return PANGKAT_WEIGHTS[resolvedUpper] || 0;
  };

  const rankFromCode = tryResolveWeight(kdPangkat);
  if (rankFromCode > 0) return rankFromCode;

  return tryResolveWeight(namaPangkat);
}

export function getSlksRank(tingkat?: string): number {
  const clean = (tingkat || '').trim().toUpperCase();
  if (clean === 'XXX') return 3;
  if (clean === 'XX') return 2;
  if (clean === 'X') return 1;
  return 0;
}

/**
 * Urutan data usulan:
 * 1. Usulan SLKS paling atas: 30 > 20 > 10 (XXX > XX > X)
 * 2. Pangkat tertinggi > terendah (IV/e s.d I/a)
 * 3. Umur dilihat dari NIP (tertua > termuda)
 * 4. Abjad nama (A-Z)
 */
export function sortUsulanList(list: UsulanSLKS[]): UsulanSLKS[] {
  return [...list].sort((a, b) => {
    const slksDiff = getSlksRank(b.slksUsul) - getSlksRank(a.slksUsul);
    if (slksDiff !== 0) return slksDiff;

    const rankA = getPangkatRank(a.pegawai.kdPangkat, a.pegawai.namaPangkat);
    const rankB = getPangkatRank(b.pegawai.kdPangkat, b.pegawai.namaPangkat);
    if (rankB !== rankA) return rankB - rankA;

    const birthA = a.pegawai.nip ? a.pegawai.nip.replace(/\D/g, '').slice(0, 8) : '99999999';
    const birthB = b.pegawai.nip ? b.pegawai.nip.replace(/\D/g, '').slice(0, 8) : '99999999';
    const birthDiff = birthA.localeCompare(birthB);
    if (birthDiff !== 0) return birthDiff;

    return (a.pegawai.nama || '').localeCompare(b.pegawai.nama || '');
  });
}

export function getUsulanList(): UsulanSLKS[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.USULAN);
    if (!raw) {
      const sortedInitial = sortUsulanList(INITIAL_USULAN);
      localStorage.setItem(STORAGE_KEYS.USULAN, JSON.stringify(sortedInitial));
      return sortedInitial;
    }
    const parsed: UsulanSLKS[] = JSON.parse(raw);
    return sortUsulanList(parsed);
  } catch (err) {
    console.error('Error loading usulan:', err);
    return sortUsulanList(INITIAL_USULAN);
  }
}

export function saveUsulan(usulan: UsulanSLKS): UsulanSLKS[] {
  const current = getUsulanList();
  const idx = current.findIndex((u) => u.id === usulan.id);
  let updated: UsulanSLKS[];
  if (idx >= 0) {
    updated = [...current];
    updated[idx] = usulan;
  } else {
    updated = [usulan, ...current];
  }
  const sorted = sortUsulanList(updated);
  localStorage.setItem(STORAGE_KEYS.USULAN, JSON.stringify(sorted));
  savePegawai(usulan.pegawai);
  return sorted;
}

export function deleteUsulan(id: string): UsulanSLKS[] {
  const current = getUsulanList();
  const updated = current.filter((u) => u.id !== id);
  const sorted = sortUsulanList(updated);
  localStorage.setItem(STORAGE_KEYS.USULAN, JSON.stringify(sorted));
  return sorted;
}

export function replaceUsulanList(incoming: UsulanSLKS[]): UsulanSLKS[] {
  const sorted = sortUsulanList(incoming);
  localStorage.setItem(STORAGE_KEYS.USULAN, JSON.stringify(sorted));
  return sorted;
}
