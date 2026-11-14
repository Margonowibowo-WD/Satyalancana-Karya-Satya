/**
 * ============================================================================
 * KONFIGURASI PERMANEN GOOGLE SHEET & APPS SCRIPT (UBAH DI SINI SAJA)
 * ============================================================================
 * Cukup ubah nilai di file ini jika Anda mengganti Google Sheet baru.
 *
 * Cara mengisi:
 * 1. Buka Google Sheet Anda -> Ekstensi -> Apps Script.
 * 2. Salin & tempel seluruh kode dari file `GOOGLE_APPS_SCRIPT.gs` di folder utama proyek ini.
 * 3. Klik Terapkan (Deploy) -> Penerapan baru -> Aplikasi Web (Web app).
 *    - Jalankan sebagai: Saya (Me)
 *    - Siapa yang memiliki akses: Siapa saja (Anyone)
 * 4. Salin URL Aplikasi Web (berakhiran /exec) lalu tempel ke `APPS_SCRIPT_URL` di bawah ini.
 */

export const GOOGLE_SHEET_CONFIG = {
  // Tempel URL Web App Google Apps Script Anda di dalam tanda kutip di bawah ini:
  // Contoh: 'https://script.google.com/macros/s/AKfycbxxxxxxxxxxxxxxxxx/exec'
  APPS_SCRIPT_URL: 'https://script.google.com/macros/s/AKfycbxA-vQJqWXJhR2ey3bMCUgs6EXH31jU6vt5Q7LSWsmgxicqOvlJK0Q4NKE9oV8NaxR8Hw/exec',

  // Pengaturan bawaan jika Google Sheet belum diisi / sedang offline:
  DEFAULT_WILAYAH: {
    namaInstansi: 'Pemerintah Kabupaten Mukomuko',
    kabKota: 'Kab. Mukomuko',
    provinsi: 'Prov. Bengkulu',
    kdWil: '11704',
    bulanPengusulan: 11,
    tahunPengusulan: 2027,
  },
};
