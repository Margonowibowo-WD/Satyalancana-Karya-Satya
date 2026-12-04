import React, { useState, useMemo } from 'react';
import { UsulanSLKS, TingkatSLKS, StatusKelayakan, PengaturanInstansi } from '../types/slks';
import { MedalBadge } from './MedalBadge';
import { getPangkatName, DAFTAR_BULAN } from '../data/pangkatData';
import { exportToCSV10Kolom, prepareBKNRows, formatJabatanLengkapBKN } from '../utils/exportBKN';
import { sortUsulanList } from '../utils/storage';
import { formatNamaDanGelar } from '../utils/textFormatter';
import {
  Search,
  Download,
  Edit,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Award,
  Users,
  RotateCcw,
} from 'lucide-react';

interface TabelDaftarUsulanProps {
  usulanList: UsulanSLKS[];
  onEditUsulan: (usulan: UsulanSLKS) => void;
  onDeleteUsulan: (id: string) => void;
  pengaturan?: PengaturanInstansi;
  onExportBackup?: () => void;
  editingUsulanId?: string | null;
}

export const TabelDaftarUsulan: React.FC<TabelDaftarUsulanProps> = ({
  usulanList,
  onEditUsulan,
  onDeleteUsulan,
  pengaturan,
  onExportBackup,
  editingUsulanId,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterKelayakan, setFilterKelayakan] = useState<StatusKelayakan | 'ALL'>('ALL');
  const [filterTingkat, setFilterTingkat] = useState<TingkatSLKS | 'ALL'>('ALL');
  const [detailModalUsulan, setDetailModalUsulan] = useState<UsulanSLKS | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const total = usulanList.length;
  const countMS = usulanList.filter((u) => u.statusKelayakan === 'MS').length;
  const countTMS = usulanList.filter((u) => u.statusKelayakan === 'TMS').length;
  const count10 = usulanList.filter((u) => u.slksUsul === 'X').length;
  const count20 = usulanList.filter((u) => u.slksUsul === 'XX').length;
  const count30 = usulanList.filter((u) => u.slksUsul === 'XXX').length;
  const msPercentage = total > 0 ? Math.round((countMS / total) * 100) : 0;

  const filteredList = useMemo(() => {
    const list = usulanList.filter((item) => {
      const q = searchTerm.toLowerCase();
      const jabatanLengkap = formatJabatanLengkapBKN(
        item.pegawai.jabatan,
        item.pegawai.unitKerja,
        pengaturan?.kabKota || item.pegawai.kabKota,
        pengaturan?.provinsi || item.pegawai.provinsi
      );
      const matchSearch =
        !searchTerm ||
        item.pegawai.nama.toLowerCase().includes(q) ||
        item.pegawai.nip.includes(q) ||
        jabatanLengkap.toLowerCase().includes(q);

      const matchKelayakan =
        filterKelayakan === 'ALL' || item.statusKelayakan === filterKelayakan;
      const matchTingkat = filterTingkat === 'ALL' || item.slksUsul === filterTingkat;
      return matchSearch && matchKelayakan && matchTingkat;
    });
    return sortUsulanList(list);
  }, [usulanList, searchTerm, filterKelayakan, filterTingkat, pengaturan]);

  const handleExportCSV10Kolom = () => {
    const rows = prepareBKNRows(filteredList, pengaturan);
    exportToCSV10Kolom(
      rows,
      `Nominatif_SLKS_10_Kolom_${new Date().toISOString().slice(0, 10)}.csv`
    );
  };

  const bulanLabel =
    DAFTAR_BULAN.find((b) => b.value === (pengaturan?.bulanPengusulan || 8))?.label || 'Agustus';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 space-y-5">
      {/* Header & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-stone-900">
            Daftar Usulan & Statistik
          </h1>
          <p className="text-xs text-stone-500 mt-0.5">
            {pengaturan?.kabKota || 'Pemerintah Daerah'} · Periode {bulanLabel}{' '}
            {pengaturan?.tahunPengusulan || 2026}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleExportCSV10Kolom}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-bold text-white bg-orange-600 hover:bg-orange-700 rounded-lg transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Ekspor CSV (10 Kolom)</span>
          </button>
          {onExportBackup && (
            <button
              type="button"
              onClick={onExportBackup}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs sm:text-sm font-semibold text-stone-700 bg-white hover:bg-stone-50 border border-stone-200 rounded-lg transition-colors cursor-pointer"
            >
              <Download className="w-4 h-4 text-stone-500" />
              <span>Cadangkan JSON</span>
            </button>
          )}
        </div>
      </div>

      {/* 4 Interactive Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <button
          type="button"
          onClick={() => {
            setFilterKelayakan('ALL');
            setFilterTingkat('ALL');
          }}
          className={`p-4 rounded-xl border text-left transition-all cursor-pointer ${
            filterKelayakan === 'ALL' && filterTingkat === 'ALL'
              ? 'bg-stone-800 text-white border-stone-800'
              : 'bg-white hover:bg-stone-50 text-stone-800 border-stone-200'
          }`}
        >
          <div className="flex items-center justify-between">
            <span
              className={`text-xs font-semibold ${
                filterKelayakan === 'ALL' && filterTingkat === 'ALL'
                  ? 'text-stone-300'
                  : 'text-stone-500'
              }`}
            >
              Total Usulan
            </span>
            <Users
              className={`w-4 h-4 ${
                filterKelayakan === 'ALL' && filterTingkat === 'ALL'
                  ? 'text-orange-400'
                  : 'text-stone-400'
              }`}
            />
          </div>
          <div className="text-2xl font-bold font-mono tabular-nums mt-1.5">
            {total} <span className="text-xs font-sans font-normal opacity-75">ASN</span>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setFilterKelayakan(filterKelayakan === 'MS' ? 'ALL' : 'MS')}
          className={`p-4 rounded-xl border text-left transition-all cursor-pointer ${
            filterKelayakan === 'MS'
              ? 'bg-emerald-800 text-white border-emerald-800'
              : 'bg-white hover:bg-emerald-50/40 text-stone-900 border-stone-200'
          }`}
        >
          <div className="flex items-center justify-between">
            <span
              className={`text-xs font-semibold ${
                filterKelayakan === 'MS' ? 'text-emerald-200' : 'text-stone-500'
              }`}
            >
              Memenuhi Syarat
            </span>
            <CheckCircle2
              className={`w-4 h-4 ${
                filterKelayakan === 'MS' ? 'text-emerald-300' : 'text-emerald-600'
              }`}
            />
          </div>
          <div className="text-2xl font-bold font-mono tabular-nums mt-1.5">
            {countMS}{' '}
            <span className="text-xs font-sans font-normal opacity-75">({msPercentage}%)</span>
          </div>
          <div
            className={`w-full rounded-full h-1 mt-2 overflow-hidden ${
              filterKelayakan === 'MS' ? 'bg-emerald-700' : 'bg-stone-100'
            }`}
          >
            <div
              className={`h-full rounded-full ${
                filterKelayakan === 'MS' ? 'bg-emerald-300' : 'bg-emerald-600'
              }`}
              style={{ width: `${msPercentage}%` }}
            />
          </div>
        </button>

        <button
          type="button"
          onClick={() => setFilterKelayakan(filterKelayakan === 'TMS' ? 'ALL' : 'TMS')}
          className={`p-4 rounded-xl border text-left transition-all cursor-pointer ${
            filterKelayakan === 'TMS'
              ? 'bg-rose-800 text-white border-rose-800'
              : 'bg-white hover:bg-rose-50/40 text-stone-900 border-stone-200'
          }`}
        >
          <div className="flex items-center justify-between">
            <span
              className={`text-xs font-semibold ${
                filterKelayakan === 'TMS' ? 'text-rose-200' : 'text-stone-500'
              }`}
            >
              Belum Memenuhi (TMS)
            </span>
            <AlertCircle
              className={`w-4 h-4 ${
                filterKelayakan === 'TMS' ? 'text-rose-300' : 'text-rose-600'
              }`}
            />
          </div>
          <div className="text-2xl font-bold font-mono tabular-nums mt-1.5">
            {countTMS} <span className="text-xs font-sans font-normal opacity-75">ASN</span>
          </div>
        </button>

        <div className="p-3.5 bg-white border border-stone-200 rounded-xl flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-stone-500">Jenjang SLKS</span>
            <Award className="w-4 h-4 text-orange-600" />
          </div>
          <div className="grid grid-cols-3 gap-1.5 mt-2">
            {(
              [
                { key: 'X', label: '10 Thn', count: count10 },
                { key: 'XX', label: '20 Thn', count: count20 },
                { key: 'XXX', label: '30 Thn', count: count30 },
              ] as const
            ).map((item) => {
              const active = filterTingkat === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setFilterTingkat(active ? 'ALL' : item.key)}
                  className={`py-1.5 px-1 rounded-lg text-center transition-colors cursor-pointer ${
                    active
                      ? 'bg-orange-600 text-white'
                      : 'bg-stone-50 hover:bg-orange-50 text-stone-800 border border-stone-200'
                  }`}
                >
                  <div className="text-[10px] font-medium opacity-75">{item.label}</div>
                  <div className="text-sm font-bold font-mono tabular-nums">{item.count}</div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Table Card */}
      <div className="bg-white border border-stone-200 rounded-xl overflow-hidden">
        <div className="p-3.5 sm:p-4 border-b border-stone-200 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-stone-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Cari nama, NIP, jabatan, atau unit kerja..."
              className="w-full pl-9 pr-3 py-2 bg-stone-50 border border-stone-200 focus:bg-white focus:border-orange-500 rounded-lg text-xs sm:text-sm text-stone-900 outline-none placeholder:text-stone-400"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1 bg-stone-100 p-1 rounded-lg text-xs">
              <button
                type="button"
                onClick={() => setFilterKelayakan('ALL')}
                className={`px-2.5 py-1 rounded-md font-semibold transition-colors cursor-pointer ${
                  filterKelayakan === 'ALL'
                    ? 'bg-white text-stone-900 shadow-2xs'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                Semua ({total})
              </button>
              <button
                type="button"
                onClick={() => setFilterKelayakan('MS')}
                className={`px-2.5 py-1 rounded-md font-semibold transition-colors cursor-pointer ${
                  filterKelayakan === 'MS'
                    ? 'bg-emerald-700 text-white'
                    : 'text-emerald-800 hover:bg-emerald-50'
                }`}
              >
                MS ({countMS})
              </button>
              <button
                type="button"
                onClick={() => setFilterKelayakan('TMS')}
                className={`px-2.5 py-1 rounded-md font-semibold transition-colors cursor-pointer ${
                  filterKelayakan === 'TMS'
                    ? 'bg-rose-700 text-white'
                    : 'text-rose-800 hover:bg-rose-50'
                }`}
              >
                TMS ({countTMS})
              </button>
            </div>

            <select
              value={filterTingkat}
              onChange={(e) => setFilterTingkat(e.target.value as TingkatSLKS | 'ALL')}
              className="px-3 py-1.5 border border-stone-200 rounded-lg text-xs bg-white text-stone-800 outline-none font-semibold cursor-pointer"
            >
              <option value="ALL">Semua Jenjang</option>
              <option value="XXX">SLKS XXX (30 Thn)</option>
              <option value="XX">SLKS XX (20 Thn)</option>
              <option value="X">SLKS X (10 Thn)</option>
            </select>

            {(searchTerm || filterKelayakan !== 'ALL' || filterTingkat !== 'ALL') && (
              <button
                type="button"
                onClick={() => {
                  setSearchTerm('');
                  setFilterKelayakan('ALL');
                  setFilterTingkat('ALL');
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-stone-600 hover:text-stone-900 hover:bg-stone-100 rounded-lg cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            )}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-stone-200 text-xs sm:text-sm">
            <thead className="bg-stone-50 font-semibold text-stone-600 text-[11px] uppercase tracking-wider">
              <tr>
                <th scope="col" className="px-3 py-2.5 text-center w-10">
                  No
                </th>
                <th scope="col" className="px-3.5 py-2.5 text-left">
                  Pegawai (Nama & NIP)
                </th>
                <th scope="col" className="px-3.5 py-2.5 text-left">
                  Pangkat
                </th>
                <th scope="col" className="px-3.5 py-2.5 text-left min-w-[260px]">
                  Jabatan & Unit Kerja Lengkap
                </th>
                <th scope="col" className="px-3 py-2.5 text-left">
                  SLKS Usulan
                </th>
                <th scope="col" className="px-3 py-2.5 text-right">
                  Masa Kerja
                </th>
                <th scope="col" className="px-3 py-2.5 text-left">
                  Kelayakan
                </th>
                <th scope="col" className="px-3.5 py-2.5 text-center">
                  Aksi
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 bg-white">
              {filteredList.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-6 py-12 text-center text-stone-500">
                    <p className="font-semibold text-stone-700 text-sm">
                      Tidak ada data usulan yang sesuai
                    </p>
                    <p className="text-xs text-stone-400 mt-1">
                      Tambahkan usulan baru atau ubah kata kunci pencarian.
                    </p>
                  </td>
                </tr>
              ) : (
                filteredList.map((item, idx) => {
                  const jabatanLengkap = formatJabatanLengkapBKN(
                    item.pegawai.jabatan,
                    item.pegawai.unitKerja,
                    pengaturan?.kabKota || item.pegawai.kabKota,
                    pengaturan?.provinsi || item.pegawai.provinsi
                  );
                  return (
                    <tr key={item.id} className="hover:bg-orange-50/40 transition-colors">
                      <td className="px-3 py-2.5 text-center text-stone-400 font-mono text-xs tabular-nums">
                        {idx + 1}
                      </td>

                      <td className="px-3.5 py-2.5 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => setDetailModalUsulan(item)}
                          className="font-bold text-stone-900 hover:text-orange-700 text-left cursor-pointer"
                        >
                          {formatNamaDanGelar(item.pegawai.nama)}
                        </button>
                        <div className="text-xs text-stone-500 font-mono tabular-nums mt-0.5">
                          {item.pegawai.nip}
                        </div>
                      </td>

                      <td className="px-3.5 py-2.5 text-xs font-semibold text-stone-800 whitespace-nowrap">
                        {getPangkatName(item.pegawai.kdPangkat, item.pegawai.namaPangkat)}
                      </td>

                      <td className="px-3.5 py-2.5 text-xs text-stone-700 leading-snug max-w-md">
                        {jabatanLengkap}
                      </td>

                      <td className="px-3 py-2.5 whitespace-nowrap">
                        <MedalBadge tingkat={item.slksUsul} size="sm" />
                      </td>

                      <td className="px-3 py-2.5 text-right whitespace-nowrap">
                        <span className="font-mono font-semibold text-stone-800 text-xs tabular-nums">
                          {item.mkPnsTahun} Th {item.mkPnsBulan} Bl
                        </span>
                        {item.pegawai.noSkHukdis && (
                          <div className="text-[10px] text-rose-600 font-medium">SK Hukdis</div>
                        )}
                      </td>

                      <td className="px-3 py-2.5 whitespace-nowrap">
                        {item.statusKelayakan === 'MS' ? (
                          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                            Memenuhi
                          </span>
                        ) : (
                          <span
                            className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-700 cursor-help"
                            title={item.keteranganTms}
                          >
                            <AlertCircle className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                            TMS
                          </span>
                        )}
                      </td>

                      <td className="px-3.5 py-2.5 text-center whitespace-nowrap">
                        {confirmDeleteId === item.id ? (
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                onDeleteUsulan(item.id);
                                setConfirmDeleteId(null);
                              }}
                              className="px-2.5 py-1 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-md cursor-pointer"
                            >
                              Ya, Hapus
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="px-2 py-1 text-xs font-semibold text-stone-600 hover:bg-stone-100 rounded-md cursor-pointer"
                            >
                              Batal
                            </button>
                          </div>
                        ) : (
                          <div className="inline-flex items-center gap-1.5">
                            {(() => {
                              const isCurrentlyEditing = editingUsulanId === item.id;
                              const needsFix = item.statusKelayakan === 'TMS';
                              return (
                                <button
                                  type="button"
                                  onClick={() => onEditUsulan(item)}
                                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                                    isCurrentlyEditing
                                      ? 'bg-orange-600 text-white border border-orange-700 animate-edit-blink'
                                      : needsFix
                                      ? 'bg-amber-500 hover:bg-amber-600 text-white border border-amber-600 animate-edit-blink'
                                      : 'bg-orange-50 hover:bg-orange-600 text-orange-800 hover:text-white border border-orange-300'
                                  }`}
                                >
                                  <Edit className="w-3.5 h-3.5" />
                                  <span>
                                    {isCurrentlyEditing
                                      ? 'Sedang Diedit'
                                      : needsFix
                                      ? 'Perbaiki'
                                      : 'Edit'}
                                  </span>
                                </button>
                              );
                            })()}
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(item.id)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-50 border border-transparent hover:border-rose-200 rounded-lg transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Hapus</span>
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Detail Pegawai & Pratinjau 10 Kolom BKN */}
      {detailModalUsulan && (() => {
        const bknRow = prepareBKNRows([detailModalUsulan], pengaturan)[0];
        const rowOrder =
          filteredList.findIndex((u) => u.id === detailModalUsulan.id) + 1 || 1;
        const bknColumns: { no: number; label: string; value: string; mono?: boolean; span2?: boolean }[] = [
          { no: 1, label: 'No', value: String(rowOrder), mono: true },
          { no: 2, label: 'NIP', value: bknRow.nip, mono: true },
          { no: 3, label: 'Nama', value: bknRow.nama, span2: true },
          { no: 4, label: 'Pangkat', value: bknRow.pangkat },
          { no: 5, label: 'Jabatan (Lengkap BKN)', value: bknRow.jabatan, span2: true },
          { no: 6, label: 'SlksLama', value: bknRow.slksLama, mono: true },
          { no: 7, label: 'NoKeppres', value: bknRow.noKeppres, mono: true },
          { no: 8, label: 'TglKeppres', value: bknRow.tglKeppres, mono: true },
          { no: 9, label: 'SlksUsul', value: bknRow.slksUsul, mono: true },
          { no: 10, label: 'KdWil', value: bknRow.kdWil, mono: true },
        ];

        return (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/45 backdrop-blur-xs"
            onClick={() => setDetailModalUsulan(null)}
          >
            <div
              className="bg-white rounded-2xl max-w-2xl w-full p-5 space-y-4 shadow-2xl border border-stone-200 max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between border-b border-stone-100 pb-3 gap-3">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-orange-600 block">
                    Pratinjau Data 10 Kolom BKN
                  </span>
                  <h2 className="text-lg font-extrabold text-stone-900 mt-0.5">
                    {bknRow.nama}
                  </h2>
                  <p className="text-xs font-mono text-stone-500 mt-0.5 tabular-nums">
                    NIP: {bknRow.nip} · Masa Kerja {detailModalUsulan.mkPnsTahun} Thn{' '}
                    {detailModalUsulan.mkPnsBulan} Bln
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setDetailModalUsulan(null)}
                  className="text-stone-400 hover:text-stone-700 text-sm font-bold p-1 cursor-pointer"
                  aria-label="Tutup detail"
                >
                  ✕
                </button>
              </div>

              {/* Tabel 10 Kolom BKN */}
              <div className="border border-stone-200 rounded-xl overflow-hidden divide-y divide-stone-100 text-xs">
                {bknColumns.map((col) => (
                  <div
                    key={col.no}
                    className="grid grid-cols-12 items-start bg-white hover:bg-orange-50/30 transition-colors"
                  >
                    <div className="col-span-4 sm:col-span-4 px-3 py-2.5 bg-stone-50/80 border-r border-stone-100 font-semibold text-stone-600 flex items-center gap-2">
                      <span className="inline-flex items-center justify-center w-5 h-5 rounded bg-orange-100 text-orange-700 font-mono text-[10px] font-bold shrink-0">
                        {col.no}
                      </span>
                      <span className="truncate">{col.label}</span>
                    </div>
                    <div
                      className={`col-span-8 sm:col-span-8 px-3.5 py-2.5 font-bold text-stone-900 break-words leading-relaxed ${
                        col.mono ? 'font-mono tabular-nums' : ''
                      }`}
                    >
                      {col.value || '-'}
                    </div>
                  </div>
                ))}
              </div>

              <div
                className={`p-3 rounded-xl border text-xs flex items-start gap-2 ${
                  detailModalUsulan.statusKelayakan === 'MS'
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                    : 'bg-rose-50 border-rose-200 text-rose-900'
                }`}
              >
                {detailModalUsulan.statusKelayakan === 'MS' ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                )}
                <span className="font-semibold">
                  {detailModalUsulan.statusKelayakan === 'MS'
                    ? 'Memenuhi Syarat (MS) — Data siap diekspor ke format 10 kolom BKN.'
                    : detailModalUsulan.keteranganTms || 'Belum memenuhi syarat.'}
                </span>
              </div>

              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    const target = detailModalUsulan;
                    setDetailModalUsulan(null);
                    onEditUsulan(target);
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-orange-600 hover:bg-orange-700 text-white font-bold rounded-lg text-xs cursor-pointer transition-colors"
                >
                  <Edit className="w-3.5 h-3.5" />
                  <span>Edit Data Ini</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDetailModalUsulan(null)}
                  className="px-4 py-2 bg-stone-100 hover:bg-stone-200 text-stone-700 font-semibold rounded-lg text-xs cursor-pointer transition-colors"
                >
                  Tutup
                </button>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
};
