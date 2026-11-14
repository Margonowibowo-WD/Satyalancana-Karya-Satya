/**
 * ==============================================================================
 * KODE GOOGLE APPS SCRIPT - SI-SLKS PRIBADI (SIMPAN & MUAT DARI GOOGLE SHEET)
 * ==============================================================================
 * Cara Memasang:
 * 1. Buka Google Spreadsheet Anda (buat baru atau pakai yang sudah ada).
 * 2. Klik menu: Ekstensi (Extensions) -> Apps Script.
 * 3. Hapus semua kode bawaan, lalu Salin & Tempel seluruh kode ini.
 * 4. Klik ikon Simpan (Ctrl+S).
 * 5. Klik tombol biru: Terapkan (Deploy) -> Penerapan baru (New deployment).
 * 6. Pilih jenis: Aplikasi Web (Web app).
 *    - Jalankan sebagai: Saya (Me)
 *    - Siapa yang memiliki akses: Siapa saja (Anyone) -> WAJIB!
 * 7. Klik Terapkan (Deploy), izinkan akses akun Google Anda.
 * 8. Salin URL Aplikasi Web (berakhiran /exec), lalu tempel ke file:
 *    src/config/googleSheetConfig.ts (pada bagian APPS_SCRIPT_URL).
 * ==============================================================================
 */

var SHEET_PENGATURAN = 'Master_Pengaturan';
var SHEET_PEGAWAI = 'Master_Pegawai';
var SHEET_USULAN = 'Usulan_SLKS';

function asText(val) {
  if (val === null || val === undefined) return '';
  var str = String(val);
  if (str === '') return '';
  return "'" + str;
}

function getOrCreateSheet(ss, name, headers) {
  var sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
    if (headers && headers.length > 0) {
      sheet.appendRow(headers);
      var headerRange = sheet.getRange(1, 1, 1, headers.length);
      headerRange.setBackground('#0f766e');
      headerRange.setFontColor('#ffffff');
      headerRange.setFontWeight('bold');
      sheet.setFrozenRows(1);
    }
  }
  return sheet;
}

