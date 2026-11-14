import { GOOGLE_SHEET_CONFIG } from '../config/googleSheetConfig';
import { PengaturanInstansi } from '../types/slks';

export const DEFAULT_PENGATURAN_INSTANSI: PengaturanInstansi = {
  namaInstansi: `Pemerintah ${GOOGLE_SHEET_CONFIG.DEFAULT_WILAYAH.kabKota}`,
  kabKota: GOOGLE_SHEET_CONFIG.DEFAULT_WILAYAH.kabKota,
  provinsi: GOOGLE_SHEET_CONFIG.DEFAULT_WILAYAH.provinsi,
  kdWil: GOOGLE_SHEET_CONFIG.DEFAULT_WILAYAH.kdWil,
  bulanPengusulan: GOOGLE_SHEET_CONFIG.DEFAULT_WILAYAH.bulanPengusulan,
  tahunPengusulan: GOOGLE_SHEET_CONFIG.DEFAULT_WILAYAH.tahunPengusulan,
};
