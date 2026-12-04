/**
 * Kamus singkatan baku yang selalu ditampilkan huruf kapital seluruhnya
 * pada Jabatan dan Unit Kerja.
 */
const UPPERCASE_ACRONYMS = new Set([
  'TK',
  'TKN',
  'SD',
  'SDN',
  'SDS',
  'SDI',
  'SMP',
  'SMPN',
  'SMPS',
  'SMA',
  'SMAN',
  'SMAS',
  'SMK',
  'SMKN',
  'SMKS',
  'SLB',
  'SLBN',
  'PAUD',
  'KB',
  'RA',
  'MI',
  'MIN',
  'MA',
  'MAN',
  'UPT',
  'UPTD',
  'RSUD',
  'RSU',
  'RS',
  'PKM',
  'BKD',
  'BKPSDM',
  'BPKAD',
  'BAPPEDA',
  'BAPPELITBANGDA',
  'BPBD',
  'DPRD',
  'DPR',
  'MPR',
  'SETDA',
  'SETWAN',
  'OPD',
  'SKPD',
  'UKPD',
  'ASN',
  'PNS',
  'CPNS',
  'PPPK',
  'P3K',
  'THL',
  'PTT',
  'TKS',
  'SDM',
  'TU',
  'IT',
  'TIK',
  'KUA',
  'KUB',
  'UKM',
  'UMKM',
  'IKM',
  'BUMN',
  'BUMD',
  'KUD',
  'PKK',
  'LPM',
  'LPMD',
  'BPD',
  'RT',
  'RW',
  'PKH',
  'BLT',
  'KKN',
  'DPMPTSP',
  'DISDUKCAPIL',
  'DINDUKCAPIL',
  'DUKCAPIL',
  'DISKOMINFO',
  'BAPENDA',
  'BPPRD',
  'DISPERINDAG',
  'DISPERINDAGKOP',
  'DISPORA',
  'DISPARPORA',
  'DINKES',
  'DISHUB',
  'DISNAKER',
  'DINSOS',
  'DISDIK',
  'DISDIKBUD',
  'PUPR',
  'SATPOL',
  'KESBANGPOL',
  'BPJS',
  'KIS',
  'KIP',
  'BKKBN',
  'KPU',
  'BAWASLU',
  'PMI',
  'PGRI',
  'KORPRI',
  'LPSE',
  'SPBE',
  'SAKIP',
  'LAKIP',
  'APBD',
  'APBN',
  'DPA',
  'RKA',
  'SPM',
  'PPK',
  'KPA',
  'PPTK',
  'PLT',
  'PLH',
  'PJ',
  'PJS',
  'TNI',
  'POLRI',
  'POLRES',
  'POLSEK',
  'KODIM',
  'KORAMIL',
  'BNN',
  'BMKG',
  'LKPP',
  'BKN',
  'KEMENAG',
  'KEMENDAGRI',
  'KEMENDIKBUD',
  'KEMENKES',
  'KEMENSOS',
  'SIMDA',
  'SIPD',
  'SIASN',
  'MYASN',
  'SLKS',
  'TPQ',
  'MTQ',
  'STQ',
  'LPTQ',
  'I',
  'II',
  'III',
  'IV',
  'V',
  'VI',
  'VII',
  'VIII',
  'IX',
  'X',
  'XI',
  'XII',
]);

const MIXED_CASE_WORDS: Record<string, string> = {
  mts: 'MTs',
  mtsn: 'MTsN',
  bumdes: 'BUMDes',
};

const VALID_2_LETTER_WORDS = new Set(['di', 'ke']);

const VALID_2_CONSONANT_ONSETS = new Set([
  'pr',
  'tr',
  'kr',
  'br',
  'dr',
  'gr',
  'fr',
  'pl',
  'kl',
  'bl',
  'gl',
  'fl',
  'sl',
  'sp',
  'st',
  'sk',
  'sw',
  'sy',
  'kh',
  'ny',
  'ng',
  'ps',
  'dw',
  'kw',
  'sh',
  'th',
]);

