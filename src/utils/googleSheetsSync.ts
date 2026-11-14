import { UsulanSLKS, PengaturanInstansi, Pegawai } from '../types/slks';
import { getPangkatName } from '../data/pangkatData';
import { GOOGLE_SHEET_CONFIG } from '../config/googleSheetConfig';

export interface SyncResult {
  success: boolean;
  message: string;
}

export interface LoadedSheetData {
  pengaturan: PengaturanInstansi | null;
  pegawai: Pegawai[];
  usulan: UsulanSLKS[];
}

export function getAppsScriptUrl(): string {
  return (GOOGLE_SHEET_CONFIG.APPS_SCRIPT_URL || '').trim();
}

export function isGoogleSheetConfigured(): boolean {
  return getAppsScriptUrl().startsWith('https://script.google.com/');
}

/**
 * Mengambil seluruh data dari Google Sheet (Master_Pengaturan, Master_Pegawai, Usulan_SLKS)
 * agar tetap tersimpan saat refresh atau dibuka di komputer lain.
 */
export async function fetchAllFromGoogleSheet(): Promise<LoadedSheetData | null> {
  const scriptUrl = getAppsScriptUrl();
  if (!scriptUrl) return null;

  try {
    const separator = scriptUrl.includes('?') ? '&' : '?';
    const response = await fetch(`${scriptUrl}${separator}action=loadAll&t=${Date.now()}`, {
      method: 'GET',
      redirect: 'follow',
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const data = await response.json();
    if (data && data.status === 'ok') {
      return {
        pengaturan: data.pengaturan || null,
        pegawai: Array.isArray(data.pegawai) ? data.pegawai : [],
        usulan: Array.isArray(data.usulan) ? data.usulan : [],
      };
    }
    return null;
  } catch (error) {
    console.error('Gagal memuat data dari Google Sheet:', error);
    return null;
  }
}

/**
 * Menyimpan semua pengaturan Master Data (Kabupaten, Provinsi, Kode Wilayah, Periode)
 * ke dalam tab Master_Pengaturan di Google Sheet.
 */
export async function syncPengaturanToGoogleSheet(
  config: PengaturanInstansi
): Promise<SyncResult> {
  const scriptUrl = getAppsScriptUrl();
  if (!scriptUrl) {
    return {
      success: false,
      message: 'URL Apps Script belum diisi di src/config/googleSheetConfig.ts',
    };
  }

  try {
    await fetch(scriptUrl, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({
        action: 'simpanPengaturan',
        kabKota: config.kabKota,
        provinsi: config.provinsi,
        kdWil: config.kdWil,
        bulanPengusulan: config.bulanPengusulan || 8,
        tahunPengusulan: config.tahunPengusulan || 2026,
      }),
    });

    return {
      success: true,
      message: 'Pengaturan Master Data berhasil disimpan ke Google Sheet!',
    };
  } catch (error: any) {
    console.error('Error syncing pengaturan:', error);
    return {
      success: false,
      message: `Gagal menyimpan pengaturan ke Google Sheet: ${error?.message || 'Koneksi error'}`,
    };
  }
}

/**
 * Menyimpan daftar Master Pegawai hasil impor ke tab Master_Pegawai di Google Sheet.
 */
export async function syncPegawaiListToGoogleSheet(
  pegawaiList: Pegawai[]
): Promise<SyncResult> {
  const scriptUrl = getAppsScriptUrl();
  if (!scriptUrl) {
    return {
      success: false,
      message: 'URL Apps Script belum diisi di src/config/googleSheetConfig.ts',
    };
  }

  try {
    await fetch(scriptUrl, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({
        action: 'simpanPegawai',
        pegawaiList: pegawaiList.map((p) => ({
          nip: p.nip,
          nama: p.nama,
          kdPangkat: p.kdPangkat,
          namaPangkat: p.namaPangkat,
          jabatan: p.jabatan,
          unitKerja: p.unitKerja,
          jenisKelamin: p.jenisKelamin,
          tanggalLahir: p.tanggalLahir,
          tmtCpns: p.tmtCpns,
        })),
      }),
    });

    return {
      success: true,
      message: `${pegawaiList.length} data pegawai berhasil disimpan ke Google Sheet!`,
    };
  } catch (error: any) {
    console.error('Error syncing pegawai list:', error);
    return {
      success: false,
      message: `Gagal menyimpan pegawai ke Google Sheet: ${error?.message || 'Koneksi error'}`,
    };
  }
}