function doGet(e) {
  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var result = {
      status: 'ok',
      pengaturan: null,
      pegawai: [],
      usulan: []
    };

    // 1. Baca Master_Pengaturan
    var sheetPengaturan = ss.getSheetByName(SHEET_PENGATURAN);
    if (sheetPengaturan && sheetPengaturan.getLastRow() >= 2) {
      var rowsP = sheetPengaturan.getDataRange().getDisplayValues();
      var r = rowsP[1]; // baris ke-2
      if (r && (r[0] || r[1] || r[2])) {
        result.pengaturan = {
          namaInstansi: r[0] || 'Pemerintah Kabupaten / Kota',
          kabKota: r[0] || '',
          provinsi: r[1] || '',
          kdWil: r[2] || '',
          bulanPengusulan: Number(r[3]) || 8,
          tahunPengusulan: Number(r[4]) || 2026
        };
      }
    }

    // 2. Baca Master_Pegawai
    var sheetPegawai = ss.getSheetByName(SHEET_PEGAWAI);
    if (sheetPegawai && sheetPegawai.getLastRow() >= 2) {
      var rowsPeg = sheetPegawai.getDataRange().getDisplayValues();
      for (var i = 1; i < rowsPeg.length; i++) {
        var row = rowsPeg[i];
        var nip = String(row[0] || '').replace(/\D/g, '');
        if (!nip || nip.length < 18) continue;
        result.pegawai.push({
          nip: nip,
          nama: row[1] || '',
          kdPangkat: row[2] || 'III/a',
          namaPangkat: row[3] || 'Penata Muda',
          jabatan: row[4] || '',
          unitKerja: row[5] || '',
          instansi: result.pengaturan ? result.pengaturan.namaInstansi : 'Pemerintah Daerah',
          kabKota: result.pengaturan ? result.pengaturan.kabKota : 'Kabupaten / Kota',
          provinsi: result.pengaturan ? result.pengaturan.provinsi : 'Provinsi',
          kdWil: result.pengaturan ? result.pengaturan.kdWil : '00.00',
          jenisKelamin: row[6] === 'Perempuan' ? 'Perempuan' : 'Laki-laki',
          tanggalLahir: row[7] || '',
          tmtCpns: row[8] || '',
          riwayatSlks: []
        });
      }
    }

    // 3. Baca Usulan_SLKS
    var sheetUsulan = ss.getSheetByName(SHEET_USULAN);
    if (sheetUsulan && sheetUsulan.getLastRow() >= 2) {
      var rowsUsl = sheetUsulan.getDataRange().getDisplayValues();
      for (var j = 1; j < rowsUsl.length; j++) {
        var u = rowsUsl[j];
        var idUsl = u[0];
        var nipUsl = String(u[2] || '').replace(/\D/g, '');
        if (!idUsl || !nipUsl) continue;

        var slksLamaTingkat = u[14] || '';
        var slksLamaNoKeppres = u[15] || '';
        var slksLamaTglKeppres = u[16] || '';
        var riwayatSlks = slksLamaTingkat
          ? [{
              id: 'RW-' + idUsl,
              tingkat: slksLamaTingkat,
              label: slksLamaTingkat === 'XXX' ? '30 Tahun' : (slksLamaTingkat === 'XX' ? '20 Tahun' : '10 Tahun'),
              noKeppres: slksLamaNoKeppres || '-',
              tglKeppres: slksLamaTglKeppres || ''
            }]
          : [];

        result.usulan.push({
          id: idUsl,
          idPegawai: nipUsl,
          pegawai: {
            nip: nipUsl,
            nama: u[3] || '',
            kdPangkat: u[4] || 'III/a',
            namaPangkat: u[5] || 'Penata Muda',
            jabatan: u[6] || '',
            unitKerja: u[7] || '',
            instansi: u[24] || 'Pemerintah Daerah',
            kabKota: u[24] || '',
            provinsi: u[25] || '',
            kdWil: u[26] || '',
            jenisKelamin: u[8] === 'Perempuan' ? 'Perempuan' : 'Laki-laki',
            tanggalLahir: u[9] || '',
            tmtCpns: u[10] || '',
            tmtPns: u[10] || '',
            noSkHukdis: u[11] || undefined,
            tmtHukdis: u[12] || undefined,
            noSkCltn: u[13] || undefined,
            tmtCltn: u[27] || undefined,
            riwayatSlks: riwayatSlks
          },
          mkPnsTahun: Number(u[18]) || 0,
          mkPnsBulan: Number(u[19]) || 0,
          mkHukdisTahun: u[11] ? 1 : 0,
          mkHukdisBulan: 0,
          slksLamaTingkat: slksLamaTingkat,
          slksLamaNoKeppres: slksLamaNoKeppres,
          slksLamaTglKeppres: slksLamaTglKeppres,
          slksUsul: u[17] || 'X',
          bulanPengusulan: Number(u[20]) || 8,
          tahunPengusulan: Number(u[21]) || 2026,
          statusKelayakan: u[22] === 'TMS' ? 'TMS' : 'MS',
          keteranganTms: u[23] || '',
          statusUsulan: u[22] === 'TMS' ? 'Perlu Perbaikan (TMS)' : 'Diusulkan ke BKN',
          tanggalUsulan: u[1] || ''
        });
      }
    }

    return ContentService
      .createTextOutput(JSON.stringify(result))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ status: 'error', message: err.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.tryLock(15000);

  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var data = JSON.parse(e.postData.contents);
    var action = data.action || 'tambahUsulan';

    // 1. SIMPAN PENGATURAN MASTER DATA (Kabupaten, Provinsi, Kode Wilayah, Periode)
    if (action === 'simpanPengaturan') {
      var headersP = ['Kabupaten / Kota', 'Provinsi', 'Kode Wilayah', 'Bulan Pengusulan', 'Tahun Pengusulan', 'Terakhir Diperbarui'];
      var sheetP = getOrCreateSheet(ss, SHEET_PENGATURAN, headersP);
      var rowValues = [[
        asText(data.kabKota || ''),
        asText(data.provinsi || ''),
        asText(data.kdWil || ''),
        Number(data.bulanPengusulan) || 8,
        Number(data.tahunPengusulan) || 2026,
        asText(new Date().toLocaleString('id-ID'))
      ]];
      sheetP.getRange(2, 1, 1, headersP.length).setValues(rowValues);
      return ContentService.createTextOutput(JSON.stringify({ result: 'success', action: action }))
        .setMimeType(ContentService.MimeType.JSON);
    }

    // 2. SIMPAN MASTER PEGAWAI (Dari Impor CSV)
    if (action === 'simpanPegawai') {
      var headersPeg = ['NIP', 'Nama Pegawai', 'Kode Pangkat', 'Nama Pangkat', 'Jabatan', 'Unit Kerja', 'Jenis Kelamin', 'Tanggal Lahir', 'TMT CPNS'];
      var sheetPeg = getOrCreateSheet(ss, SHEET_PEGAWAI, headersPeg);
      if (sheetPeg.getLastRow() > 1) {
        sheetPeg.getRange(2, 1, sheetPeg.getLastRow() - 1, headersPeg.length).clearContent();
      }
      var list = data.pegawaiList || [];
      if (list.length > 0) {
        var rows = list.map(function(p) {
          return [
            asText(p.nip),
            p.nama || '',
            asText(p.kdPangkat || ''),
            p.namaPangkat || '',
            p.jabatan || '',
            p.unitKerja || '',
            p.jenisKelamin || 'Laki-laki',
            asText(p.tanggalLahir || ''),
            asText(p.tmtCpns || '')
          ];
        });
        sheetPeg.getRange(2, 1, rows.length, headersPeg.length).setValues(rows);
      }
      return ContentService.createTextOutput(JSON.stringify({ result: 'success', total: list.length }))
        .setMimeType(ContentService.MimeType.JSON);
    }

    // 3. HAPUS USULAN BERDASARKAN ID
    if (action === 'hapusUsulan') {
      var sheetUslDel = ss.getSheetByName(SHEET_USULAN);
      if (sheetUslDel && sheetUslDel.getLastRow() >= 2) {
        var ids = sheetUslDel.getRange(2, 1, sheetUslDel.getLastRow() - 1, 1).getDisplayValues();
        for (var k = ids.length - 1; k >= 0; k--) {
          if (ids[k][0] === String(data.id)) {
            sheetUslDel.deleteRow(k + 2);
          }
        }
      }
      return ContentService.createTextOutput(JSON.stringify({ result: 'success', action: action }))
        .setMimeType(ContentService.MimeType.JSON);
    }

    // 4. TAMBAH / UPDATE USULAN SLKS
    var headersU = [
      'ID Usulan', 'Tanggal Input', 'NIP', 'Nama Pegawai', 'Kode Pangkat', 'Pangkat',
      'Jabatan', 'Unit Kerja', 'Jenis Kelamin', 'Tanggal Lahir', 'TMT CPNS',
      'No SK Hukdis', 'TMT Hukdis', 'No SK CLTN',
      'SLKS Lama', 'No Keppres Lama', 'Tgl Keppres Lama',
      'SLKS Usulan', 'MK Tahun', 'MK Bulan', 'Bulan Usul', 'Tahun Usul',
      'Kelayakan', 'Keterangan TMS', 'Kabupaten', 'Provinsi', 'Kode Wilayah', 'TMT CLTN'
    ];
    var sheetU = getOrCreateSheet(ss, SHEET_USULAN, headersU);
    var newRow = [
      asText(data.id),
      asText(data.tanggalUsulan || ''),
      asText(data.nip),
      data.nama || '',
      asText(data.kdPangkat || ''),
      data.namaPangkat || '',
      data.jabatan || '',
      data.unitKerja || '',
      data.jenisKelamin || 'Laki-laki',
      asText(data.tanggalLahir || ''),
      asText(data.tmtCpns || ''),
      asText(data.noSkHukdis || ''),
      asText(data.tmtHukdis || ''),
      asText(data.noSkCltn || ''),
      asText(data.slksLamaTingkat || ''),
      asText(data.slksLamaNoKeppres || ''),
      asText(data.slksLamaTglKeppres || ''),
      asText(data.slksUsul || 'X'),
      Number(data.mkPnsTahun) || 0,
      Number(data.mkPnsBulan) || 0,
      Number(data.bulanPengusulan) || 8,
      Number(data.tahunPengusulan) || 2026,
      data.statusKelayakan || 'MS',
      data.keteranganTms || '',
      asText(data.kabKota || ''),
      asText(data.provinsi || ''),
      asText(data.kdWil || ''),
      asText(data.tmtCltn || '')
    ];

    // Cek apakah ID sudah ada (untuk mode Edit agar tidak duplikat)
    var updated = false;
    if (sheetU.getLastRow() >= 2) {
      var existingIds = sheetU.getRange(2, 1, sheetU.getLastRow() - 1, 1).getDisplayValues();
      for (var rIdx = 0; rIdx < existingIds.length; rIdx++) {
        if (existingIds[rIdx][0] === String(data.id)) {
          sheetU.getRange(rIdx + 2, 1, 1, headersU.length).setValues([newRow]);
          updated = true;
          break;
        }
      }
    }
    if (!updated) {
      sheetU.appendRow(newRow);
    }

    return ContentService
      .createTextOutput(JSON.stringify({ result: 'success', updated: updated }))
      .setMimeType(ContentService.MimeType.JSON);

  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ result: 'error', message: err.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  } finally {
    lock.releaseLock();
  }
}