const VALID_3_CONSONANT_ONSETS = new Set(['str', 'skr', 'spr']);

const VALID_2_CONSONANT_ENDINGS = new Set([
  'ng',
  'ny',
  'kh',
  'sy',
  'ks',
  'ns',
  'rt',
  'rd',
  'rm',
  'st',
  'lf',
  'lm',
  'rk',
  'nk',
]);

const VALID_3_PLUS_CONSONANT_CLUSTERS = [
  'nstr',
  'kstr',
  'ngk',
  'ngg',
  'ngr',
  'ngl',
  'ngs',
  'ngb',
  'ngp',
  'ngd',
  'ngt',
  'ngj',
  'ngw',
  'ngm',
  'ngn',
  'mpk',
  'mpl',
  'mpr',
  'mps',
  'mbk',
  'mbr',
  'mbl',
  'ntr',
  'ndr',
  'ndl',
  'nst',
  'nkr',
  'skr',
  'str',
  'spr',
  'spl',
  'rkh',
  'khs',
  'rpr',
  'rtr',
  'rst',
  'ksp',
  'kspl',
  'ktr',
  'nsf',
  'nsm',
  'nsp',
  'nsl',
  'nfr',
  'mpt',
];

/**
 * Mengecek apakah sebuah kata tampak seperti kata Bahasa Indonesia yang bermakna
 * (bukan singkatan / kode tanpa vokal / gugus konsonan singkatan seperti UKM, OPD, BKD, P3K).
 */
function isMeaningfulIndonesianWord(core: string): boolean {
  const lower = core.toLowerCase();

  if (/\d/.test(lower)) return false;
  if (!/[aiueo]/.test(lower) || !/[bcdfghjklmnpqrstvwxyz]/.test(lower)) return false;

  if (lower.length <= 2) {
    return VALID_2_LETTER_WORDS.has(lower);
  }

  // Cek awal kata dengan 2 atau 3 konsonan berurutan
  const startConsonantMatch = lower.match(/^([bcdfghjklmnpqrstvwxyz]+)/);
  if (startConsonantMatch) {
    const onset = startConsonantMatch[1];
    if (onset.length === 2 && !VALID_2_CONSONANT_ONSETS.has(onset)) return false;
    if (onset.length === 3 && !VALID_3_CONSONANT_ONSETS.has(onset)) return false;
    if (onset.length > 3) return false;
  }

  // Cek akhir kata dengan 2+ konsonan berurutan
  const endConsonantMatch = lower.match(/([bcdfghjklmnpqrstvwxyz]+)$/);
  if (endConsonantMatch) {
    const coda = endConsonantMatch[1];
    if (coda.length === 2 && !VALID_2_CONSONANT_ENDINGS.has(coda)) return false;
    if (coda.length >= 3) return false;
  }

  // Cek gugus konsonan tengah kata yang panjang (>= 3 konsonan berurutan)
  const clusters = lower.match(/[bcdfghjklmnpqrstvwxyz]{3,}/g);
  if (clusters) {
    for (const cluster of clusters) {
      if (!VALID_3_PLUS_CONSONANT_CLUSTERS.includes(cluster)) {
        return false;
      }
    }
  }

  return true;
}

/**
 * Membersihkan koma dan spasi berlebih serta menerapkan Capital Each Word
 * hanya pada kata yang bermakna. Singkatan (seperti TK, SD, SMP, UKM) atau
 * kata yang sengaja diketik huruf besar seluruhnya tidak diubah menjadi huruf kecil.
 */
