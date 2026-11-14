import { GOOGLE_SHEET_CONFIG } from '../config/googleSheetConfig';
import { PengaturanInstansi } from '../types/slks';

const defaultWilayah = GOOGLE_SHEET_CONFIG.DEFAULT_WILAYAH as {
  namaInstansi?: string;
  kabKota: string;
  provinsi: string;
  kdWil: string;
  bulanPengusulan?: number;
  tahunPengusulan?: number;
};

export const DEFAULT_PENGATURAN_INSTANSI: PengaturanInstansi = {
  namaInstansi: defaultWilayah.namaInstansi || `Pemerintah ${defaultWilayah.kabKota}`,
  kabKota: defaultWilayah.kabKota,
  provinsi: defaultWilayah.provinsi,
  kdWil: defaultWilayah.kdWil,
  bulanPengusulan: defaultWilayah.bulanPengusulan,
  tahunPengusulan: defaultWilayah.tahunPengusulan,
};
