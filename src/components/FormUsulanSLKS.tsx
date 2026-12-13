import React, { useState, useEffect } from 'react';
import { Pegawai, UsulanSLKS, TingkatSLKS, StatusKelayakan, PengaturanInstansi } from '../types/slks';
import { DAFTAR_PANGKAT_GOLONGAN, DAFTAR_BULAN, resolvePangkat } from '../data/pangkatData';
import { parseNIP, hitungMasaKerja, evaluasiKelayakanSLKS } from '../utils/nipParser';
import { formatNamaDanGelar, formatJabatanAtauUnitKerja } from '../utils/textFormatter';
import { sendUsulanToGoogleAppsScript, isGoogleSheetConfigured } from '../utils/googleSheetsSync';
import { getKeppresHistory, saveKeppresToHistory, KeppresHistoryItem } from '../utils/keppresHistory';
import { MedalBadge } from './MedalBadge';
import { SLKSMedalIcon } from './SLKSMedalIcon';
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
  Loader2,
  Award,
  History,
  Edit,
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

  // SLKS Lama & Usulan (otomatis mengikuti SLKS Sebelumnya)
  const [slksLamaTingkat, setSlksLamaTingkat] = useState<TingkatSLKS | ''>('');
  const [slksLamaNoKeppres, setSlksLamaNoKeppres] = useState('');
  const [slksLamaTglKeppres, setSlksLamaTglKeppres] = useState('');
  const [keppresHistory, setKeppresHistory] = useState<KeppresHistoryItem[]>(() =>
    getKeppresHistory(usulanList)
  );
  const [showKeppresDropdown, setShowKeppresDropdown] = useState(false);

  const getAutoSlksUsul = (lama: TingkatSLKS | ''): TingkatSLKS => {
    if (lama === 'X') return 'XX';
    if (lama === 'XX' || lama === 'XXX') return 'XXX';
    return 'X';
  };

  const slksUsul: TingkatSLKS = getAutoSlksUsul(slksLamaTingkat);
  const bulanPengusulan = pengaturan.bulanPengusulan || 8;
  const tahunPengusulan = pengaturan.tahunPengusulan || 2026;

  // Kelayakan
  const [statusKelayakan, setStatusKelayakan] = useState<StatusKelayakan>('MS');
  const [keteranganTms, setKeteranganTms] = useState('');

  // Highlight kolom wajib yang terlewat
  const [missingFields, setMissingFields] = useState<string[]>([]);

  // Notifikasi kanan atas untuk validasi / peringatan
  const [topRightAlert, setTopRightAlert] = useState<{
    title: string;
    items: string[];
    type: 'error' | 'warning';
  } | null>(null);

  // Loading saat proses simpan
  const [isSaving, setIsSaving] = useState(false);

  // Notifikasi tengah layar (besar & jelas) saat berhasil simpan
  const [centerSuccess, setCenterSuccess] = useState<{
    nama: string;
    slksUsul: TingkatSLKS;
    syncNote: string;
  } | null>(null);

  const showTopRightAlert = (
    type: 'error' | 'warning',
    title: string,
    items: string[]
  ) => {
    setTopRightAlert({ type, title, items });
    setTimeout(() => setTopRightAlert(null), 5500);
  };

  const cleanCurrentNip = nip.replace(/\D/g, '');
  const duplicateUsulan =
    cleanCurrentNip.length === 18
      ? usulanList.find(
          (u) => u.pegawai.nip === cleanCurrentNip && u.id !== selectedUsulanForEdit?.id
        )
      : undefined;

  useEffect(() => {
    if (selectedUsulanForEdit) {
      const p = selectedUsulanForEdit.pegawai;
      setNip(p.nip);
      setSearchNip(p.nip);
      setNama(formatNamaDanGelar(p.nama));
      setKdPangkat(resolvePangkat(p.kdPangkat || p.namaPangkat).kode);
      setJabatan(formatJabatanAtauUnitKerja(p.jabatan || ''));
      setUnitKerja(formatJabatanAtauUnitKerja(p.unitKerja || ''));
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

      setStatusKelayakan(selectedUsulanForEdit.statusKelayakan);
      setKeteranganTms(selectedUsulanForEdit.keteranganTms || '');
      setMissingFields([]);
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

  useEffect(() => {
    setKeppresHistory(getKeppresHistory(usulanList));
  }, [usulanList]);

  const clearFieldError = (fieldKey: string) => {
    if (missingFields.includes(fieldKey)) {
      setMissingFields((prev) => prev.filter((k) => k !== fieldKey));
    }
  };

  const notifyIfAlreadyProposed = (targetNip: string) => {
    const clean = targetNip.replace(/\D/g, '');
    if (clean.length < 18) return;
    const existing = usulanList.find(
      (u) => u.pegawai.nip === clean && u.id !== selectedUsulanForEdit?.id
    );
    if (existing) {
      showTopRightAlert('warning', 'Pegawai Sudah Pernah Diusulkan', [
        `${existing.pegawai.nama} (NIP ${existing.pegawai.nip}) sudah terdaftar pada usulan SLKS ${existing.slksUsul}.`,
      ]);
    }
  };

  const handleNipChange = (val: string) => {
    setNip(val);
    setSearchNip(val);
    clearFieldError('nip');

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
    setNama(formatNamaDanGelar(p.nama));
    setKdPangkat(resolvePangkat(p.kdPangkat || p.namaPangkat).kode);
    setJabatan(formatJabatanAtauUnitKerja(p.jabatan));
    setUnitKerja(formatJabatanAtauUnitKerja(p.unitKerja));
    setJenisKelamin(p.jenisKelamin);
    setTanggalLahir(p.tanggalLahir);
    setTmtCpns(p.tmtCpns);
    setNoSkHukdis(p.noSkHukdis || '');
    setTmtHukdis(p.tmtHukdis || '');
    setNoSkCltn(p.noSkCltn || '');
    setTmtCltn(p.tmtCltn || '');
    setMissingFields([]);

    if (p.riwayatSlks && p.riwayatSlks.length > 0) {
      const last = p.riwayatSlks[p.riwayatSlks.length - 1];
      setSlksLamaTingkat(last.tingkat);
      setSlksLamaNoKeppres(last.noKeppres);
      setSlksLamaTglKeppres(last.tglKeppres);
    } else {
      setSlksLamaTingkat('');
      setSlksLamaNoKeppres('');
      setSlksLamaTglKeppres('');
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
    setStatusKelayakan('MS');
    setKeteranganTms('');
    setMissingFields([]);
    if (onClearEdit) onClearEdit();
  };

  const handleSimpan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSaving) return;
    const cleanNip = nip.replace(/\D/g, '');
    const formattedNama = formatNamaDanGelar(nama);
    const formattedJabatan = formatJabatanAtauUnitKerja(jabatan);
    const formattedUnit = formatJabatanAtauUnitKerja(unitKerja);

    setNama(formattedNama);
    setJabatan(formattedJabatan);
    setUnitKerja(formattedUnit);

    const missingKeys: string[] = [];
    const missingLabels: string[] = [];

    if (cleanNip.length < 18) {
      missingKeys.push('nip');
      missingLabels.push('NIP (harus 18 digit)');
    }
    if (!kdPangkat) {
      missingKeys.push('kdPangkat');
      missingLabels.push('Pangkat & Golongan Ruang');
    }
    if (!formattedNama) {
      missingKeys.push('nama');
      missingLabels.push('Nama Lengkap & Gelar');
    }
    if (!formattedJabatan) {
      missingKeys.push('jabatan');
      missingLabels.push('Jabatan');
    }
    if (!formattedUnit) {
      missingKeys.push('unitKerja');
      missingLabels.push('Unit Kerja');
    }

    const hasFilledNoKeppres =
      Boolean(slksLamaNoKeppres.trim()) && slksLamaNoKeppres.trim() !== '-';
    const hasFilledTglKeppres = Boolean(slksLamaTglKeppres.trim());

    if (!slksLamaTingkat && (hasFilledNoKeppres || hasFilledTglKeppres)) {
      missingKeys.push('slksLamaTingkat');
      missingLabels.push('Tingkat SLKS Sebelumnya (wajib dipilih jika No. / Tgl Keppres diisi)');
      if (!hasFilledNoKeppres) {
        missingKeys.push('slksLamaNoKeppres');
        missingLabels.push('No. Keppres SLKS Sebelumnya');
      }
      if (!hasFilledTglKeppres) {
        missingKeys.push('slksLamaTglKeppres');
        missingLabels.push('Tanggal Keppres SLKS Sebelumnya');
      }
    } else if (slksLamaTingkat === 'X' || slksLamaTingkat === 'XX') {
      if (!hasFilledNoKeppres) {
        missingKeys.push('slksLamaNoKeppres');
        missingLabels.push('No. Keppres SLKS Sebelumnya');
      }
      if (!hasFilledTglKeppres) {
        missingKeys.push('slksLamaTglKeppres');
        missingLabels.push('Tanggal Keppres SLKS Sebelumnya');
      }
    }

    if (!slksUsul) {
      missingKeys.push('slksUsul');
      missingLabels.push('SLKS yang Diusulkan');
    }

    if (missingKeys.length > 0) {
      setMissingFields(missingKeys);
      showTopRightAlert('error', 'Kolom Wajib Belum Lengkap', missingLabels);
      return;
    }

    const existingByNip = usulanList.find(
      (u) => u.pegawai.nip === cleanNip && u.id !== selectedUsulanForEdit?.id
    );
    if (existingByNip) {
      showTopRightAlert('error', 'Data Pegawai Sudah Ada', [
        `NIP ${cleanNip} a.n. ${existingByNip.pegawai.nama} sudah pernah diusulkan pada SLKS ${existingByNip.slksUsul}.`,
      ]);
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
            noKeppres: slksLamaNoKeppres.trim(),
            tglKeppres: slksLamaTglKeppres,
          },
        ]
      : [];

    const pegawaiObj: Pegawai = {
      nip: cleanNip,
      nama: formattedNama,
      kdPangkat,
      namaPangkat,
      jabatan: formattedJabatan,
      unitKerja: formattedUnit,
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
      slksLamaNoKeppres: slksLamaNoKeppres.trim(),
      slksLamaTglKeppres,
      slksUsul,
      bulanPengusulan,
      tahunPengusulan,
      statusKelayakan,
      keteranganTms: statusKelayakan === 'TMS' ? keteranganTms : '',
      statusUsulan: statusKelayakan === 'MS' ? 'Diusulkan ke BKN' : 'Perlu Perbaikan (TMS)',
      tanggalUsulan: new Date().toISOString().split('T')[0],
    };

    setIsSaving(true);
    if (slksLamaNoKeppres.trim() && slksLamaNoKeppres.trim() !== '-') {
      setKeppresHistory(saveKeppresToHistory(slksLamaNoKeppres, slksLamaTglKeppres, usulanList));
    }
    onSaveUsulan(usulanObj);

    const minLoadingDelay = new Promise((resolve) => setTimeout(resolve, 650));

    if (isGoogleSheetConfigured()) {
      const [, res] = await Promise.all([
        minLoadingDelay,
        sendUsulanToGoogleAppsScript(usulanObj, pengaturan),
      ]);
      setIsSaving(false);
      handleReset();
      setCenterSuccess({
        nama: usulanObj.pegawai.nama,
        slksUsul: usulanObj.slksUsul,
        syncNote: res.success
          ? 'Data tersimpan rapi di perangkat dan Google Sheet.'
          : 'Data tersimpan di perangkat.',
      });
    } else {
      await minLoadingDelay;
      setIsSaving(false);
      handleReset();
      setCenterSuccess({
        nama: usulanObj.pegawai.nama,
        slksUsul: usulanObj.slksUsul,
        syncNote: 'Data usulan berhasil ditambahkan ke Daftar Usulan.',
      });
    }

    setTimeout(() => {
      setCenterSuccess(null);
    }, 3800);
  };

  const bulanLabel = DAFTAR_BULAN.find((b) => b.value === bulanPengusulan)?.label || 'Agustus';
  const hasSlksLama = slksLamaTingkat === 'X' || slksLamaTingkat === 'XX';
  const hasAnyKeppresInput =
    (Boolean(slksLamaNoKeppres.trim()) && slksLamaNoKeppres.trim() !== '-') ||
    Boolean(slksLamaTglKeppres.trim());
  const isSlksLamaConsistent = hasSlksLama
    ? Boolean(slksLamaNoKeppres.trim() && slksLamaNoKeppres.trim() !== '-') &&
      Boolean(slksLamaTglKeppres.trim())
    : !hasAnyKeppresInput;

  const isEditingExisting = Boolean(
    selectedUsulanForEdit && usulanList.some((u) => u.id === selectedUsulanForEdit.id)
  );

  const isDataComplete =
    cleanCurrentNip.length === 18 &&
    Boolean(kdPangkat) &&
    Boolean(nama.trim()) &&
    Boolean(jabatan.trim()) &&
    Boolean(unitKerja.trim()) &&
    Boolean(tmtCpns) &&
    isSlksLamaConsistent;

  const keppresMatches = keppresHistory
    .filter((item) => {
      const q = slksLamaNoKeppres.trim().toLowerCase();
      return !q || item.noKeppres.toLowerCase().includes(q);
    })
    .slice(0, 5);

  const handleNoKeppresChange = (val: string) => {
    setSlksLamaNoKeppres(val);
    clearFieldError('slksLamaNoKeppres');
    setShowKeppresDropdown(true);

    const exact = keppresHistory.find(
      (item) => item.noKeppres.trim().toLowerCase() === val.trim().toLowerCase()
    );
    if (exact && exact.tglKeppres) {
      setSlksLamaTglKeppres(exact.tglKeppres);
      clearFieldError('slksLamaTglKeppres');
    } else if ((!val.trim() || val.trim() === '-') && !slksLamaTglKeppres.trim()) {
      clearFieldError('slksLamaTingkat');
    }
  };

  const handleSelectKeppresHistory = (item: KeppresHistoryItem) => {
    setSlksLamaNoKeppres(item.noKeppres);
    clearFieldError('slksLamaNoKeppres');
    if (item.tglKeppres) {
      setSlksLamaTglKeppres(item.tglKeppres);
      clearFieldError('slksLamaTglKeppres');
    }
    setShowKeppresDropdown(false);
  };

  const inputClass = (key: string, extra = '', isRequired = true) =>
    `w-full rounded-lg text-sm outline-none transition-colors ${
      missingFields.includes(key)
        ? 'border-2 border-rose-500 bg-rose-50/40 focus:border-rose-600 focus:ring-2 focus:ring-rose-500/20'
        : isRequired
        ? 'border border-orange-300 border-l-4 border-l-orange-500 bg-white focus:border-orange-500 focus:ring-2 focus:ring-orange-500/15'
        : 'border border-stone-300 bg-white focus:border-orange-500 focus:ring-2 focus:ring-orange-500/15'
    } ${extra}`;

  return (
    <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-3 sm:py-4 flex-1 flex flex-col gap-3">
      {/* NOTIFIKASI KANAN ATAS: Kolom Wajib Belum Diisi / Peringatan Duplikat */}
      {topRightAlert && (
        <div
          className={`fixed top-16 right-4 sm:right-6 z-50 w-[calc(100%-2rem)] sm:w-96 rounded-xl shadow-xl border p-4 text-white ${
            topRightAlert.type === 'error'
              ? 'bg-rose-800 border-rose-500'
              : 'bg-amber-700 border-amber-400'
          }`}
        >
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-200 shrink-0 mt-0.5" />
            <div className="flex-1 min-w-0">
              <div className="text-sm font-bold">{topRightAlert.title}</div>
              <ul className="mt-1.5 space-y-0.5 text-xs text-white/95 list-disc list-inside">
                {topRightAlert.items.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            </div>
            <button
              type="button"
              onClick={() => setTopRightAlert(null)}
              className="text-white/75 hover:text-white cursor-pointer shrink-0"
              aria-label="Tutup peringatan"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* NOTIFIKASI LOADING TENGAH LAYAR: Sedang Menyimpan */}
      {isSaving && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/35 backdrop-blur-[2px]">
          <div className="bg-white border-2 border-orange-400 rounded-2xl shadow-2xl max-w-sm w-full p-6 text-center space-y-3">
            <div className="w-14 h-14 rounded-full bg-orange-100 text-orange-600 flex items-center justify-center mx-auto">
              <Loader2 className="w-8 h-8 animate-spin" />
            </div>
            <div className="space-y-1">
              <h3 className="text-base sm:text-lg font-extrabold text-stone-900">
                Menyimpan Usulan...
              </h3>
              <p className="text-xs font-medium text-stone-600">
                Mohon tunggu sebentar, data sedang diproses.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* NOTIFIKASI TENGAH LAYAR (BESAR & JELAS): Berhasil Simpan Usulan */}
      {centerSuccess && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/30 backdrop-blur-[2px]"
          onClick={() => setCenterSuccess(null)}
        >
          <div
            className="bg-white border-2 border-emerald-500 rounded-2xl shadow-2xl max-w-md w-full p-6 text-center space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <div className="space-y-1">
              <h3 className="text-lg sm:text-xl font-extrabold text-stone-900">
                Usulan Berhasil Disimpan!
              </h3>
              <p className="text-sm font-bold text-orange-700">
                {centerSuccess.nama}
              </p>
              <p className="text-xs font-semibold text-stone-600">
                Kategori: SLKS {centerSuccess.slksUsul} · {centerSuccess.syncNote}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setCenterSuccess(null)}
              className="px-6 py-2 bg-orange-600 hover:bg-orange-700 text-white rounded-lg text-xs font-bold transition-colors cursor-pointer"
            >
              Tutup
            </button>
          </div>
        </div>
      )}

      {/* Judul Besar + Pembuatnya */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-2 pb-1.5 border-b border-stone-200/90 shrink-0">
        <div className="flex flex-wrap items-center gap-2.5">
          <div>
            <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-stone-900">
              {isEditingExisting
                ? 'Edit Usulan Satyalancana Karya Satya'
                : 'Pengusulan Satyalancana Karya Satya'}
            </h1>
            <p className="text-xs sm:text-sm text-stone-500 mt-0.5">
              Oleh <strong className="text-orange-600 font-semibold">Margono Wibowo</strong> · BKPSDM Kabupaten Mukomuko
            </p>
          </div>
          {isEditingExisting && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-amber-500 text-white text-xs font-extrabold tracking-wide animate-edit-blink">
              <Edit className="w-3.5 h-3.5" />
              MODE EDIT / PERBAIKAN
            </span>
          )}
        </div>
        <div className="flex items-center gap-3 text-xs text-stone-600 font-medium shrink-0">
          {selectedUsulanForEdit && (
            <button
              type="button"
              onClick={handleReset}
              className="px-2.5 py-1 rounded-lg bg-rose-50 border border-rose-200 text-xs font-bold text-rose-700 hover:bg-rose-100 cursor-pointer"
            >
              Batal Edit
            </button>
          )}
          <span>
            {kabKota}, {provinsi} · <span className="font-mono text-stone-800 font-semibold">{kdWil}</span> · {bulanLabel} {tahunPengusulan}
          </span>
        </div>
      </div>

      {/* Peringatan jika NIP sudah pernah diusulkan */}
      {duplicateUsulan && (
        <div className="bg-amber-50 border border-amber-300 rounded-xl px-4 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-amber-950 shrink-0">
          <div className="flex items-center gap-2 font-semibold">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
            <span>
              Pegawai a.n. <strong>{duplicateUsulan.pegawai.nama}</strong> (NIP {duplicateUsulan.pegawai.nip}) sudah pernah diusulkan untuk <strong>SLKS {duplicateUsulan.slksUsul}</strong>.
            </span>
          </div>
          {onEditExisting && (
            <button
              type="button"
              onClick={() => onEditExisting(duplicateUsulan)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-orange-600 hover:bg-orange-700 text-white rounded-lg font-bold text-xs cursor-pointer shrink-0 self-start sm:self-auto animate-edit-blink"
            >
              <Edit className="w-3.5 h-3.5" />
              <span>Edit Usulan Yang Ada</span>
            </button>
          )}
        </div>
      )}

      {/* Main 2-Column Full-Height Desktop Grid */}
      <form noValidate onSubmit={handleSimpan} className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* KOLOM KIRI (7 col) */}
        <div className="lg:col-span-7 flex flex-col gap-3">
          {/* Fitur Cari NIP & Nama (Slate-800 Nyaman di Mata + Aksen Oranye) */}
          <div className="relative bg-slate-800 border border-slate-700 text-white rounded-xl p-3 sm:p-3.5 shadow-sm shrink-0">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <UserSearch className="w-4 h-4 text-orange-400" />
                <span className="text-xs font-bold tracking-wide text-slate-50">
                  Cari & Muat Data Pegawai Otomatis (NIP / Nama)
                </span>
              </div>
              <span className="text-[11px] text-orange-300 hidden sm:inline font-mono font-medium">
                {pegawaiList.length} ASN tersedia
              </span>
            </div>

            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchNip}
                  onChange={handleSearchInputChange}
                  placeholder="Ketik 18 digit NIP atau nama pegawai..."
                  className="w-full pl-10 pr-9 py-2.5 bg-white border border-slate-300 text-stone-900 placeholder:text-stone-400 rounded-lg text-sm font-medium focus:outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-400/30"
                />
                {searchNip && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchNip('');
                      setShowDropdown(false);
                    }}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-stone-400 hover:text-stone-700 cursor-pointer"
                    aria-label="Bersihkan pencarian"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
              <button
                type="button"
                onClick={() => handleNipChange(searchNip)}
                className="px-4 py-2.5 bg-orange-600 hover:bg-orange-500 text-white rounded-lg text-xs sm:text-sm font-bold transition-colors cursor-pointer shrink-0 shadow-xs"
              >
                Muat Data
              </button>
            </div>

            {showDropdown && (
              <div className="absolute z-40 left-0 right-0 top-full mt-1.5 bg-white border border-stone-200 rounded-xl shadow-xl max-h-60 overflow-y-auto divide-y divide-stone-100 text-stone-800">
                {filteredPegawai.length === 0 ? (
                  <div className="px-4 py-3 text-xs text-stone-500">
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
                        className="w-full px-4 py-2.5 text-left hover:bg-orange-50 transition-colors flex items-center justify-between gap-3 cursor-pointer"
                      >
                        <div className="min-w-0">
                          <div className="text-sm font-bold text-stone-900 truncate">{p.nama}</div>
                          <div className="text-xs text-stone-500 font-mono truncate mt-0.5">
                            {p.nip} · {p.kdPangkat} · {p.jabatan}
                          </div>
                        </div>
                        <span
                          className={`text-xs font-bold shrink-0 ${
                            sudahDiusulkan ? 'text-amber-700' : 'text-orange-600'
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
          <div className="flex-1 bg-white border border-stone-200 rounded-xl p-4 sm:p-5 flex flex-col justify-between gap-3">
            <div className="space-y-3">
              <div className="flex items-center justify-between border-b border-stone-100 pb-2">
                <div className="flex items-center gap-2">
                  <User className="w-4 h-4 text-orange-600" />
                  <h2 className="text-xs font-bold uppercase tracking-wider text-stone-800">
                    Biodata Pegawai
                  </h2>
                </div>
                <span className="text-[11px] font-semibold text-orange-600">
                  * Garis pinggir oranye wajib diisi
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="flex items-center justify-between text-xs font-bold text-stone-800 mb-1">
                    <span>
                      NIP (18 Digit) <span className="text-orange-600">*</span>
                    </span>
                    <span className="text-[10px] font-semibold text-orange-600">Wajib</span>
                  </label>
                  <input
                    type="text"
                    maxLength={18}
                    value={nip}
                    onChange={(e) => handleNipChange(e.target.value)}
                    placeholder="198506142010011002"
                    className={inputClass('nip', 'px-3 py-2 font-mono tracking-wide text-stone-900 font-semibold')}
                  />
                </div>

                <div>
                  <label className="flex items-center justify-between text-xs font-bold text-stone-800 mb-1">
                    <span>
                      Pangkat & Golongan Ruang <span className="text-orange-600">*</span>
                    </span>
                    <span className="text-[10px] font-semibold text-orange-600">Wajib</span>
                  </label>
                  <select
                    value={kdPangkat}
                    onChange={(e) => {
                      setKdPangkat(e.target.value);
                      clearFieldError('kdPangkat');
                    }}
                    className={inputClass('kdPangkat', 'px-3 py-2 font-medium text-stone-800 cursor-pointer')}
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
                <label className="flex items-center justify-between text-xs font-bold text-stone-800 mb-1">
                  <span>
                    Nama Lengkap (dengan Gelar) <span className="text-orange-600">*</span>
                  </span>
                  <span className="text-[10px] font-semibold text-orange-600">Wajib · Nama Auto Kapital, Gelar Fleksibel</span>
                </label>
                <input
                  type="text"
                  value={nama}
                  onChange={(e) => {
                    setNama(e.target.value);
                    clearFieldError('nama');
                  }}
                  onBlur={() => setNama((prev) => formatNamaDanGelar(prev))}
                  placeholder="Contoh: Budi Santoso, S.STP., M.AP."
                  className={inputClass('nama', 'px-3 py-2 font-semibold text-stone-900 placeholder:text-stone-400')}
                />
              </div>

              <div>
                <label className="flex items-center justify-between text-xs font-bold text-stone-800 mb-1">
                  <span>
                    Jabatan <span className="text-orange-600">*</span>
                  </span>
                  <span className="text-[10px] font-semibold text-orange-600">Wajib · Tanpa koma</span>
                </label>
                <input
                  type="text"
                  value={jabatan}
                  onChange={(e) => {
                    setJabatan(e.target.value);
                    clearFieldError('jabatan');
                  }}
                  onBlur={() => setJabatan((prev) => formatJabatanAtauUnitKerja(prev))}
                  placeholder="Contoh: Kepala Sub Bagian Umum Dan Kepegawaian"
                  className={inputClass('jabatan', 'px-3 py-2 text-stone-800 placeholder:text-stone-400')}
                />
              </div>

              <div>
                <label className="flex items-center justify-between text-xs font-bold text-stone-800 mb-1">
                  <span>
                    Unit Kerja <span className="text-orange-600">*</span>
                  </span>
                  <span className="text-[10px] font-semibold text-orange-600">Wajib · Tanpa koma</span>
                </label>
                <textarea
                  rows={2}
                  value={unitKerja}
                  onChange={(e) => {
                    setUnitKerja(e.target.value.replace(/[\r\n]+/g, ' '));
                    clearFieldError('unitKerja');
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      (e.target as HTMLTextAreaElement).blur();
                    }
                  }}
                  onBlur={() => setUnitKerja((prev) => formatJabatanAtauUnitKerja(prev))}
                  placeholder="Contoh: SD Negeri 01 Kecamatan Kota Mukomuko"
                  className={inputClass('unitKerja', 'px-3 py-2 text-stone-800 placeholder:text-stone-400 resize-none leading-snug')}
                />
              </div>
            </div>

            {/* Wilayah Administrasi (Permanen Sistem) */}
            <div className="pt-2.5 border-t border-stone-100">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-[11px] font-semibold text-stone-600">Wilayah Administrasi</span>
                <span className="inline-flex items-center gap-1 text-[11px] text-stone-400">
                  <Lock className="w-3 h-3" /> Permanen Sistem
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2.5">
                <div>
                  <label className="block text-[10px] text-stone-500 mb-0.5">Kabupaten</label>
                  <input
                    type="text"
                    readOnly
                    disabled
                    value={kabKota}
                    className="w-full px-2.5 py-1.5 bg-stone-50 border border-stone-200 rounded-lg text-xs font-medium text-stone-700 cursor-not-allowed"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-stone-500 mb-0.5">Provinsi</label>
                  <input
                    type="text"
                    readOnly
                    disabled
                    value={provinsi}
                    className="w-full px-2.5 py-1.5 bg-stone-50 border border-stone-200 rounded-lg text-xs font-medium text-stone-700 cursor-not-allowed"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-stone-500 mb-0.5">Kode Wilayah</label>
                  <input
                    type="text"
                    readOnly
                    disabled
                    value={kdWil}
                    className="w-full px-2.5 py-1.5 bg-stone-50 border border-stone-200 rounded-lg text-xs font-mono font-semibold text-stone-700 cursor-not-allowed"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Card SLKS Sebelumnya */}
          <div className="bg-white border border-stone-200 rounded-xl p-4 sm:p-5 space-y-3 shrink-0">
            <div className="flex items-center justify-between border-b border-stone-100 pb-2">
              <div className="flex items-center gap-2">
                <Award className="w-4 h-4 text-orange-600" />
                <h2 className="text-xs font-bold uppercase tracking-wider text-stone-800">
                  SLKS Sebelumnya <span className="text-orange-600">*</span>
                </h2>
              </div>
              <span
                className={`text-[11px] font-semibold ${
                  !hasSlksLama && hasAnyKeppresInput ? 'text-rose-600' : 'text-orange-600'
                }`}
              >
                {!hasSlksLama && hasAnyKeppresInput
                  ? 'Pilih Tingkat SLKS (10 / 20 Thn) karena Keppres diisi!'
                  : hasSlksLama
                  ? 'No. & Tgl Keppres wajib diisi'
                  : 'Pilih Belum Ada jika usulan 10 Thn'}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
              <div className="sm:col-span-4">
                <label className="flex items-center justify-between text-xs font-bold text-stone-800 mb-1">
                  <span>
                    Tingkat <span className="text-orange-600">*</span>
                  </span>
                  <span className="text-[10px] font-semibold text-orange-600">Wajib</span>
                </label>
                <select
                  value={slksLamaTingkat}
                  onChange={(e) => {
                    setSlksLamaTingkat(e.target.value as TingkatSLKS | '');
                    clearFieldError('slksLamaTingkat');
                    clearFieldError('slksLamaNoKeppres');
                    clearFieldError('slksLamaTglKeppres');
                  }}
                  className={inputClass('slksLamaTingkat', 'px-3 py-2 font-semibold text-stone-800 cursor-pointer')}
                >
                  <option value="">Belum Ada</option>
                  <option value="X">10 Tahun (X)</option>
                  <option value="XX">20 Tahun (XX)</option>
                </select>
              </div>

              <div className="sm:col-span-4 relative">
                <label className="flex items-center justify-between text-xs font-bold text-stone-800 mb-1">
                  <span>
                    No. Keppres {hasSlksLama && <span className="text-orange-600">*</span>}
                  </span>
                  {hasSlksLama && <span className="text-[10px] font-semibold text-orange-600">Wajib</span>}
                </label>
                <input
                  type="text"
                  value={slksLamaNoKeppres}
                  onFocus={() => setShowKeppresDropdown(true)}
                  onBlur={() => setTimeout(() => setShowKeppresDropdown(false), 150)}
                  onChange={(e) => handleNoKeppresChange(e.target.value)}
                  placeholder={hasSlksLama ? 'Ketik / pilih riwayat' : 'No. 42/TK/2015'}
                  className={inputClass('slksLamaNoKeppres', 'px-3 py-2 font-mono text-stone-800', hasSlksLama)}
                />

                {showKeppresDropdown && keppresMatches.length > 0 && (
                  <div className="absolute z-40 left-0 right-0 bottom-full mb-1.5 bg-white border border-stone-200 rounded-xl shadow-xl overflow-hidden divide-y divide-stone-100">
                    <div className="px-3 py-1.5 bg-stone-50 flex items-center justify-between text-[10px] font-semibold text-stone-500">
                      <span className="inline-flex items-center gap-1">
                        <History className="w-3 h-3 text-orange-600" />
                        Riwayat Keppres
                      </span>
                      <span>Tampil {keppresMatches.length}/{keppresHistory.length}</span>
                    </div>
                    {keppresMatches.map((item) => (
                      <button
                        key={item.noKeppres}
                        type="button"
                        onMouseDown={(e) => {
                          e.preventDefault();
                          handleSelectKeppresHistory(item);
                        }}
                        className="w-full px-3 py-2 text-left hover:bg-orange-50 transition-colors flex items-center justify-between gap-2 cursor-pointer"
                      >
                        <span className="font-mono text-xs font-bold text-stone-900 truncate">
                          {item.noKeppres}
                        </span>
                        <span className="text-[11px] font-mono text-orange-700 shrink-0">
                          {item.tglKeppres || '-'}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="sm:col-span-4">
                <label className="flex items-center justify-between text-xs font-bold text-stone-800 mb-1">
                  <span>
                    Tgl Keppres {hasSlksLama && <span className="text-orange-600">*</span>}
                  </span>
                  {hasSlksLama && <span className="text-[10px] font-semibold text-orange-600">Wajib</span>}
                </label>
                <input
                  type="date"
                  value={slksLamaTglKeppres}
                  onChange={(e) => {
                    const nextTgl = e.target.value;
                    setSlksLamaTglKeppres(nextTgl);
                    clearFieldError('slksLamaTglKeppres');
                    if (!nextTgl.trim() && (!slksLamaNoKeppres.trim() || slksLamaNoKeppres.trim() === '-')) {
                      clearFieldError('slksLamaTingkat');
                    }
                  }}
                  className={inputClass('slksLamaTglKeppres', 'px-3 py-2 font-mono text-stone-800', hasSlksLama)}
                />
              </div>
            </div>
          </div>
        </div>

        {/* KOLOM KANAN (5 col) */}
        <div className="lg:col-span-5 flex flex-col gap-3">
          {/* Card TMT CPNS & Masa Kerja */}
          <div className="bg-white border border-stone-200 rounded-xl p-4 space-y-2.5 shrink-0">
            <div className="flex items-center justify-between border-b border-stone-100 pb-2">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-orange-600" />
                <h2 className="text-xs font-bold uppercase tracking-wider text-stone-800">
                  TMT CPNS & Masa Kerja
                </h2>
              </div>
              <span className="inline-flex items-center gap-1 text-[11px] text-stone-400">
                <Lock className="w-3 h-3" /> Otomatis dari NIP
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <div>
                <label className="block text-[11px] font-medium text-stone-600 mb-1">Tanggal Lahir</label>
                <input
                  type="date"
                  readOnly
                  disabled
                  value={tanggalLahir}
                  className="w-full px-2.5 py-1.5 border border-stone-200 rounded-lg text-xs font-mono bg-stone-50 text-stone-700 cursor-not-allowed font-semibold"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-stone-600 mb-1">Jenis Kelamin</label>
                <div className="w-full px-2.5 py-1.5 bg-stone-50 border border-stone-200 rounded-lg text-xs font-semibold text-stone-700">
                  {jenisKelamin || 'Laki-laki'}
                </div>
              </div>
            </div>

            <div className="text-xs">
              <label className="block text-[11px] font-medium text-stone-600 mb-1">TMT CPNS</label>
              <input
                type="date"
                readOnly
                disabled
                value={tmtCpns}
                className="w-full px-2.5 py-1.5 bg-stone-50 border border-stone-200 rounded-lg text-xs font-mono font-semibold text-stone-800 cursor-not-allowed"
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5 pt-0.5">
              <div className="p-3 bg-orange-50 border border-orange-200 border-l-4 border-l-orange-600 text-stone-900 rounded-xl">
                <span className="text-[11px] font-bold uppercase tracking-wider text-orange-700 block">
                  Masa Kerja PNS
                </span>
                <div className="text-xl sm:text-2xl font-extrabold font-mono mt-0.5 tabular-nums text-stone-900 tracking-tight">
                  {mkPns.tahun} Thn {mkPns.bulan} Bln
                </div>
                <span className="text-xs text-orange-700 tabular-nums font-semibold">
                  Total {mkPns.totalBulan} Bulan
                </span>
              </div>

              <div className="p-3 bg-stone-50 border border-stone-200 rounded-xl flex flex-col justify-center">
                <span className="text-[11px] font-bold uppercase tracking-wider text-stone-500 block">
                  Potongan Hukdis
                </span>
                <div className="text-lg sm:text-xl font-bold font-mono text-stone-800 mt-0.5 tabular-nums">
                  {mkHukdis.tahun} Thn {mkHukdis.bulan} Bln
                </div>
                <span className="text-xs text-stone-500 font-medium">
                  {noSkHukdis ? 'Ada SK Hukdis' : 'Nihil'}
                </span>
              </div>
            </div>
          </div>

          {/* Keterangan Disiplin & CLTN */}
          <div className="bg-white border border-stone-200 rounded-xl p-4 space-y-2.5 shrink-0">
            <div className="flex items-center justify-between border-b border-stone-100 pb-1.5">
              <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-stone-800">
                <ShieldCheck className="w-4 h-4 text-orange-600" />
                <span>Keterangan Disiplin & CLTN</span>
              </div>
              <span className="text-[11px] text-stone-400">Opsional</span>
            </div>

            <div className="grid grid-cols-12 gap-2 text-xs">
              <div className="col-span-7">
                <label className="block text-[10px] font-medium text-stone-600 mb-0.5">No. SK Hukdis</label>
                <input
                  type="text"
                  value={noSkHukdis}
                  onChange={(e) => setNoSkHukdis(e.target.value)}
                  placeholder="Kosongkan jika nihil"
                  className="w-full px-2.5 py-1.5 bg-white border border-stone-300 rounded-lg text-xs font-mono outline-none focus:border-orange-500"
                />
              </div>
              <div className="col-span-5">
                <label className="block text-[10px] font-medium text-stone-600 mb-0.5">TMT Hukdis</label>
                <input
                  type="date"
                  value={tmtHukdis}
                  onChange={(e) => setTmtHukdis(e.target.value)}
                  className="w-full px-2 py-1.5 bg-white border border-stone-300 rounded-lg text-xs font-mono outline-none focus:border-orange-500"
                />
              </div>
              <div className="col-span-7">
                <label className="block text-[10px] font-medium text-stone-600 mb-0.5">No. SK CLTN</label>
                <input
                  type="text"
                  value={noSkCltn}
                  onChange={(e) => setNoSkCltn(e.target.value)}
                  placeholder="Kosongkan jika nihil"
                  className="w-full px-2.5 py-1.5 bg-white border border-stone-300 rounded-lg text-xs font-mono outline-none focus:border-orange-500"
                />
              </div>
              <div className="col-span-5">
                <label className="block text-[10px] font-medium text-stone-600 mb-0.5">TMT CLTN</label>
                <input
                  type="date"
                  value={tmtCltn}
                  onChange={(e) => setTmtCltn(e.target.value)}
                  className="w-full px-2 py-1.5 bg-white border border-stone-300 rounded-lg text-xs font-mono outline-none focus:border-orange-500"
                />
              </div>
            </div>
          </div>

          {/* Card SLKS Yang Diusulkan, Status Memenuhi Syarat Besar & Simpan */}
          <div className="flex-1 bg-white border border-stone-200 rounded-xl p-4 flex flex-col justify-between gap-3">
            <div className="space-y-3">
              <div className="flex items-center justify-between border-b border-stone-100 pb-2">
                <h2 className="text-xs font-bold uppercase tracking-wider text-stone-800">
                  SLKS Yang Diusulkan
                </h2>
                <MedalBadge tingkat={slksUsul} size="sm" />
              </div>

              <div className="grid grid-cols-3 gap-2.5 text-xs">
                <div>
                  <label className="block text-[11px] font-bold text-stone-800 mb-1">
                    SLKS Usulan
                  </label>
                  <div
                    className={`w-full px-2 py-1.5 border border-l-4 rounded-lg font-extrabold text-xs flex items-center justify-between gap-1 ${
                      slksUsul === 'XXX'
                        ? 'bg-gradient-to-r from-amber-100 to-yellow-50 border-amber-400 border-l-amber-500 text-amber-950'
                        : slksUsul === 'XX'
                        ? 'bg-gradient-to-r from-slate-200 to-white border-slate-400 border-l-slate-500 text-slate-900'
                        : 'bg-gradient-to-r from-orange-100 to-amber-50 border-[#C26B31] border-l-[#9A4718] text-[#5C2B0C]'
                    }`}
                  >
                    <span className="inline-flex items-center gap-1.5 truncate">
                      <SLKSMedalIcon tingkat={slksUsul} className="w-5 h-5 shrink-0" />
                      <span className="truncate">
                        {slksUsul === 'X'
                          ? '10 · Perunggu'
                          : slksUsul === 'XX'
                          ? '20 · Perak'
                          : '30 · Emas'}
                      </span>
                    </span>
                    <Lock className="w-3 h-3 opacity-60 shrink-0" />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-stone-600 mb-1">Bulan Usul</label>
                  <div className="w-full px-2.5 py-2 bg-stone-50 border border-stone-200 rounded-lg text-xs font-semibold text-stone-700 flex items-center justify-between">
                    <span className="truncate">{bulanLabel}</span>
                    <Lock className="w-3 h-3 text-stone-400 shrink-0" />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-stone-600 mb-1">Tahun Usul</label>
                  <div className="w-full px-2.5 py-2 bg-stone-50 border border-stone-200 rounded-lg text-xs font-mono font-semibold text-stone-700 flex items-center justify-between">
                    <span>{tahunPengusulan}</span>
                    <Lock className="w-3 h-3 text-stone-400 shrink-0" />
                  </div>
                </div>
              </div>

              {/* NOTIFIKASI MEMENUHI SYARAT: MUNCUL BERANIMASI SETELAH DATA TERINPUT LENGKAP */}
              {!isDataComplete ? (
                <div className="px-4 py-3.5 rounded-xl bg-stone-50 border border-dashed border-stone-300 text-stone-500 flex items-center gap-3">
                  <Clock className="w-5 h-5 text-stone-400 shrink-0" />
                  <div>
                    <div className="text-xs sm:text-sm font-bold text-stone-600">
                      Menunggu Kelengkapan Data
                    </div>
                    <div className="text-[11px] text-stone-500 mt-0.5">
                      Lengkapi seluruh kolom wajib untuk memunculkan hasil MS / TMS.
                    </div>
                  </div>
                </div>
              ) : statusKelayakan === 'MS' ? (
                <div
                  key={`MS-${slksUsul}-${cleanCurrentNip}`}
                  className="px-4 py-3 rounded-xl bg-emerald-50 border-2 border-emerald-400 text-emerald-950 flex items-center gap-3.5 animate-status-reveal shadow-xs"
                >
                  <SLKSMedalIcon tingkat={slksUsul} className="w-12 h-12 shrink-0 drop-shadow-sm" />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm sm:text-base font-extrabold tracking-tight text-emerald-900">
                        MEMENUHI SYARAT (MS)
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-md text-[10px] font-extrabold uppercase tracking-wider border ${
                          slksUsul === 'XXX'
                            ? 'bg-amber-200 border-amber-500 text-amber-950'
                            : slksUsul === 'XX'
                            ? 'bg-slate-200 border-slate-400 text-slate-900'
                            : 'bg-orange-200 border-[#C26B31] text-[#5C2B0C]'
                        }`}
                      >
                        {slksUsul === 'XXX'
                          ? 'Emas 30 Thn'
                          : slksUsul === 'XX'
                          ? 'Perak 20 Thn'
                          : 'Perunggu 10 Thn'}
                      </span>
                    </div>
                    <div className="text-xs font-semibold text-emerald-700 mt-0.5 tabular-nums">
                      Masa Kerja {mkPns.tahun} Tahun {mkPns.bulan} Bulan · Layak Diusulkan
                    </div>
                  </div>
                  <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0" />
                </div>
              ) : (
                <div
                  key={`TMS-${slksUsul}-${cleanCurrentNip}`}
                  className="px-4 py-3.5 rounded-xl bg-rose-50 border-2 border-rose-400 text-rose-950 flex items-start gap-3 animate-status-reveal shadow-xs"
                >
                  <AlertTriangle className="w-6 h-6 text-rose-600 shrink-0 mt-0.5" />
                  <div>
                    <div className="text-sm sm:text-base font-extrabold tracking-tight text-rose-900">
                      BELUM MEMENUHI SYARAT (TMS)
                    </div>
                    <div className="text-xs font-semibold text-rose-700 mt-0.5 leading-snug">
                      {keteranganTms || 'Masa kerja belum mencukupi.'}
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="flex items-center gap-2.5 pt-1">
              <button
                type="submit"
                disabled={isSaving}
                className={`flex-1 py-2.5 px-4 text-white rounded-lg text-xs sm:text-sm font-bold transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-70 disabled:cursor-wait ${
                  isEditingExisting
                    ? 'bg-amber-600 hover:bg-amber-700 animate-edit-blink'
                    : 'bg-orange-600 hover:bg-orange-700'
                }`}
              >
                {isSaving ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Menyimpan...</span>
                  </>
                ) : isEditingExisting ? (
                  <>
                    <Edit className="w-4 h-4" />
                    <span>Simpan Perubahan (Edit)</span>
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4" />
                    <span>Simpan Usulan</span>
                  </>
                )}
              </button>
              <button
                type="button"
                disabled={isSaving}
                onClick={handleReset}
                className="py-2.5 px-4 bg-stone-100 hover:bg-stone-200 disabled:opacity-50 text-stone-700 rounded-lg text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5 text-stone-500" />
                <span>Reset</span>
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};
