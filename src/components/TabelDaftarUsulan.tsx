import React, { useState, useMemo } from 'react';
import { UsulanSLKS, TingkatSLKS, StatusKelayakan, PengaturanInstansi } from '../types/slks';
import { MedalBadge } from './MedalBadge';
import { getPangkatName, DAFTAR_BULAN } from '../data/pangkatData';
import { formatNIP } from '../utils/nipParser';
import { exportToCSV10Kolom, prepareBKNRows } from '../utils/exportBKN';
import { sortUsulanList } from '../utils/storage';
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
}

export const TabelDaftarUsulan: React.FC<TabelDaftarUsulanProps> = ({
  usulanList,
  onEditUsulan,
  onDeleteUsulan,
  pengaturan,
  onExportBackup,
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
      const matchSearch =
        !searchTerm ||
        item.pegawai.nama.toLowerCase().includes(q) ||
        item.pegawai.nip.includes(q) ||
        (item.pegawai.unitKerja && item.pegawai.unitKerja.toLowerCase().includes(q)) ||
        (item.pegawai.jabatan && item.pegawai.jabatan.toLowerCase().includes(q));

      const matchKelayakan =
        filterKelayakan === 'ALL' || item.statusKelayakan === filterKelayakan;
      const matchTingkat = filterTingkat === 'ALL' || item.slksUsul === filterTingkat;
      return matchSearch && matchKelayakan && matchTingkat;
    });
    return sortUsulanList(list);
  }, [usulanList, searchTerm, filterKelayakan, filterTingkat]);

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
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
            Daftar Usulan & Statistik
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            {pengaturan?.kabKota || 'Pemerintah Daerah'} · Periode {bulanLabel}{' '}
            {pengaturan?.tahunPengusulan || 2026}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleExportCSV10Kolom}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-bold text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Ekspor CSV (10 Kolom)</span>
          </button>
          {onExportBackup && (
            <button
              type="button"
              onClick={onExportBackup}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs sm:text-sm font-semibold text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg transition-colors cursor-pointer"
            >
              <Download className="w-4 h-4 text-slate-500" />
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
              ? 'bg-slate-900 text-white border-slate-900'
              : 'bg-white hover:bg-slate-50 text-slate-800 border-slate-200'
          }`}
        >
          <div className="flex items-center justify-between">
            <span
              className={`text-xs font-semibold ${
                filterKelayakan === 'ALL' && filterTingkat === 'ALL'
                  ? 'text-slate-300'
                  : 'text-slate-500'
              }`}
            >
              Total Usulan
            </span>
            <Users
              className={`w-4 h-4 ${
                filterKelayakan === 'ALL' && filterTingkat === 'ALL'
                  ? 'text-teal-400'
                  : 'text-slate-400'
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
              : 'bg-white hover:bg-emerald-50/40 text-slate-900 border-slate-200'
          }`}
        >
          <div className="flex items-center justify-between">
            <span
              className={`text-xs font-semibold ${
                filterKelayakan === 'MS' ? 'text-emerald-200' : 'text-slate-500'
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
              filterKelayakan === 'MS' ? 'bg-emerald-700' : 'bg-slate-100'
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
              : 'bg-white hover:bg-rose-50/40 text-slate-900 border-slate-200'
          }`}
        >
          <div className="flex items-center justify-between">
            <span
              className={`text-xs font-semibold ${
                filterKelayakan === 'TMS' ? 'text-rose-200' : 'text-slate-500'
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

        <div className="p-3.5 bg-white border border-slate-200 rounded-xl flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Jenjang SLKS</span>
            <Award className="w-4 h-4 text-amber-500" />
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
                      ? 'bg-teal-700 text-white'
                      : 'bg-slate-50 hover:bg-slate-100 text-slate-800 border border-slate-200'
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

      {/* Table Card with Integrated Search & Filters */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="p-3.5 sm:p-4 border-b border-slate-200 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Cari nama, NIP, jabatan, atau unit kerja..."
              className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 focus:bg-white focus:border-teal-600 rounded-lg text-xs sm:text-sm text-slate-900 outline-none placeholder:text-slate-400"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg text-xs">
              <button
                type="button"
                onClick={() => setFilterKelayakan('ALL')}
                className={`px-2.5 py-1 rounded-md font-semibold transition-colors cursor-pointer ${
                  filterKelayakan === 'ALL'
                    ? 'bg-white text-slate-900 shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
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
              className="px-3 py-1.5 border border-slate-200 rounded-lg text-xs bg-white text-slate-800 outline-none font-semibold cursor-pointer"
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
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            )}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-xs sm:text-sm">
            <thead className="bg-slate-50 font-semibold text-slate-600 text-[11px] uppercase tracking-wider">
              <tr>
                <th scope="col" className="px-3.5 py-2.5 text-center w-12">
                  No
                </th>
                <th scope="col" className="px-4 py-2.5 text-left">
                  Pegawai
                </th>
                <th scope="col" className="px-4 py-2.5 text-left">
                  Pangkat
                </th>
                <th scope="col" className="px-4 py-2.5 text-left">
                  Jabatan & Unit Kerja
                </th>
                <th scope="col" className="px-3.5 py-2.5 text-left">
                  SLKS Usulan
                </th>
                <th scope="col" className="px-3.5 py-2.5 text-right">
                  Masa Kerja
                </th>
                <th scope="col" className="px-3.5 py-2.5 text-left">
                  Kelayakan
                </th>
                <th scope="col" className="px-4 py-2.5 text-center">
                  Aksi
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {filteredList.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-6 py-12 text-center text-slate-500">
                    <p className="font-semibold text-slate-700 text-sm">
                      Tidak ada data usulan yang sesuai
                    </p>
                    <p className="text-xs text-slate-400 mt-1">
                      Tambahkan usulan baru atau ubah kata kunci pencarian.
                    </p>
                  </td>
                </tr>
              ) : (
                filteredList.map((item, idx) => (
                  <tr key={item.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="px-3.5 py-2.5 text-center text-slate-400 font-mono text-xs tabular-nums">
                      {idx + 1}
                    </td>

                    <td className="px-4 py-2.5">
                      <button
                        type="button"
                        onClick={() => setDetailModalUsulan(item)}
                        className="font-bold text-slate-900 hover:text-teal-700 text-left cursor-pointer"
                      >
                        {item.pegawai.nama}
                      </button>
                      <div className="text-xs text-slate-500 font-mono tabular-nums mt-0.5">
                        {formatNIP(item.pegawai.nip)}
                      </div>
                    </td>

                    <td className="px-4 py-2.5 text-xs font-semibold text-slate-800">
                      {getPangkatName(item.pegawai.kdPangkat, item.pegawai.namaPangkat)}
                    </td>

                    <td className="px-4 py-2.5 text-xs max-w-xs">
                      <div className="font-medium text-slate-800 truncate" title={item.pegawai.jabatan}>
                        {item.pegawai.jabatan}
                      </div>
                      <div className="text-[11px] text-slate-500 truncate mt-0.5">
                        {item.pegawai.unitKerja || '-'}
                      </div>
                    </td>

                    <td className="px-3.5 py-2.5">
                      <MedalBadge tingkat={item.slksUsul} size="sm" />
                    </td>

                    <td className="px-3.5 py-2.5 text-right whitespace-nowrap">
                      <span className="font-mono font-semibold text-slate-800 text-xs tabular-nums">
                        {item.mkPnsTahun} Th {item.mkPnsBulan} Bl
                      </span>
                      {item.pegawai.noSkHukdis && (
                        <div className="text-[10px] text-rose-600 font-medium">SK Hukdis</div>
                      )}
                    </td>

                    <td className="px-3.5 py-2.5">
                      {item.statusKelayakan === 'MS' ? (
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 whitespace-nowrap">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                          Memenuhi
                        </span>
                      ) : (
                        <span
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-700 cursor-help whitespace-nowrap"
                          title={item.keteranganTms}
                        >
                          <AlertCircle className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                          TMS
                        </span>
                      )}
                    </td>

                    <td className="px-4 py-2.5 text-center whitespace-nowrap">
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
                            className="px-2 py-1 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-md cursor-pointer"
                          >
                            Batal
                          </button>
                        </div>
                      ) : (
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => onEditUsulan(item)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-teal-800 hover:bg-teal-50 rounded-md transition-colors cursor-pointer"
                          >
                            <Edit className="w-3.5 h-3.5" />
                            <span>Edit</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(item.id)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-rose-700 hover:bg-rose-50 rounded-md transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Hapus</span>
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Detail Pegawai */}
      {detailModalUsulan && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white rounded-xl max-w-xl w-full p-5 space-y-4 shadow-xl border border-slate-200 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between border-b border-slate-100 pb-3">
              <div>
                <h2 className="text-lg font-bold text-slate-900">{detailModalUsulan.pegawai.nama}</h2>
                <p className="text-xs font-mono text-slate-500 mt-0.5 tabular-nums">
                  NIP: {formatNIP(detailModalUsulan.pegawai.nip)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDetailModalUsulan(null)}
                className="text-slate-400 hover:text-slate-700 text-sm font-bold p-1 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 bg-slate-50 rounded-lg space-y-0.5">
                <span className="text-slate-500">Pangkat</span>
                <p className="font-bold text-slate-900">
                  {getPangkatName(
                    detailModalUsulan.pegawai.kdPangkat,
                    detailModalUsulan.pegawai.namaPangkat
                  )}
                </p>
              </div>
              <div className="p-3 bg-slate-50 rounded-lg space-y-0.5">
                <span className="text-slate-500">Masa Kerja</span>
                <p className="font-bold text-slate-900 font-mono tabular-nums">
                  {detailModalUsulan.mkPnsTahun} Tahun {detailModalUsulan.mkPnsBulan} Bulan
                </p>
              </div>
              <div className="col-span-2 p-3 bg-slate-50 rounded-lg space-y-0.5">
                <span className="text-slate-500">Jabatan & Unit Kerja</span>
                <p className="font-bold text-slate-900">{detailModalUsulan.pegawai.jabatan}</p>
                <p className="text-slate-600">{detailModalUsulan.pegawai.unitKerja}</p>
              </div>
            </div>

            <div
              className={`p-3 rounded-lg border text-xs flex items-start gap-2 ${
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
              <span>
                {detailModalUsulan.statusKelayakan === 'MS'
                  ? 'Memenuhi syarat pengusulan sesuai masa kerja dan catatan integritas.'
                  : detailModalUsulan.keteranganTms || 'Belum memenuhi syarat.'}
              </span>
            </div>

            <div className="flex justify-end pt-1">
              <button
                type="button"
                onClick={() => setDetailModalUsulan(null)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-lg text-xs cursor-pointer"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