export function formatJabatanAtauUnitKerja(input: string): string {
  if (!input) return '';

  // Hapus semua koma dan baris baru, ubah spasi berlebih menjadi satu spasi
  const cleaned = input.replace(/[,\r\n]+/g, ' ').replace(/\s+/g, ' ').trim();
  if (!cleaned) return '';

  const hasAnyLowercase = /[a-z]/.test(cleaned);

  return cleaned
    .split(' ')
    .map((token) =>
      token
        .split(/([/-])/)
        .map((part) => {
          if (part === '/' || part === '-') return part;
          const match = part.match(/^([^a-zA-Z0-9]*)([a-zA-Z0-9]+)([^a-zA-Z0-9]*)$/);
          if (!match) return part;

          const [, prefix, core, suffix] = match;
          const lower = core.toLowerCase();
          const upper = core.toUpperCase();

          if (MIXED_CASE_WORDS[lower]) {
            return `${prefix}${MIXED_CASE_WORDS[lower]}${suffix}`;
          }

          if (UPPERCASE_ACRONYMS.has(upper)) {
            return `${prefix}${upper}${suffix}`;
          }

          // Jika input memakai huruf campuran dan kata ini diketik KAPITAL semua oleh pengguna,
          // pertahankan sebagai singkatan/akronim pilihan pengguna (jangan diubah kembali).
          if (hasAnyLowercase && core === upper && /[A-Z]/.test(core)) {
            return part;
          }

          // Jika bukan kata bermakna (misalnya singkatan/kode tak dikenal), jangan ubah
          if (!isMeaningfulIndonesianWord(core)) {
            return part;
          }

          const titled = lower.charAt(0).toUpperCase() + lower.slice(1);
          return `${prefix}${titled}${suffix}`;
        })
        .join('')
    )
    .join(' ');
}

const FRONT_TITLES: Record<string, string> = {
  drs: 'Drs.',
  dra: 'Dra.',
  ir: 'Ir.',
  prof: 'Prof.',
  h: 'H.',
  hj: 'Hj.',
  kh: 'K.H.',
  'k.h': 'K.H.',
  apt: 'apt.',
  ns: 'Ns.',
  tgk: 'Tgk.',
};

