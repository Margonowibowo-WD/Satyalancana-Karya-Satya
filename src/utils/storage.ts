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
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((p): p is Pegawai => Boolean(p && typeof p === 'object' && p.nip))
      : SAMPLE_PEGAWAI;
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
  const validList = Array.isArray(incoming)
    ? incoming.filter((p) => p && typeof p === 'object' && p.nip && String(p.nip).length >= 18)
    : [];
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
  const tryResolveWeight = (raw?: unknown): number => {
    if (raw === null || raw === undefined || raw === '') return 0;
    const str = String(raw).trim();
    if (!str) return 0;

    const clean = str
      .toUpperCase()
      .replace(/\s+/g, '')
      .replace(/\./g, '/')
      .replace(/^GOL\/?/, '');
    if (PANGKAT_WEIGHTS[clean]) return PANGKAT_WEIGHTS[clean];

    const resolved = resolvePangkat(str);
    const resolvedUpper = String(resolved.kode || '').trim().toUpperCase();
    return PANGKAT_WEIGHTS[resolvedUpper] || 0;
  };

  const rankFromCode = tryResolveWeight(kdPangkat);
  if (rankFromCode > 0) return rankFromCode;

  return tryResolveWeight(namaPangkat);
}

export function getSlksRank(tingkat?: string): number {
  const clean = String(tingkat || '').trim().toUpperCase();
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
  if (!Array.isArray(list)) return [];
  const validList = list.filter((u): u is UsulanSLKS => Boolean(u && u.pegawai));
  return [...validList].sort((a, b) => {
    const slksDiff = getSlksRank(b.slksUsul) - getSlksRank(a.slksUsul);
    if (slksDiff !== 0) return slksDiff;

    const rankA = getPangkatRank(a.pegawai?.kdPangkat, a.pegawai?.namaPangkat);
    const rankB = getPangkatRank(b.pegawai?.kdPangkat, b.pegawai?.namaPangkat);
    if (rankB !== rankA) return rankB - rankA;

    const birthA = a.pegawai?.nip ? String(a.pegawai.nip).replace(/\D/g, '').slice(0, 8) : '99999999';
    const birthB = b.pegawai?.nip ? String(b.pegawai.nip).replace(/\D/g, '').slice(0, 8) : '99999999';
    const birthDiff = birthA.localeCompare(birthB);
    if (birthDiff !== 0) return birthDiff;

    return String(a.pegawai?.nama || '').localeCompare(String(b.pegawai?.nama || ''));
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
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return sortUsulanList(INITIAL_USULAN);
    }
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
