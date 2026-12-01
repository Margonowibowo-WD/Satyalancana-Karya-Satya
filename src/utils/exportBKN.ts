import { UsulanSLKS, PengaturanInstansi } from '../types/slks';
import { getPangkatName } from '../data/pangkatData';
import { sortUsulanList } from './storage';
import { formatJabatanAtauUnitKerja, formatNamaDanGelar } from './textFormatter';

export interface BKNRowData {
  no: number;
  nip: string;
  nama: string;
  pangkat: string;
  jabatan: string;
  slksLama: string;
  noKeppres: string;
  tglKeppres: string;
  slksUsul: string;
  kdWil: string;
}

export function formatJabatanLengkapBKN(
  jabatan?: string,
  unitKerja?: string,
  kabKota?: string,
  provinsi?: string
): string {
  const rawJabatan = formatJabatanAtauUnitKerja((jabatan || '').trim());
  const rawUnit = formatJabatanAtauUnitKerja((unitKerja || '').trim());
  const rawKab = (kabKota || '').trim();
  const rawProv = (provinsi || '').trim();

  const provFormatted = rawProv
    ? /^prov\.?/i.test(rawProv)
      ? rawProv
      : `Prov. ${rawProv}`
    : '';

  const parts = [rawJabatan, rawUnit, rawKab, provFormatted].filter(
    (part) => part && part !== '-'
  );

  return parts.join(' ').replace(/\s+/g, ' ').trim();
}

export function prepareBKNRows(
  usulanList: UsulanSLKS[],
  pengaturan?: PengaturanInstansi
): BKNRowData[] {
  const sorted = sortUsulanList(usulanList);
  return sorted.map((item, idx) => {
    const namaPangkat = getPangkatName(item.pegawai.kdPangkat, item.pegawai.namaPangkat);
    const kabKota = pengaturan?.kabKota || item.pegawai.kabKota;
    const provinsi = pengaturan?.provinsi || item.pegawai.provinsi;
    const kdWil = pengaturan?.kdWil || item.pegawai.kdWil || '-';

    const jabatanLengkap = formatJabatanLengkapBKN(
      item.pegawai.jabatan,
      item.pegawai.unitKerja,
      kabKota,
      provinsi
    );

    return {
      no: idx + 1,
      nip: item.pegawai.nip,
      nama: formatNamaDanGelar(item.pegawai.nama),
      pangkat: namaPangkat,
      jabatan: jabatanLengkap,
      slksLama: item.slksLamaTingkat || item.pegawai.riwayatSlks?.[0]?.tingkat || '-',
      noKeppres: item.slksLamaNoKeppres || item.pegawai.riwayatSlks?.[0]?.noKeppres || '-',
      tglKeppres: item.slksLamaTglKeppres || item.pegawai.riwayatSlks?.[0]?.tglKeppres || '-',
      slksUsul: item.slksUsul,
      kdWil,
    };
  });
}

/**
 * Ekspor ke file CSV 10 Kolom dengan format Text untuk NIP
 * Menggunakan formula ="NIP" agar Excel tidak mengubah 18 digit NIP menjadi notasi ilmiah.
 */
export function exportToCSV10Kolom(
  rows: BKNRowData[],
  fileName = `Nominatif_SLKS_10_Kolom_${new Date().toISOString().slice(0, 10)}.csv`
) {
  const headers = [
    'No',
    'NIP',
    'Nama',
    'Pangkat',
    'Jabatan',
    'SlksLama',
    'NoKeppres',
    'TglKeppres',
    'SlksUsul',
    'KdWil',
  ];

  const escapeCSV = (val: string | number) => {
    const str = String(val);
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const csvBody = rows.map((r) => {
    const nipCell = `="${r.nip}"`;
    return [
      r.no,
      nipCell,
      escapeCSV(r.nama),
      escapeCSV(r.pangkat),
      escapeCSV(r.jabatan),
      escapeCSV(r.slksLama),
      escapeCSV(r.noKeppres),
      escapeCSV(r.tglKeppres),
      escapeCSV(r.slksUsul),
      escapeCSV(r.kdWil),
    ].join(',');
  });

  const content = ['sep=,', headers.join(','), ...csvBody].join('\r\n');

  const blob = new Blob(['\uFEFF' + content], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
