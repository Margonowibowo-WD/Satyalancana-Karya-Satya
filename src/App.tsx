import React, { useState, useEffect } from 'react';
import { Navbar, ActiveTab } from './components/Navbar';
import { FormUsulanSLKS } from './components/FormUsulanSLKS';
import { TabelDaftarUsulan } from './components/TabelDaftarUsulan';
import { MasterPengaturan } from './components/MasterPengaturan';
import {
  getPegawaiList,
  getUsulanList,
  saveUsulan,
  deleteUsulan,
  getPengaturanInstansi,
  replacePegawaiList,
  replaceUsulanList,
  deletePegawai,
} from './utils/storage';
import {
  isGoogleSheetConfigured,
  fetchAllFromGoogleSheet,
  syncPegawaiListToGoogleSheet,
  deleteUsulanFromGoogleSheet,
} from './utils/googleSheetsSync';
import { Pegawai, UsulanSLKS } from './types/slks';

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('input');
  const [pegawaiList, setPegawaiList] = useState<Pegawai[]>([]);
  const [usulanList, setUsulanList] = useState<UsulanSLKS[]>([]);
  const pengaturan = getPengaturanInstansi();
  const [selectedUsulanForEdit, setSelectedUsulanForEdit] = useState<UsulanSLKS | null>(null);

  useEffect(() => {
    setPegawaiList(getPegawaiList());
    setUsulanList(getUsulanList());

    if (isGoogleSheetConfigured()) {
      fetchAllFromGoogleSheet()
        .then((remote) => {
          if (!remote) return;
          try {
            if (remote.pegawai && remote.pegawai.length > 0) {
              replacePegawaiList(remote.pegawai);
              setPegawaiList(getPegawaiList());
            }
            if (remote.usulan && remote.usulan.length > 0) {
              const sorted = replaceUsulanList(remote.usulan);
              setUsulanList(sorted);
            }
          } catch (err) {
            console.error('Gagal memproses data Google Sheet:', err);
          }
        })
        .catch((err) => {
          console.error('Gagal memuat Google Sheet:', err);
        });
    }
  }, []);

  const handleSaveUsulan = (usulan: UsulanSLKS) => {
    const updated = saveUsulan(usulan);
    setUsulanList(updated);
    setPegawaiList(getPegawaiList());
    setSelectedUsulanForEdit(null);
  };

  const handleDeleteUsulan = (id: string) => {
    const updated = deleteUsulan(id);
    setUsulanList(updated);
    if (isGoogleSheetConfigured()) {
      deleteUsulanFromGoogleSheet(id);
    }
  };

  const handleEditUsulan = (usulan: UsulanSLKS) => {
    setSelectedUsulanForEdit(usulan);
    setActiveTab('input');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleImportPegawai = (incoming: Pegawai[]) => {
    const res = replacePegawaiList(incoming);
    setPegawaiList(getPegawaiList());
    if (isGoogleSheetConfigured()) {
      syncPegawaiListToGoogleSheet(incoming);
    }
    return res;
  };

  const handleDeletePegawai = (nip: string) => {
    const updated = deletePegawai(nip);
    setPegawaiList(updated);
    if (isGoogleSheetConfigured()) {
      syncPegawaiListToGoogleSheet(updated);
    }
  };

  const handleSelectPegawaiForProposal = (nip: string) => {
    const existingUsulan = usulanList.find((u) => u.pegawai.nip === nip);
    if (existingUsulan) {
      setSelectedUsulanForEdit(existingUsulan);
      setActiveTab('input');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    const p = pegawaiList.find((item) => item.nip === nip);
    if (p) {
      const lastSlks = p.riwayatSlks && p.riwayatSlks.length > 0 ? p.riwayatSlks[p.riwayatSlks.length - 1] : undefined;
      const lamaTingkat = lastSlks?.tingkat || '';
      const autoUsul = lamaTingkat === 'X' ? 'XX' : lamaTingkat === 'XX' || lamaTingkat === 'XXX' ? 'XXX' : 'X';

      setSelectedUsulanForEdit({
        id: `USL-${Date.now()}`,
        idPegawai: p.nip,
        pegawai: p,
        mkPnsTahun: 0,
        mkPnsBulan: 0,
        mkHukdisTahun: 0,
        mkHukdisBulan: 0,
        slksLamaTingkat: lamaTingkat,
        slksLamaNoKeppres: lastSlks?.noKeppres || '',
        slksLamaTglKeppres: lastSlks?.tglKeppres || '',
        slksUsul: autoUsul,
        bulanPengusulan: pengaturan.bulanPengusulan || 8,
        tahunPengusulan: pengaturan.tahunPengusulan || 2026,
        statusKelayakan: 'MS',
        statusUsulan: 'Draf',
        tanggalUsulan: new Date().toISOString().split('T')[0],
      });
    }
    setActiveTab('input');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleExportBackup = () => {
    const backupData = {
      version: '1.0',
      exportedAt: new Date().toISOString(),
      instansi: pengaturan,
      pegawai: pegawaiList,
      usulan: usulanList,
    };
    const jsonStr = JSON.stringify(backupData, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const safeKab = (pengaturan.kabKota || 'slks').toLowerCase().replace(/[^a-z0-9]/g, '_');
    a.href = url;
    a.download = `backup_slks_${safeKab}_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-[#F4F3EF] flex flex-col text-stone-800">
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onNewProposal={() => {
          setSelectedUsulanForEdit(null);
          setActiveTab('input');
        }}
        namaDaerah={pengaturan.kabKota}
        kodeWilayah={pengaturan.kdWil}
      />

      <main className="flex-1 flex flex-col">
        {activeTab === 'input' && (
          <FormUsulanSLKS
            pegawaiList={pegawaiList}
            usulanList={usulanList}
            onSaveUsulan={handleSaveUsulan}
            selectedUsulanForEdit={selectedUsulanForEdit}
            onEditExisting={handleEditUsulan}
            onClearEdit={() => setSelectedUsulanForEdit(null)}
            pengaturan={pengaturan}
          />
        )}

        {activeTab === 'daftar' && (
          <div className="flex-1">
            <TabelDaftarUsulan
              usulanList={usulanList}
              onEditUsulan={handleEditUsulan}
              onDeleteUsulan={handleDeleteUsulan}
              pengaturan={pengaturan}
              onExportBackup={handleExportBackup}
              editingUsulanId={selectedUsulanForEdit?.id}
            />
          </div>
        )}

        {activeTab === 'master' && (
          <div className="flex-1">
            <MasterPengaturan
              pengaturan={pengaturan}
              pegawaiList={pegawaiList}
              onImportPegawai={handleImportPegawai}
              onDeletePegawai={handleDeletePegawai}
              onSelectPegawaiForProposal={handleSelectPegawaiForProposal}
            />
          </div>
        )}
      </main>

      <footer className="border-t border-stone-200/80 bg-white py-2 text-xs text-stone-500 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>SI-SLKS · Pengusulan Satyalancana Karya Satya (PP No. 35/2010)</span>
          <span>
            Dikembangkan oleh <strong className="text-stone-700">Margono Wibowo</strong> (BKPSDM Kabupaten Mukomuko)
          </span>
        </div>
      </footer>
    </div>
  );
}