const BACK_TITLES: Record<string, string> = {
  's.stp': 'S.STP.',
  sstp: 'S.STP.',
  's.sos': 'S.Sos.',
  ssos: 'S.Sos.',
  's.sos.i': 'S.Sos.I.',
  ssosi: 'S.Sos.I.',
  's.pd': 'S.Pd.',
  spd: 'S.Pd.',
  's.pd.i': 'S.Pd.I.',
  spdi: 'S.Pd.I.',
  's.kom': 'S.Kom.',
  skom: 'S.Kom.',
  's.e': 'S.E.',
  se: 'S.E.',
  's.e.i': 'S.E.I.',
  sei: 'S.E.I.',
  's.h': 'S.H.',
  sh: 'S.H.',
  's.h.i': 'S.H.I.',
  shi: 'S.H.I.',
  's.ip': 'S.IP.',
  sip: 'S.IP.',
  's.ap': 'S.AP.',
  sap: 'S.AP.',
  's.si': 'S.Si.',
  ssi: 'S.Si.',
  's.t': 'S.T.',
  st: 'S.T.',
  's.ag': 'S.Ag.',
  sag: 'S.Ag.',
  's.pt': 'S.Pt.',
  's.pi': 'S.Pi.',
  's.hut': 'S.Hut.',
  's.p': 'S.P.',
  's.kep': 'S.Kep.',
  skep: 'S.Kep.',
  's.km': 'S.KM.',
  skm: 'S.KM.',
  's.farm': 'S.Farm.',
  's.gz': 'S.Gz.',
  's.psi': 'S.Psi.',
  's.i.kom': 'S.I.Kom.',
  's.tr.ip': 'S.Tr.IP.',
  's.tr.sos': 'S.Tr.Sos.',
  's.tr.keb': 'S.Tr.Keb.',
  's.tr.kep': 'S.Tr.Kep.',
  's.hum': 'S.Hum.',
  's.ak': 'S.Ak.',
  's.mn': 'S.Mn.',
  'm.si': 'M.Si.',
  msi: 'M.Si.',
  'm.pd': 'M.Pd.',
  mpd: 'M.Pd.',
  'm.pd.i': 'M.Pd.I.',
  mpdi: 'M.Pd.I.',
  'm.ap': 'M.AP.',
  map: 'M.AP.',
  'm.m': 'M.M.',
  mm: 'M.M.',
  'm.h': 'M.H.',
  mh: 'M.H.',
  'm.h.i': 'M.H.I.',
  mhi: 'M.H.I.',
  'm.eng': 'M.Eng.',
  'm.kes': 'M.Kes.',
  mkes: 'M.Kes.',
  'm.kom': 'M.Kom.',
  mkom: 'M.Kom.',
  'm.sc': 'M.Sc.',
  'm.ag': 'M.Ag.',
  'm.a': 'M.A.',
  'm.e': 'M.E.',
  'm.ak': 'M.Ak.',
  'm.t': 'M.T.',
  'm.kn': 'M.Kn.',
  'm.psi': 'M.Psi.',
  'm.k.m': 'M.K.M.',
  mkm: 'M.K.M.',
  'm.p.h': 'M.P.H.',
  mph: 'M.P.H.',
  'm.a.r.s': 'M.A.R.S.',
  mars: 'M.A.R.S.',
  'm.clin.pharm': 'M.Clin.Pharm.',
  'a.md': 'A.Md.',
  amd: 'A.Md.',
  'a.md.kep': 'A.Md.Kep.',
  'a.md.keb': 'A.Md.Keb.',
  'a.md.farm': 'A.Md.Farm.',
  'a.md.ak': 'A.Md.Ak.',
  'a.ma': 'A.Ma.',
  'a.ma.pd': 'A.Ma.Pd.',
  'ph.d': 'Ph.D.',
  phd: 'Ph.D.',
  'sp.a': 'Sp.A.',
  'sp.pd': 'Sp.PD.',
  'sp.og': 'Sp.OG.',
  'sp.b': 'Sp.B.',
  gr: 'Gr.',
};

/**
 * Merapikan penulisan Nama Lengkap & Gelar:
 * - Nama utama selalu Auto Capital Each Word.
 * - Gelar depan & gelar belakang dirapikan otomatis bila belum diformat
 *   (huruf kecil semua / huruf kapital semua secara keseluruhan), namun tetap
 *   fleksibel dan TIDAK menimpa penulisan gelar yang diedit manual oleh pengguna.
 */
