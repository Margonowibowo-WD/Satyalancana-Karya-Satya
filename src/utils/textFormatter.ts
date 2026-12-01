/**
 * Kamus singkatan baku yang tetap menggunakan huruf kapital seluruhnya (tidak Capital Each Word)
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
  'MTS',
  'MTSN',
  'MA',
  'MAN',
  'UPT',
  'UPTD',
  'RSUD',
  'RSU',
  'PKM',
  'BKD',
  'BKPSDM',
  'BPKAD',
  'BAPPEDA',
  'BPBD',
  'DPRD',
  'SETDA',
  'SETWAN',
  'OPD',
  'ASN',
  'PNS',
  'CPNS',
  'PPPK',
  'P3K',
  'SDM',
  'TU',
  'IT',
  'TIK',
  'KUA',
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
]);

const MIXED_CASE_WORDS: Record<string, string> = {
  mts: 'MTs',
  mtsn: 'MTsN',
};

/**
 * Membersihkan koma dan spasi berlebih serta menerapkan Capital Each Word
 * pada Jabatan dan Unit Kerja, sambil menjaga singkatan seperti TK, SD, SMP tetap kapital.
 */
export function formatJabatanAtauUnitKerja(input: string): string {
  if (!input) return '';

  // Hapus semua koma dan baris baru, ubah spasi berlebih menjadi satu spasi
  const cleaned = input.replace(/[,\r\n]+/g, ' ').replace(/\s+/g, ' ').trim();
  if (!cleaned) return '';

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
  's.pd': 'S.Pd.',
  spd: 'S.Pd.',
  's.kom': 'S.Kom.',
  skom: 'S.Kom.',
  's.e': 'S.E.',
  se: 'S.E.',
  's.h': 'S.H.',
  sh: 'S.H.',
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
  'm.ap': 'M.AP.',
  map: 'M.AP.',
  'm.m': 'M.M.',
  mm: 'M.M.',
  'm.h': 'M.H.',
  mh: 'M.H.',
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
 * Merapikan penulisan Nama Lengkap & Gelar (Capital Each Word,
 * tanda koma/titik rapi, serta pembakuan gelar depan dan gelar belakang).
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

  const segments = cleaned
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  if (segments.length === 0) return '';

  const firstTokens = segments[0].split(/\s+/);
  const autoDetectedBackTitles: string[] = [];

  while (firstTokens.length > 1) {
    const lastRaw = firstTokens[firstTokens.length - 1];
    const lastKey = lastRaw.replace(/\.+$/, '').toLowerCase();
    if (BACK_TITLES[lastKey]) {
      autoDetectedBackTitles.unshift(BACK_TITLES[lastKey]);
      firstTokens.pop();
    } else {
      break;
    }
  }

  const formattedNameTokens = firstTokens.map((tok, index) => {
    const stripDot = tok.replace(/\.+$/, '');
    const lower = stripDot.toLowerCase();

    if (lower === 'dr' && index === 0) {
      return tok === 'dr.' || tok === 'dr' ? 'dr.' : 'Dr.';
    }
    if (FRONT_TITLES[lower]) {
      return FRONT_TITLES[lower];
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

  const rawBackSegments = [...autoDetectedBackTitles, ...segments.slice(1)];
  const formattedBackSegments = rawBackSegments
    .map((seg) => {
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
          return w.charAt(0).toUpperCase() + w.slice(1).toLowerCase();
        })
        .join(' ');
    })
    .filter(Boolean);

  const mainName = formattedNameTokens.join(' ').replace(/\s+/g, ' ').trim();
  if (formattedBackSegments.length === 0) return mainName;

  return `${mainName}, ${formattedBackSegments.join(', ')}`;
}