/**
 * Mengirim / memperbarui satu usulan SLKS ke tab Usulan_SLKS di Google Sheet.
 */
export async function sendUsulanToGoogleAppsScript(
  usulan: UsulanSLKS,
  config?: PengaturanInstansi
): Promise<SyncResult> {
  const scriptUrl = getAppsScriptUrl();
  if (!scriptUrl) {
    return {
      success: false,
      message: 'URL Apps Script belum diisi di src/config/googleSheetConfig.ts',
    };
  }

  const payload = {
    action: 'tambahUsulan',
    id: usulan.id,
    tanggalUsulan: usulan.tanggalUsulan,
    nip: usulan.pegawai.nip,
    nama: usulan.pegawai.nama,
    kdPangkat: usulan.pegawai.kdPangkat,
    namaPangkat: getPangkatName(usulan.pegawai.kdPangkat, usulan.pegawai.namaPangkat),
    jabatan: usulan.pegawai.jabatan,
    unitKerja: usulan.pegawai.unitKerja,
    jenisKelamin: usulan.pegawai.jenisKelamin,
    tanggalLahir: usulan.pegawai.tanggalLahir,
    tmtCpns: usulan.pegawai.tmtCpns,
    noSkHukdis: usulan.pegawai.noSkHukdis || '',
    tmtHukdis: usulan.pegawai.tmtHukdis || '',
    noSkCltn: usulan.pegawai.noSkCltn || '',
    tmtCltn: usulan.pegawai.tmtCltn || '',
    slksLamaTingkat: usulan.slksLamaTingkat || '',
    slksLamaNoKeppres: usulan.slksLamaNoKeppres || '',
    slksLamaTglKeppres: usulan.slksLamaTglKeppres || '',
    slksUsul: usulan.slksUsul,
    mkPnsTahun: usulan.mkPnsTahun,
    mkPnsBulan: usulan.mkPnsBulan,
    bulanPengusulan: usulan.bulanPengusulan,
    tahunPengusulan: usulan.tahunPengusulan,
    statusKelayakan: usulan.statusKelayakan,
    keteranganTms: usulan.keteranganTms || '',
    kabKota: config?.kabKota || usulan.pegawai.kabKota,
    provinsi: config?.provinsi || usulan.pegawai.provinsi,
    kdWil: config?.kdWil || usulan.pegawai.kdWil,
  };

  try {
    await fetch(scriptUrl, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload),
    });

    return {
      success: true,
      message: 'Usulan berhasil disimpan ke Google Sheet!',
    };
  } catch (error: any) {
    console.error('Error syncing to Google Apps Script:', error);
    return {
      success: false,
      message: `Gagal mengirim ke Google Sheet: ${error?.message || 'Koneksi error'}`,
    };
  }
}

/**
 * Menghapus satu usulan dari tab Usulan_SLKS di Google Sheet.
 */
export async function deleteUsulanFromGoogleSheet(id: string): Promise<SyncResult> {
  const scriptUrl = getAppsScriptUrl();
  if (!scriptUrl) {
    return { success: false, message: 'Apps Script belum dikonfigurasi' };
  }

  try {
    await fetch(scriptUrl, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({
        action: 'hapusUsulan',
        id,
      }),
    });
    return { success: true, message: 'Usulan dihapus dari Google Sheet.' };
  } catch (error: any) {
    console.error('Error deleting from Google Sheet:', error);
    return { success: false, message: error?.message || 'Gagal menghapus dari Google Sheet' };
  }
}