export function formatNamaDanGelar(input: string): string {
  if (!input) return '';

  const cleaned = input
    .replace(/\s+/g, ' ')
    .replace(/\s*,\s*/g, ', ')
    .replace(/,+/g, ',')
    .replace(/\s+\./g, '.')
    .replace(/\.+/g, '.')
    .trim();

  if (!cleaned) return '';

  const hasComma = cleaned.includes(',');
  const hasAnyLowercase = /[a-z]/.test(cleaned);

  const segments = cleaned
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  if (segments.length === 0) return '';

  const firstTokens = segments[0].split(/\s+/);
  const autoDetectedBackTitles: string[] = [];

  // Hanya deteksi otomatis gelar belakang tanpa koma jika pengguna belum mengetik koma
  // dan token terakhir memang murni lowercase atau seluruh teks huruf kapital semua
  if (!hasComma) {
    while (firstTokens.length > 1) {
      const lastRaw = firstTokens[firstTokens.length - 1];
      const lastKey = lastRaw.replace(/\.+$/, '').toLowerCase();
      const isUnformattedBackTitle =
        lastRaw === lastRaw.toLowerCase() || !hasAnyLowercase;
      if (BACK_TITLES[lastKey] && isUnformattedBackTitle) {
        autoDetectedBackTitles.unshift(BACK_TITLES[lastKey]);
        firstTokens.pop();
      } else {
        break;
      }
    }
  }

  const formattedNameTokens = firstTokens.map((tok, index) => {
    const stripDot = tok.replace(/\.+$/, '');
    const lower = stripDot.toLowerCase();

    const isFrontTitleCandidate =
      lower === 'dr' || Boolean(FRONT_TITLES[lower]);

    if (isFrontTitleCandidate) {
      // Jika pengguna sudah mengedit gelar depan secara manual (ada campuran huruf besar/kecil di keseluruhan teks
      // dan token gelar depan bukan seluruhnya huruf kapital kecuali singkatan baku seperti KH), pertahankan editan pengguna
      const isAllLower = tok === tok.toLowerCase();
      const isWholeInputAllCaps = !hasAnyLowercase;

      if (lower === 'dr' && index === 0) {
        if (!isAllLower && !isWholeInputAllCaps) {
          return tok;
        }
        return tok === 'dr.' || tok === 'dr' ? 'dr.' : 'Dr.';
      }

      if (FRONT_TITLES[lower]) {
        if (!isAllLower && !isWholeInputAllCaps) {
          return tok;
        }
        return FRONT_TITLES[lower];
      }
    }

    if (/^[a-zA-Z]\.$/.test(tok)) {
      return tok.toUpperCase();
    }

    if (tok.includes('.') && !BACK_TITLES[lower]) {
      return tok
        .split('.')
        .filter(Boolean)
        .map((sub, subIdx) => {
          const subLower = sub.toLowerCase();
          if (subLower === 'dr' && index === 0 && subIdx === 0) {
            return sub === 'dr' ? 'dr.' : 'Dr.';
          }
          if (FRONT_TITLES[subLower]) return FRONT_TITLES[subLower];
          if (sub.length === 1) return `${sub.toUpperCase()}.`;
          return sub.charAt(0).toUpperCase() + sub.slice(1).toLowerCase();
        })
        .join(' ');
    }

    return (
      stripDot.charAt(0).toUpperCase() +
      stripDot.slice(1).toLowerCase() +
      (tok.endsWith('.') ? '.' : '')
    );
  });

  const manualBackSegments = segments.slice(1).map((seg) => {
    const segHasUpper = /[A-Z]/.test(seg);
    const segHasLower = /[a-z]/.test(seg);

    // Jika teks memiliki huruf kecil (artinya bukan raw all-caps dump) dan segmen gelar sudah punya huruf kapital,
    // pertahankan persis sesuai editan manual pengguna!
    if (hasAnyLowercase && segHasUpper) {
      return seg;
    }

    // Jika segmen gelar seluruhnya huruf kecil atau seluruh input adalah huruf kapital semua (misal impor CSV),
    // bantu rapikan gelar secara otomatis.
    if (!segHasUpper || (!hasAnyLowercase && !segHasLower)) {
      const words = seg.split(/\s+/).filter(Boolean);
      return words
        .map((w) => {
          const key = w.replace(/\.+$/, '').toLowerCase();
          if (BACK_TITLES[key]) return BACK_TITLES[key];
          if (w.includes('.')) {
            const parts = w.split('.').filter(Boolean);
            return (
              parts
                .map((p) =>
                  p.length === 1
                    ? p.toUpperCase()
                    : p.charAt(0).toUpperCase() + p.slice(1).toLowerCase()
                )
                .join('.') + '.'
            );
          }
          if (w === w.toUpperCase() && /[A-Z]/.test(w) && w.length <= 5) {
            return w;
          }
          return w.charAt(0).toUpperCase() + w.slice(1).toLowerCase();
        })
        .join(' ');
    }

    return seg;
  });

  const finalBackSegments = [...autoDetectedBackTitles, ...manualBackSegments].filter(Boolean);

  const mainName = formattedNameTokens.join(' ').replace(/\s+/g, ' ').trim();
  if (finalBackSegments.length === 0) return mainName;

  return `${mainName}, ${finalBackSegments.join(', ')}`;
}
