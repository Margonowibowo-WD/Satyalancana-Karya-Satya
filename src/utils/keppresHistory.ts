import { UsulanSLKS } from '../types/slks';

export interface KeppresHistoryItem {
  noKeppres: string;
  tglKeppres: string;
  updatedAt: number;
}

const KEPPRES_HISTORY_KEY = 'slks_keppres_history_v1';
const MAX_KEPPRES_HISTORY = 10;

export function getKeppresHistory(usulanList: UsulanSLKS[] = []): KeppresHistoryItem[] {
  let stored: KeppresHistoryItem[] = [];
  try {
    const raw = localStorage.getItem(KEPPRES_HISTORY_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        stored = parsed.filter(
          (item): item is KeppresHistoryItem =>
            item && typeof item.noKeppres === 'string' && item.noKeppres.trim().length > 0
        );
      }
    }
  } catch {
    stored = [];
  }

  // Gabungkan riwayat dari usulan yang sudah pernah disimpan jika belum tercatat
  const map = new Map<string, KeppresHistoryItem>();
  for (const item of stored) {
    const key = item.noKeppres.trim().toLowerCase();
    if (!map.has(key)) {
      map.set(key, {
        noKeppres: item.noKeppres.trim(),
        tglKeppres: item.tglKeppres || '',
        updatedAt: item.updatedAt || 0,
      });
    }
  }

  for (const u of usulanList) {
    const no = (u.slksLamaNoKeppres || '').trim();
    const tgl = (u.slksLamaTglKeppres || '').trim();
    if (!no || no === '-') continue;
    const key = no.toLowerCase();
    if (!map.has(key)) {
      map.set(key, {
        noKeppres: no,
        tglKeppres: tgl,
        updatedAt: u.tanggalUsulan ? new Date(u.tanggalUsulan).getTime() : 0,
      });
    }
  }

  return Array.from(map.values())
    .sort((a, b) => b.updatedAt - a.updatedAt)
    .slice(0, MAX_KEPPRES_HISTORY);
}

export function saveKeppresToHistory(
  noKeppres: string,
  tglKeppres: string,
  usulanList: UsulanSLKS[] = []
): KeppresHistoryItem[] {
  const cleanNo = noKeppres.trim();
  const cleanTgl = tglKeppres.trim();
  if (!cleanNo || cleanNo === '-') {
    return getKeppresHistory(usulanList);
  }

  const current = getKeppresHistory(usulanList);
  const filtered = current.filter(
    (item) => item.noKeppres.trim().toLowerCase() !== cleanNo.toLowerCase()
  );

  const next: KeppresHistoryItem[] = [
    {
      noKeppres: cleanNo,
      tglKeppres: cleanTgl,
      updatedAt: Date.now(),
    },
    ...filtered,
  ].slice(0, MAX_KEPPRES_HISTORY);

  try {
    localStorage.setItem(KEPPRES_HISTORY_KEY, JSON.stringify(next));
  } catch {
    // Abaikan jika storage penuh
  }

  return next;
}
