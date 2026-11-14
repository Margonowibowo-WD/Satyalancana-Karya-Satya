export type TingkatSLKS = 'X' | 'XX' | 'XXX'; // 10 Tahun (X), 20 Tahun (XX), 30 Tahun (XXX)

export type StatusKelayakan = 'MS' | 'TMS'; // Memenuhi Syarat | Tidak Memenuhi Syarat

export type StatusUsulan =
  | 'Draf'
  | 'Diusulkan ke BKN'
  | 'Diverifikasi BKN'
  | 'Disetujui Setmilpres'
  | 'Keppres Terbit'
  | 'Perlu Perbaikan (TMS)';

export interface RiwayatSLKS {
  id: string;
  tingkat: TingkatSLKS;
  label: string;
  noKeppres: string;
  tglKeppres: string; // YYYY-MM-DD
}

export interface Pegawai {
  nip: string; // 18 digit
  nama: string;
  gelarDepan?: string;
  gelarBelakang?: string;
  kdPangkat: string;
  namaPangkat: string;
  jabatan: string;
  unitKerja: string;
  instansi: string;
  kabKota: string;
  provinsi: string;
  kdWil: string;
  jenisKelamin: 'Laki-laki' | 'Perempuan';
  tanggalLahir: string;
  tmtCpns: string; // YYYY-MM-DD
  tmtPns?: string; // YYYY-MM-DD

  // Data Hukuman Disiplin & Cuti
  noSkHukdis?: string;
  tmtHukdis?: string;
  jenisHukdis?: string;
  noSkCltn?: string;
  tmtCltn?: string;
  durasiCltnBulan?: number;

  // Riwayat SLKS yang pernah didapat
  riwayatSlks?: RiwayatSLKS[];
}

export interface UsulanSLKS {
  id: string;
  idPegawai: string;
  pegawai: Pegawai;

  // Perhitungan Masa Kerja pada saat pengusulan
  mkPnsTahun: number;
  mkPnsBulan: number;
  mkHukdisTahun: number;
  mkHukdisBulan: number;

  // SLKS Lama (yang sudah diperoleh)
  slksLamaTingkat?: TingkatSLKS | '';
  slksLamaNoKeppres?: string;
  slksLamaTglKeppres?: string;

  // SLKS yang diusulkan
  slksUsul: TingkatSLKS;
  bulanPengusulan: number;
  tahunPengusulan: number;

  // Evaluasi Kelayakan
  statusKelayakan: StatusKelayakan;
  keteranganTms?: string;

  // Metadata internal
  statusUsulan: StatusUsulan;
  tanggalUsulan: string;
  catatanVerifikator?: string;
  noKeppres?: string;
  tglKeppres?: string;
}

export interface PangkatGolongan {
  kode: string;
  golongan: string;
  nama: string;
  jenjang: 'Juru' | 'Pengatur' | 'Penata' | 'Pembina';
}

export interface PengaturanInstansi {
  namaInstansi: string;
  kabKota: string;
  provinsi: string;
  kdWil: string;
  bulanPengusulan?: number;
  tahunPengusulan?: number;
}
