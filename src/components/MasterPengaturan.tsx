import React, { useState } from 'react';
import { Pegawai, PengaturanInstansi } from '../types/slks';
import { parseNIP } from '../utils/nipParser';
import { getPangkatName, resolvePangkat } from '../data/pangkatData';
import { formatNamaDanGelar, formatJabatanAtauUnitKerja } from '../utils/textFormatter';
import {
  FileSpreadsheet,
  Upload,
  CheckCircle2,
  AlertCircle,
  Trash2,
  Download,
  Search,
  Users,
} from 'lucide-react';

interface MasterPengaturanProps {
  pengaturan: PengaturanInstansi;
  pegawaiList: Pegawai[];
  onImportPegawai: (imported: Pegawai[]) => { total: number };
  onDeletePegawai: (nip: string) => void;
  onSelectPegawaiForProposal: (nip: string) => void;
}

export const MasterPengaturan: React.FC<MasterPengaturanProps> = ({
  pengaturan,
  pegawaiList,
  onImportPegawai,
  onDeletePegawai,
  onSelectPegawaiForProposal,
}) => {
  const [confirmDeleteNip, setConfirmDeleteNip] = useState<string | null>(null);
  const [toastNotif, setToastNotif] = useState<{ type: 'success' | 'error'; message: string } | null>(
    null
  );
  const [searchPegawai, setSearchPegawai] = useState('');

  const triggerToast = (type: 'success' | 'error', message: string) => {
    setToastNotif({ type, message });
    setTimeout(() => setToastNotif(null), 4000);
  };

  const splitCsvLine = (line: string, sep: string): string[] => {
    const result: string[] = [];
    let current = '';
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const char = line[i];
      if (char === '"') {
        if (inQuotes && line[i + 1] === '"') {
          current += '"';
          i++;
        } else {
          inQuotes = !inQuotes;
        }
      } else if (char === sep && !inQuotes) {
        result.push(current.trim());
        current = '';
      } else {
        current += char;
      }
    }
    result.push(current.trim());
    return result;
  };

  const parseRowsToPegawai = (content: string, separator: string = ','): Pegawai[] => {
    let lines = content
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter((l) => l.length > 0);

    if (lines.length === 0) return [];
    if (lines[0].toLowerCase().startsWith('sep=')) {
      lines = lines.slice(1);
      if (lines.length === 0) return [];
    }

    let sep = separator;
    if (lines[0].includes('\t')) sep = '\t';
    else if (lines[0].includes(';') && !lines[0].includes('\t')) sep = ';';
    else if (lines[0].includes(',') && !lines[0].includes('\t')) sep = ',';

    const header = splitCsvLine(lines[0], sep).map((h) =>
      h.toLowerCase().trim().replace(/^["']|["']$/g, '')
    );

    let nipIdx = header.findIndex((h) => h.includes('nip'));
    let namaIdx = header.findIndex((h) => h.includes('nama'));
    let pangkatIdx = header.findIndex((h) => h.includes('pangkat') || h.includes('gol'));
    let jabatanIdx = header.findIndex((h) => h.includes('jabatan'));
    let unitIdx = header.findIndex((h) => h.includes('unit') || h.includes('kerja'));

    const startIdx = nipIdx !== -1 || namaIdx !== -1 ? 1 : 0;
    if (nipIdx === -1) nipIdx = 0;
    if (namaIdx === -1) namaIdx = 1;
    if (pangkatIdx === -1) pangkatIdx = 2;
    if (jabatanIdx === -1) jabatanIdx = 3;
    if (unitIdx === -1) unitIdx = 4;

    const result: Pegawai[] = [];

    for (let i = startIdx; i < lines.length; i++) {
      const parts = splitCsvLine(lines[i], sep).map((p) =>
        p.trim().replace(/^["']|["']$/g, '')
      );
      if (parts.length < 2) continue;

      const rawNip = (parts[nipIdx] || '').replace(/\D/g, '');
      const rawNama = parts[namaIdx] || '';
      if (!rawNip || rawNip.length < 18 || !rawNama) continue;

      const nipInfo = parseNIP(rawNip);
      const resolvedPangkat = resolvePangkat(parts[pangkatIdx] || 'Penata');

      result.push({
        nip: rawNip,
        nama: formatNamaDanGelar(rawNama),
        kdPangkat: resolvedPangkat.kode,
        namaPangkat: resolvedPangkat.nama,
        jabatan: formatJabatanAtauUnitKerja(parts[jabatanIdx] || 'Pegawai Negeri Sipil'),
        unitKerja: formatJabatanAtauUnitKerja(parts[unitIdx] || 'Instansi Terkait'),
        instansi: pengaturan.namaInstansi,
        kabKota: pengaturan.kabKota,
        provinsi: pengaturan.provinsi,
        kdWil: pengaturan.kdWil,
        jenisKelamin: nipInfo.jenisKelamin || 'Laki-laki',
        tanggalLahir: nipInfo.tanggalLahir || '1985-01-01',
        tmtCpns: nipInfo.tmtCpns || '2010-01-01',
        riwayatSlks: [],
      });
    }

    return result;
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      if (text) {
        const parsed = parseRowsToPegawai(text, ',');
        if (parsed.length === 0) {
          triggerToast('error', 'Format file belum sesuai atau NIP 18 digit tidak ditemukan.');
          return;
        }
        const res = onImportPegawai(parsed);
        triggerToast('success', `${res.total} data pegawai berhasil dimuat.`);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleDownloadTemplate = () => {
    const header = ['NIP', 'NAMA', 'PANGKAT', 'JABATAN', 'UNIT_KERJA'];
    const sampleRows = [
      ['198506142010011002', 'Budi Santoso, S.STP.', 'Penata', 'Kepala Subbagian Kepegawaian', 'BKPSDM'],
      ['197804121998032001', 'Dra. Hj. Siti Aminah, M.Pd.', 'Pembina Tingkat I', 'Guru Ahli Madya', 'SMAN 1'],
    ];

    const formatCell = (val: string) => {
      if (val.includes(',') || val.includes('"') || val.includes('\n')) {
        return `"${val.replace(/"/g, '""')}"`;
      }
      return val;
    };

    const csvLines = [
      'sep=,',
      header.map(formatCell).join(','),
      ...sampleRows.map((row) => row.map(formatCell).join(',')),
    ];

    const blob = new Blob(['\uFEFF' + csvLines.join('\r\n')], {
      type: 'text/csv;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'Template_Pegawai_5_Kolom.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const filteredPegawaiList = pegawaiList.filter((p) => {
    const q = searchPegawai.toLowerCase();
    return (
      !searchPegawai ||
      p.nama.toLowerCase().includes(q) ||
      p.nip.includes(q) ||
      (p.unitKerja && p.unitKerja.toLowerCase().includes(q))
    );
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 space-y-5">
      {toastNotif && (
        <div
          className={`fixed top-16 right-4 sm:right-6 z-50 px-5 py-3 rounded-xl shadow-xl flex items-center gap-2.5 text-xs sm:text-sm font-semibold text-white ${
            toastNotif.type === 'success' ? 'bg-emerald-800' : 'bg-rose-700'
          }`}
        >
          {toastNotif.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-200 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 text-rose-200 shrink-0" />
          )}
          <span>{toastNotif.message}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-stone-900">
            Master Data Pegawai
          </h1>
          <p className="text-xs text-stone-500 mt-0.5">
            Impor dan kelola basis data ASN (5 kolom CSV).
          </p>
        </div>
        <button
          type="button"
          onClick={handleDownloadTemplate}
          className="inline-flex items-center gap-2 px-3.5 py-2 text-xs sm:text-sm font-semibold text-orange-700 bg-white border border-stone-200 hover:bg-orange-50 rounded-lg transition-colors cursor-pointer shrink-0"
        >
          <Download className="w-4 h-4 text-orange-600" />
          <span>Unduh Template CSV</span>
        </button>
      </div>

      {/* Impor Data Pegawai */}
      <div className="bg-white border border-stone-200 rounded-xl p-5 grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
        <div className="lg:col-span-6 space-y-3">
          <div className="flex items-center gap-2">
            <FileSpreadsheet className="w-4 h-4 text-orange-600" />
            <h2 className="text-xs font-bold uppercase tracking-wider text-stone-800">
              Format Impor Data Pegawai (CSV)
            </h2>
          </div>

          <div className="border border-stone-200 rounded-lg overflow-hidden text-xs">
            <div className="grid grid-cols-5 text-center font-semibold bg-orange-50 text-stone-700 py-2 divide-x divide-stone-200">
              <div>NIP</div>
              <div>NAMA</div>
              <div>PANGKAT</div>
              <div>JABATAN</div>
              <div>UNIT_KERJA</div>
            </div>
            <div className="grid grid-cols-5 text-center text-stone-500 py-2 divide-x divide-stone-100 text-[11px] bg-white font-mono">
              <div className="truncate px-1.5">19850614...</div>
              <div className="truncate px-1.5">Nama ASN</div>
              <div className="truncate px-1.5">III/c</div>
              <div className="truncate px-1.5">Jabatan</div>
              <div className="truncate px-1.5">Unit Kerja</div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-6 border-2 border-dashed border-orange-200 hover:border-orange-500 rounded-xl p-5 text-center bg-orange-50/40 transition-colors">
          <Upload className="w-6 h-6 text-orange-600 mx-auto mb-1.5" />
          <p className="text-xs font-semibold text-stone-700 mb-3">
            Pilih berkas CSV daftar pegawai (otomatis menggantikan daftar lama)
          </p>
          <input
            type="file"
            accept=".csv,.txt"
            onChange={handleFileUpload}
            className="inline-block text-xs text-stone-600 file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-orange-600 file:text-white hover:file:bg-orange-700 cursor-pointer"
          />
        </div>
      </div>

      {/* Tabel Data Pegawai */}
      <div className="bg-white border border-stone-200 rounded-xl overflow-hidden">
        <div className="p-4 border-b border-stone-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-orange-600" />
            <h2 className="text-sm font-bold text-stone-900">
              Daftar Pegawai ({pegawaiList.length} ASN)
            </h2>
          </div>

          <div className="relative max-w-xs w-full">
            <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-stone-400" />
            <input
              type="text"
              value={searchPegawai}
              onChange={(e) => setSearchPegawai(e.target.value)}
              placeholder="Cari NIP, nama, atau unit..."
              className="w-full pl-8 pr-3 py-1.5 bg-stone-50 border border-stone-200 rounded-lg text-xs outline-none focus:bg-white focus:border-orange-500"
            />
          </div>
        </div>

        <div className="overflow-x-auto max-h-[26rem]">
          <table className="min-w-full divide-y divide-stone-200 text-xs">
            <thead className="bg-stone-50 font-semibold text-stone-600 sticky top-0 z-10 text-[11px] uppercase tracking-wider">
              <tr>
                <th className="px-3.5 py-2.5 text-center w-10">No</th>
                <th className="px-3.5 py-2.5 text-left">NIP</th>
                <th className="px-3.5 py-2.5 text-left">Nama Pegawai</th>
                <th className="px-3.5 py-2.5 text-left">Pangkat</th>
                <th className="px-3.5 py-2.5 text-left">Jabatan</th>
                <th className="px-3.5 py-2.5 text-left">Unit Kerja</th>
                <th className="px-3.5 py-2.5 text-right w-28">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 bg-white">
              {filteredPegawaiList.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-stone-400">
                    Belum ada data pegawai.
                  </td>
                </tr>
              ) : (
                filteredPegawaiList.map((p, idx) => (
                  <tr key={p.nip} className="hover:bg-orange-50/40 transition-colors">
                    <td className="px-3.5 py-2 text-center text-stone-400 font-mono tabular-nums">
                      {idx + 1}
                    </td>
                    <td className="px-3.5 py-2 font-mono font-semibold text-stone-800 tabular-nums whitespace-nowrap">
                      {p.nip}
                    </td>
                    <td className="px-3.5 py-2 font-bold text-stone-900">{p.nama}</td>
                    <td className="px-3.5 py-2 text-stone-700 font-medium">
                      {getPangkatName(p.kdPangkat, p.namaPangkat)}
                    </td>
                    <td className="px-3.5 py-2 text-stone-600 truncate max-w-xs">{p.jabatan}</td>
                    <td className="px-3.5 py-2 text-stone-600 truncate max-w-xs">{p.unitKerja}</td>
                    <td className="px-3.5 py-2 text-right whitespace-nowrap">
                      {confirmDeleteNip === p.nip ? (
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              onDeletePegawai(p.nip);
                              setConfirmDeleteNip(null);
                            }}
                            className="px-2 py-1 bg-rose-600 text-white rounded text-[11px] font-bold cursor-pointer"
                          >
                            Hapus
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteNip(null)}
                            className="px-2 py-1 text-stone-600 hover:bg-stone-100 rounded text-[11px] font-semibold cursor-pointer"
                          >
                            Batal
                          </button>
                        </div>
                      ) : (
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => onSelectPegawaiForProposal(p.nip)}
                            className="px-2.5 py-1 text-orange-700 hover:bg-orange-50 rounded-md font-semibold text-[11px] transition-colors cursor-pointer"
                          >
                            Usulkan
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteNip(p.nip)}
                            className="p-1 text-stone-400 hover:text-rose-600 transition-colors cursor-pointer"
                            title="Hapus"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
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
    </div>
  );
};
