import React, { useState, useEffect } from 'react';
import { Pegawai, UsulanSLKS, TingkatSLKS, StatusKelayakan, PengaturanInstansi } from '../types/slks';
import { DAFTAR_PANGKAT_GOLONGAN, DAFTAR_BULAN } from '../data/pangkatData';
import { parseNIP, hitungMasaKerja, evaluasiKelayakanSLKS } from '../utils/nipParser';
import { sendUsulanToGoogleAppsScript, isGoogleSheetConfigured } from '../utils/googleSheetsSync';
import { MedalBadge } from './MedalBadge';
import {
  Search,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  Save,
  Clock,
  User,
  ShieldCheck,
  Lock,
  X,
  UserSearch,
} from 'lucide-react';

interface FormUsulanSLKSProps {
  pegawaiList: Pegawai[];
  usulanList: UsulanSLKS[];
  onSaveUsulan: (usulan: UsulanSLKS) => void;
  selectedUsulanForEdit?: UsulanSLKS | null;
  onEditExisting?: (usulan: UsulanSLKS) => void;
  onClearEdit?: () => void;
  pengaturan: PengaturanInstansi;
}

export const FormUsulanSLKS: React.FC<FormUsulanSLKSProps> = ({
  pegawaiList,
  usulanList,
  onSaveUsulan,
  selectedUsulanForEdit,
  onEditExisting,
  onClearEdit,
  pengaturan,
}) => {
  const [searchNip, setSearchNip] = useState('');
  const [filteredPegawai, setFilteredPegawai] = useState<Pegawai[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);

  // Biodata Pegawai
  const [nip, setNip] = useState('');
  const [nama, setNama] = useState('');
  const [kdPangkat, setKdPangkat] = useState('III/a');
  const [jabatan, setJabatan] = useState('');
  const [unitKerja, setUnitKerja] = useState('');
  const kabKota = pengaturan.kabKota;
  const provinsi = pengaturan.provinsi;
  const kdWil = pengaturan.kdWil;

  // Data Kelahiran & TMT CPNS
  const [jenisKelamin, setJenisKelamin] = useState<'Laki-laki' | 'Perempuan'>('Laki-laki');
  const [tanggalLahir, setTanggalLahir] = useState('');
  const [tmtCpns, setTmtCpns] = useState('');

  // Hukdis & CLTN
  const [noSkHukdis, setNoSkHukdis] = useState('');
  const [tmtHukdis, setTmtHukdis] = useState('');
  const [noSkCltn, setNoSkCltn] = useState('');
  const [tmtCltn, setTmtCltn] = useState('');

  // SLKS Lama & Usulan
  const [slksLamaTingkat, setSlksLamaTingkat] = useState<TingkatSLKS | ''>('');
  const [slksLamaNoKeppres, setSlksLamaNoKeppres] = useState('');
  const [slksLamaTglKeppres, setSlksLamaTglKeppres] = useState('');

  const [slksUsul, setSlksUsul] = useState<TingkatSLKS>('X');
  const bulanPengusulan = pengaturan.bulanPengusulan || 8;
  const tahunPengusulan = pengaturan.tahunPengusulan || 2026;

  // Kelayakan
  const [statusKelayakan, setStatusKelayakan] = useState<StatusKelayakan>('MS');
  const [keteranganTms, setKeteranganTms] = useState('');

  // Toast di atas layar
  const [toast, setToast] = useState<{ type: 'success' | 'error' | 'warning'; message: string } | null>(null);

  const showToast = (type: 'success' | 'error' | 'warning', message: string) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 4500);
  };

  // Cek apakah NIP yang sedang diinput sudah ada di Daftar Usulan (kecuali sedang mengedit data tersebut)
  const cleanCurrentNip = nip.replace(/\D/g, '');
  const duplicateUsulan =
    cleanCurrentNip.length === 18
      ? usulanList.find(
          (u) => u.pegawai.nip === cleanCurrentNip && u.id !== selectedUsulanForEdit?.id
        )
      : undefined;

  // Mode edit usulan
  useEffect(() => {
    if (selectedUsulanForEdit) {
      const p = selectedUsulanForEdit.pegawai;
      setNip(p.nip);
      setSearchNip(p.nip);
      setNama(p.nama);
      setKdPangkat(p.kdPangkat || 'III/a');
      setJabatan(p.jabatan || '');
      setUnitKerja(p.unitKerja || '');
      setJenisKelamin(p.jenisKelamin || 'Laki-laki');
      setTanggalLahir(p.tanggalLahir || '');
      setTmtCpns(p.tmtCpns || '');
      setNoSkHukdis(p.noSkHukdis || '');
      setTmtHukdis(p.tmtHukdis || '');
      setNoSkCltn(p.noSkCltn || '');
      setTmtCltn(p.tmtCltn || '');

      setSlksLamaTingkat(selectedUsulanForEdit.slksLamaTingkat || '');
      setSlksLamaNoKeppres(selectedUsulanForEdit.slksLamaNoKeppres || '');
      setSlksLamaTglKeppres(selectedUsulanForEdit.slksLamaTglKeppres || '');

      setSlksUsul(selectedUsulanForEdit.slksUsul);
      setStatusKelayakan(selectedUsulanForEdit.statusKelayakan);
      setKeteranganTms(selectedUsulanForEdit.keteranganTms || '');
    }
  }, [selectedUsulanForEdit]);

  const mkPns = hitungMasaKerja(tmtCpns, tahunPengusulan, bulanPengusulan, 0);
  const mkHukdis = noSkHukdis ? { tahun: 1, bulan: 0 } : { tahun: 0, bulan: 0 };

  useEffect(() => {
    if (!tmtCpns) return;
    const riwayatTingkat = slksLamaTingkat ? [slksLamaTingkat] : [];
    const hasil = evaluasiKelayakanSLKS({
      tingkatUsul: slksUsul,
      masaKerjaTahun: mkPns.tahun,
      masaKerjaBulan: mkPns.bulan,
      noSkHukdis,
      noSkCltn,
      durasiCltnBulan: 0,
      riwayatTingkatSebelumnya: riwayatTingkat,
    });
    setStatusKelayakan(hasil.status);
    setKeteranganTms(hasil.status === 'TMS' ? hasil.alasan : '');
  }, [slksUsul, tmtCpns, mkPns.tahun, mkPns.bulan, noSkHukdis, noSkCltn, slksLamaTingkat]);

  const notifyIfAlreadyProposed = (targetNip: string) => {
    const clean = targetNip.replace(/\D/g, '');
    if (clean.length < 18) return;
    const existing = usulanList.find(
      (u) => u.pegawai.nip === clean && u.id !== selectedUsulanForEdit?.id
    );
    if (existing) {
      showToast(
        'warning',
        `Pegawai a.n. ${existing.pegawai.nama} (NIP ${existing.pegawai.nip}) sudah pernah diusulkan pada SLKS ${existing.slksUsul}.`
      );
    }
  };

  const handleNipChange = (val: string) => {
    setNip(val);
    setSearchNip(val);

    const parsed = parseNIP(val);
    if (parsed.isValid && parsed.tmtCpns) {
      setTmtCpns(parsed.tmtCpns);
      if (parsed.tanggalLahir) setTanggalLahir(parsed.tanggalLahir);
      if (parsed.jenisKelamin) setJenisKelamin(parsed.jenisKelamin);

      const existingPegawai = pegawaiList.find((p) => p.nip === parsed.rawNip);
      if (existingPegawai) {
        fillPegawaiData(existingPegawai);
      } else {
        notifyIfAlreadyProposed(parsed.rawNip);
      }
    }
  };

  const handleSearchInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setSearchNip(val);
    if (val.trim().length > 1) {
      const q = val.toLowerCase();
      const matches = pegawaiList.filter(
        (p) => p.nip.includes(q) || p.nama.toLowerCase().includes(q)
      );
      setFilteredPegawai(matches);
      setShowDropdown(true);
    } else {
      setShowDropdown(false);
    }
  };

  const fillPegawaiData = (p: Pegawai) => {
    setNip(p.nip);
    setSearchNip(p.nip);
    setNama(p.nama);
    setKdPangkat(p.kdPangkat);
    setJabatan(p.jabatan);
    setUnitKerja(p.unitKerja);
    setJenisKelamin(p.jenisKelamin);
    setTanggalLahir(p.tanggalLahir);
    setTmtCpns(p.tmtCpns);
    setNoSkHukdis(p.noSkHukdis || '');
    setTmtHukdis(p.tmtHukdis || '');
    setNoSkCltn(p.noSkCltn || '');
    setTmtCltn(p.tmtCltn || '');

    if (p.riwayatSlks && p.riwayatSlks.length > 0) {
      const last = p.riwayatSlks[p.riwayatSlks.length - 1];
      setSlksLamaTingkat(last.tingkat);
      setSlksLamaNoKeppres(last.noKeppres);
      setSlksLamaTglKeppres(last.tglKeppres);

      if (last.tingkat === 'X') setSlksUsul('XX');
      else if (last.tingkat === 'XX') setSlksUsul('XXX');
    } else {
      setSlksLamaTingkat('');
      setSlksLamaNoKeppres('');
      setSlksLamaTglKeppres('');
      setSlksUsul('X');
    }
    setShowDropdown(false);
    notifyIfAlreadyProposed(p.nip);
  };

  const handleReset = () => {
    setSearchNip('');
    setNip('');
    setNama('');
    setKdPangkat('III/a');
    setJabatan('');
    setUnitKerja('');
    setTanggalLahir('');
    setTmtCpns('');
    setJenisKelamin('Laki-laki');
    setNoSkHukdis('');
    setTmtHukdis('');
    setNoSkCltn('');
    setTmtCltn('');
    setSlksLamaTingkat('');
    setSlksLamaNoKeppres('');
    setSlksLamaTglKeppres('');
    setSlksUsul('X');
    setStatusKelayakan('MS');
    setKeteranganTms('');
    if (onClearEdit) onClearEdit();
  };

  const handleSimpan = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanNip = nip.replace(/\D/g, '');
    if (cleanNip.length < 18) {
      showToast('error', 'NIP Pegawai harus terdiri dari 18 digit angka.');
      return;
    }
    if (!nama.trim()) {
      showToast('error', 'Nama Pegawai wajib diisi.');
      return;
    }

    // Cegah duplikasi berdasarkan NIP
    const existingByNip = usulanList.find(
      (u) => u.pegawai.nip === cleanNip && u.id !== selectedUsulanForEdit?.id
    );
    if (existingByNip) {
      showToast(
        'error',
        `Tidak dapat menyimpan: NIP ${cleanNip} a.n. ${existingByNip.pegawai.nama} sudah ada di Daftar Usulan.`
      );
      return;
    }

    const pangkatObj = DAFTAR_PANGKAT_GOLONGAN.find((p) => p.kode === kdPangkat);
    const namaPangkat = pangkatObj ? pangkatObj.nama : 'Penata';

    const riwayatList = slksLamaTingkat
      ? [
          {
            id: `RW-${Date.now()}`,
            tingkat: slksLamaTingkat,
            label:
              slksLamaTingkat === 'X'
                ? '10 Tahun'
                : slksLamaTingkat === 'XX'
                ? '20 Tahun'
                : '30 Tahun',
            noKeppres: slksLamaNoKeppres || '-',
            tglKeppres: slksLamaTglKeppres || '',
          },
        ]
      : [];

    const pegawaiObj: Pegawai = {
      nip: cleanNip,
      nama: nama.trim(),
      kdPangkat,
      namaPangkat,
      jabatan: jabatan.trim(),
      unitKerja: unitKerja.trim(),
      instansi: pengaturan.namaInstansi,
      kabKota,
      provinsi,
      kdWil,
      jenisKelamin,
      tanggalLahir: tanggalLahir || '1985-01-01',
      tmtCpns: tmtCpns || '2010-01-01',
      tmtPns: tmtCpns || '2011-01-01',
      noSkHukdis: noSkHukdis || undefined,
      tmtHukdis: tmtHukdis || undefined,
      noSkCltn: noSkCltn || undefined,
      tmtCltn: tmtCltn || undefined,
      riwayatSlks: riwayatList,
    };

    const isEditingReal = Boolean(
      selectedUsulanForEdit && usulanList.some((u) => u.id === selectedUsulanForEdit.id)
    );

    const usulanObj: UsulanSLKS = {
      id: isEditingReal && selectedUsulanForEdit ? selectedUsulanForEdit.id : `USL-${Date.now()}`,
      idPegawai: pegawaiObj.nip,
      pegawai: pegawaiObj,
      mkPnsTahun: mkPns.tahun,
      mkPnsBulan: mkPns.bulan,
      mkHukdisTahun: mkHukdis.tahun,
      mkHukdisBulan: mkHukdis.bulan,
      slksLamaTingkat,
      slksLamaNoKeppres,
      slksLamaTglKeppres,
      slksUsul,
      bulanPengusulan,
      tahunPengusulan,
      statusKelayakan,
      keteranganTms: statusKelayakan === 'TMS' ? keteranganTms : '',
      statusUsulan: statusKelayakan === 'MS' ? 'Diusulkan ke BKN' : 'Perlu Perbaikan (TMS)',
      tanggalUsulan: new Date().toISOString().split('T')[0],
    };

    onSaveUsulan(usulanObj);
    handleReset();

    if (isGoogleSheetConfigured()) {
      sendUsulanToGoogleAppsScript(usulanObj, pengaturan).then((res) => {
        if (res.success) {
          showToast('success', `Usulan ${usulanObj.pegawai.nama} tersimpan & tersinkron ke Google Sheet.`);
        } else {
          showToast('success', `Usulan ${usulanObj.pegawai.nama} tersimpan di perangkat.`);
        }
      });
    } else {
      showToast('success', `Usulan ${usulanObj.pegawai.nama} berhasil disimpan.`);
    }
  };

  const bulanLabel = DAFTAR_BULAN.find((b) => b.value === bulanPengusulan)?.label || 'Agustus';

  return (
    <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-3 sm:py-4 flex-1 flex flex-col gap-3">
      {/* Notifikasi di ATAS Layar */}
      {toast && (
        <div
          className={`fixed top-16 left-1/2 -translate-x-1/2 z-50 px-5 py-3 rounded-xl shadow-xl flex items-center gap-2.5 text-xs sm:text-sm font-semibold text-white max-w-xl w-[calc(100%-2rem)] sm:w-auto ${
            toast.type === 'success'
              ? 'bg-emerald-800'
              : toast.type === 'warning'
              ? 'bg-amber-700'
              : 'bg-rose-700'
          }`}
        >
          {toast.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-200 shrink-0" />
          ) : (
            <AlertTriangle className="w-4 h-4 text-amber-200 shrink-0" />
          )}
          <span className="flex-1">{toast.message}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            className="text-white/70 hover:text-white cursor-pointer"
            aria-label="Tutup notifikasi"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Judul Besar + Pembuatnya */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-2 pb-1 border-b border-slate-200/80 shrink-0">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900">
            {selectedUsulanForEdit && usulanList.some((u) => u.id === selectedUsulanForEdit.id)
              ? 'Edit Usulan Satyalancana Karya Satya'
              : 'Pengusulan Satyalancana Karya Satya'}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Oleh <strong className="text-teal-800 font-semibold">Margono Wibowo</strong> · BKPSDM Kabupaten Mukomuko
          </p>
        </div>
        <div className="flex items-center gap-3 text-xs text-slate-600 font-medium shrink-0">
          {selectedUsulanForEdit && (
            <button
              type="button"
              onClick={handleReset}
              className="text-xs font-semibold text-rose-700 hover:text-rose-900 underline cursor-pointer"
            >
              Batal Edit
            </button>
          )}
          <span>
            {kabKota}, {provinsi} · <span className="font-mono text-slate-800 font-semibold">{kdWil}</span> · {bulanLabel} {tahunPengusulan}
          </span>
        </div>
      </div>

      {/* Peringatan jika NIP sudah pernah diusulkan */}
      {duplicateUsulan && (
        <div className="bg-amber-50 border border-amber-300 rounded-xl px-4 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-amber-950 shrink-0">
          <div className="flex items-center gap-2 font-semibold">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
            <span>
              Pegawai a.n. <strong>{duplicateUsulan.pegawai.nama}</strong> (NIP {duplicateUsulan.pegawai.nip}) sudah pernah diusulkan untuk <strong>SLKS {duplicateUsulan.slksUsul}</strong>. Data ganda tidak dapat disimpan.
            </span>
          </div>
          {onEditExisting && (
            <button
              type="button"
              onClick={() => onEditExisting(duplicateUsulan)}
              className="px-3 py-1 bg-amber-700 hover:bg-amber-800 text-white rounded-lg font-bold text-xs cursor-pointer shrink-0 self-start sm:self-auto"
            >
              Edit Usulan Yang Ada
            </button>
          )}
        </div>
      )}

      {/* Main 2-Column Full-Height Desktop Grid */}
      <form onSubmit={handleSimpan} className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* KOLOM KIRI (7 col): PENCARIAN NIP & NAMA YANG MENONJOL + BIODATA */}
        <div className="lg:col-span-7 flex flex-col gap-3">
          {/* Fitur Cari NIP & Nama */}
          <div className="relative bg-teal-900 text-white rounded-xl p-3 sm:p-3.5 shadow-sm shrink-0">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <UserSearch className="w-4 h-4 text-amber-300" />
                <span className="text-xs font-bold tracking-wide text-teal-50">
                  Cari & Muat Data Pegawai Otomatis (NIP / Nama)
                </span>
              </div>
              <span className="text-[11px] text-teal-200/80 hidden sm:inline font-mono">
                {pegawaiList.length} ASN tersedia
              </span>
            </div>

            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchNip}
                  onChange={handleSearchInputChange}
                  placeholder="Ketik 18 digit NIP atau nama pegawai..."
                  className="w-full pl-10 pr-9 py-2.5 bg-white text-slate-900 placeholder:text-slate-400 rounded-lg text-sm font-medium focus:outline-none focus:ring-2 focus:ring-amber-300"
                />
                {searchNip && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchNip('');
                      setShowDropdown(false);
                    }}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
                    aria-label="Bersihkan pencarian"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
              <button
                type="button"
                onClick={() => handleNipChange(searchNip)}
                className="px-4 py-2.5 bg-amber-400 hover:bg-amber-300 text-slate-950 rounded-lg text-xs sm:text-sm font-bold transition-colors cursor-pointer shrink-0"
              >
                Muat Data
              </button>
            </div>

            {showDropdown && (
              <div className="absolute z-40 left-0 right-0 top-full mt-1.5 bg-white border border-slate-200 rounded-xl shadow-xl max-h-60 overflow-y-auto divide-y divide-slate-100 text-slate-800">
                {filteredPegawai.length === 0 ? (
                  <div className="px-4 py-3 text-xs text-slate-500">
                    Pegawai tidak ditemukan di Master Data. Anda tetap dapat mengetik 18 digit NIP langsung di bawah.
                  </div>
                ) : (
                  filteredPegawai.map((p) => {
                    const sudahDiusulkan = usulanList.some((u) => u.pegawai.nip === p.nip);
                    return (
                      <button
                        key={p.nip}
                        type="button"
                        onClick={() => fillPegawaiData(p)}
                        className="w-full px-4 py-2.5 text-left hover:bg-teal-50 transition-colors flex items-center justify-between gap-3 cursor-pointer"
                      >
                        <div className="min-w-0">
                          <div className="text-sm font-bold text-slate-900 truncate">{p.nama}</div>
                          <div className="text-xs text-slate-500 font-mono truncate mt-0.5">
                            {p.nip} · {p.kdPangkat} · {p.jabatan}
                          </div>
                        </div>
                        <span
                          className={`text-xs font-bold shrink-0 ${
                            sudahDiusulkan ? 'text-amber-700' : 'text-teal-800'
                          }`}
                        >
                          {sudahDiusulkan ? 'Sudah Diusulkan' : 'Pilih'}
                        </span>
                      </button>
                    );
                  })
                )}
              </div>
            )}
          </div>

          {/* Card Biodata Pegawai */}
          <div className="flex-1 bg-white border border-slate-200 rounded-xl p-4 sm:p-5 flex flex-col justify-between gap-3">
            <div className="space-y-3">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <div className="flex items-center gap-2">
                  <User className="w-4 h-4 text-teal-700" />
                  <h2 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                    Biodata Pegawai
                  </h2>
                </div>
                {nip && (
                  <span className="text-xs font-mono text-slate-500 tabular-nums">{nip}</span>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    NIP (18 Digit) *
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={18}
                    value={nip}
                    onChange={(e) => handleNipChange(e.target.value)}
                    placeholder="198506142010011002"
                    className="w-full px-3 py-2 border border-slate-300 focus:border-teal-600 focus:ring-2 focus:ring-teal-600/15 rounded-lg text-sm font-mono tracking-wide outline-none bg-white text-slate-900 font-semibold"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Pangkat & Golongan Ruang *
                  </label>
                  <select
                    value={kdPangkat}
                    onChange={(e) => setKdPangkat(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 focus:border-teal-600 focus:ring-2 focus:ring-teal-600/15 rounded-lg text-sm outline-none bg-white font-medium text-slate-800 cursor-pointer"
                  >
                    {DAFTAR_PANGKAT_GOLONGAN.map((item) => (
                      <option key={item.kode} value={item.kode}>
                        {item.kode} - {item.nama}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Nama Lengkap (dengan Gelar) *
                </label>
                <input
                  type="text"
                  required
                  value={nama}
                  onChange={(e) => setNama(e.target.value)}
                  placeholder="Contoh: Budi Santoso, S.STP., M.AP."
                  className="w-full px-3 py-2 border border-slate-300 focus:border-teal-600 focus:ring-2 focus:ring-teal-600/15 rounded-lg text-sm outline-none font-semibold text-slate-900 placeholder:text-slate-400"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Jabatan *
                </label>
                <input
                  type="text"
                  required
                  value={jabatan}
                  onChange={(e) => setJabatan(e.target.value)}
                  placeholder="Contoh: Kepala Sub Bagian Umum dan Kepegawaian"
                  className="w-full px-3 py-2 border border-slate-300 focus:border-teal-600 focus:ring-2 focus:ring-teal-600/15 rounded-lg text-sm outline-none text-slate-800 placeholder:text-slate-400"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Unit Kerja *
                </label>
                <input
                  type="text"
                  required
                  value={unitKerja}
                  onChange={(e) => setUnitKerja(e.target.value)}
                  placeholder="Contoh: Badan Kepegawaian dan Pengembangan Sumber Daya Manusia"
                  className="w-full px-3 py-2.5 border border-slate-300 focus:border-teal-600 focus:ring-2 focus:ring-teal-600/15 rounded-lg text-sm outline-none text-slate-800 placeholder:text-slate-400"
                />
              </div>
            </div>

            <div className="space-y-3 pt-2 border-t border-slate-100">
              {/* Wilayah Administrasi (Permanen Sistem) */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[11px] font-semibold text-slate-600">Wilayah Administrasi</span>
                  <span className="inline-flex items-center gap-1 text-[11px] text-slate-400">
                    <Lock className="w-3 h-3" /> Permanen Sistem
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-2.5">
                  <div>
                    <label className="block text-[10px] text-slate-500 mb-0.5">Kabupaten</label>
                    <input
                      type="text"
                      readOnly
                      disabled
                      value={kabKota}
                      className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-700 cursor-not-allowed"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-slate-500 mb-0.5">Provinsi</label>
                    <input
                      type="text"
                      readOnly
                      disabled
                      value={provinsi}
                      className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-700 cursor-not-allowed"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-slate-500 mb-0.5">Kode Wilayah</label>
                    <input
                      type="text"
                      readOnly
                      disabled
                      value={kdWil}
                      className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-mono font-semibold text-slate-700 cursor-not-allowed"
                    />
                  </div>
                </div>
              </div>

              {/* Keterangan Disiplin & CLTN */}
              <div className="pt-2 border-t border-slate-100 space-y-2">
                <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-700">
                  <ShieldCheck className="w-3.5 h-3.5 text-amber-600" />
                  <span>Keterangan Disiplin & CLTN</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 text-xs">
                  <div className="sm:col-span-7">
                    <label className="block text-[10px] font-medium text-slate-600 mb-0.5">No. SK Hukdis</label>
                    <input
                      type="text"
                      value={noSkHukdis}
                      onChange={(e) => setNoSkHukdis(e.target.value)}
                      placeholder="Kosongkan jika tidak ada"
                      className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-xs font-mono outline-none focus:border-teal-600"
                    />
                  </div>
                  <div className="sm:col-span-5">
                    <label className="block text-[10px] font-medium text-slate-600 mb-0.5">TMT Hukdis</label>
                    <input
                      type="date"
                      value={tmtHukdis}
                      onChange={(e) => setTmtHukdis(e.target.value)}
                      className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-xs font-mono outline-none focus:border-teal-600"
                    />
                  </div>
                  <div className="sm:col-span-7">
                    <label className="block text-[10px] font-medium text-slate-600 mb-0.5">No. SK CLTN</label>
                    <input
                      type="text"
                      value={noSkCltn}
                      onChange={(e) => setNoSkCltn(e.target.value)}
                      placeholder="Kosongkan jika tidak ada"
                      className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-xs font-mono outline-none focus:border-teal-600"
                    />
                  </div>
                  <div className="sm:col-span-5">
                    <label className="block text-[10px] font-medium text-slate-600 mb-0.5">TMT CLTN</label>
                    <input
                      type="date"
                      value={tmtCltn}
                      onChange={(e) => setTmtCltn(e.target.value)}
                      className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-xs font-mono outline-none focus:border-teal-600"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* KOLOM KANAN (5 col): MASA KERJA, SLKS LAMA, USULAN & SIMPAN */}
        <div className="lg:col-span-5 flex flex-col gap-3">
          {/* Card TMT CPNS & Masa Kerja */}
          <div className="flex-1 bg-white border border-slate-200 rounded-xl p-4 flex flex-col justify-between gap-3">
            <div className="space-y-3">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-teal-700" />
                  <h2 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                    TMT CPNS & Masa Kerja
                  </h2>
                </div>
                <span className="inline-flex items-center gap-1 text-[11px] text-slate-400">
                  <Lock className="w-3 h-3" /> Otomatis dari NIP
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2.5 text-xs">
                <div>
                  <label className="block text-[11px] font-medium text-slate-600 mb-1">Tanggal Lahir</label>
                  <input
                    type="date"
                    readOnly
                    disabled
                    value={tanggalLahir}
                    className="w-full px-2.5 py-2 border border-slate-200 rounded-lg text-xs font-mono bg-slate-50 text-slate-700 cursor-not-allowed font-semibold"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-slate-600 mb-1">Jenis Kelamin</label>
                  <div className="w-full px-2.5 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold text-slate-700">
                    {jenisKelamin || 'Laki-laki'}
                  </div>
                </div>
              </div>

              <div className="text-xs">
                <label className="block text-[11px] font-medium text-slate-600 mb-1">
                  TMT CPNS
                </label>
                <input
                  type="date"
                  readOnly
                  disabled
                  value={tmtCpns}
                  className="w-full px-2.5 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-mono font-semibold text-slate-800 cursor-not-allowed"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div className="p-3 bg-teal-900 text-white rounded-lg">
                <span className="text-[11px] font-semibold text-teal-200 block">
                  Masa Kerja PNS
                </span>
                <div className="text-lg sm:text-xl font-bold font-mono mt-0.5 tabular-nums">
                  {mkPns.tahun} Thn {mkPns.bulan} Bln
                </div>
                <span className="text-[11px] text-teal-200/80 tabular-nums">
                  Total {mkPns.totalBulan} Bulan
                </span>
              </div>

              <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg flex flex-col justify-center">
                <span className="text-[11px] font-semibold text-slate-500 block">
                  Potongan Hukdis
                </span>
                <div className="text-lg sm:text-xl font-bold font-mono text-slate-800 mt-0.5 tabular-nums">
                  {mkHukdis.tahun} Thn {mkHukdis.bulan} Bln
                </div>
                <span className="text-[11px] text-slate-500">
                  {noSkHukdis ? 'Ada SK Hukdis' : 'Nihil'}
                </span>
              </div>
            </div>
          </div>

          {/* Card SLKS Yang Sudah Diperoleh */}
          <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-2.5 shrink-0">
            <div className="flex items-center justify-between border-b border-slate-100 pb-1.5">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                SLKS Sebelumnya
              </h2>
              <span className="text-[11px] text-slate-400">Opsional</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 text-xs">
              <div className="sm:col-span-4">
                <label className="block text-[10px] font-medium text-slate-600 mb-1">Tingkat</label>
                <select
                  value={slksLamaTingkat}
                  onChange={(e) => setSlksLamaTingkat(e.target.value as TingkatSLKS | '')}
                  className="w-full px-2.5 py-2 bg-white border border-slate-300 rounded-lg text-xs outline-none focus:border-teal-600 cursor-pointer"
                >
                  <option value="">Belum Ada</option>
                  <option value="X">10 Tahun (X)</option>
                  <option value="XX">20 Tahun (XX)</option>
                </select>
              </div>
              <div className="sm:col-span-5">
                <label className="block text-[10px] font-medium text-slate-600 mb-1">No. Keppres</label>
                <input
                  type="text"
                  value={slksLamaNoKeppres}
                  onChange={(e) => setSlksLamaNoKeppres(e.target.value)}
                  placeholder="No. 42/TK/2015"
                  className="w-full px-2.5 py-2 bg-white border border-slate-300 rounded-lg text-xs font-mono outline-none focus:border-teal-600"
                />
              </div>
              <div className="sm:col-span-3">
                <label className="block text-[10px] font-medium text-slate-600 mb-1">Tgl Keppres</label>
                <input
                  type="date"
                  value={slksLamaTglKeppres}
                  onChange={(e) => setSlksLamaTglKeppres(e.target.value)}
                  className="w-full px-2 py-2 bg-white border border-slate-300 rounded-lg text-xs font-mono outline-none focus:border-teal-600"
                />
              </div>
            </div>
          </div>

          {/* Card SLKS Yang Diusulkan & Simpan */}
          <div className="flex-1 bg-white border border-slate-200 rounded-xl p-4 flex flex-col justify-between gap-3">
            <div className="space-y-3">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <h2 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                  SLKS Yang Diusulkan
                </h2>
                <MedalBadge tingkat={slksUsul} size="sm" />
              </div>

              <div className="grid grid-cols-3 gap-2.5 text-xs">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">SLKS Usulan *</label>
                  <select
                    value={slksUsul}
                    onChange={(e) => setSlksUsul(e.target.value as TingkatSLKS)}
                    className="w-full px-2.5 py-2 border border-teal-600 rounded-lg font-bold bg-teal-50/40 text-teal-950 text-xs outline-none cursor-pointer"
                  >
                    <option value="X">10 Thn (X)</option>
                    <option value="XX">20 Thn (XX)</option>
                    <option value="XXX">30 Thn (XXX)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-slate-600 mb-1">Bulan Usul</label>
                  <div className="w-full px-2.5 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 flex items-center justify-between">
                    <span className="truncate">{bulanLabel}</span>
                    <Lock className="w-3 h-3 text-slate-400 shrink-0" />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-slate-600 mb-1">Tahun Usul</label>
                  <div className="w-full px-2.5 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-mono font-semibold text-slate-700 flex items-center justify-between">
                    <span>{tahunPengusulan}</span>
                    <Lock className="w-3 h-3 text-slate-400 shrink-0" />
                  </div>
                </div>
              </div>

              {/* Notifikasi Kelayakan */}
              {statusKelayakan === 'MS' ? (
                <div className="px-3.5 py-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-900 flex items-center gap-2 text-xs font-semibold">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>
                    Memenuhi Syarat · Masa Kerja {mkPns.tahun} Thn {mkPns.bulan} Bln
                  </span>
                </div>
              ) : (
                <div className="px-3.5 py-2.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-900 flex items-start gap-2 text-xs font-semibold">
                  <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  <span className="leading-snug">
                    Belum Memenuhi Syarat · {keteranganTms || 'Masa kerja belum mencukupi.'}
                  </span>
                </div>
              )}
            </div>

            <div className="flex items-center gap-2.5 pt-1">
              <button
                type="submit"
                className="flex-1 py-2.5 px-4 bg-teal-700 hover:bg-teal-800 text-white rounded-lg text-xs sm:text-sm font-bold transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>Simpan Usulan</span>
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="py-2.5 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5 text-slate-500" />
                <span>Reset</span>
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};
