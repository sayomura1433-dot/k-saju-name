/* =========================================================================
   K-Name Engine — multilingual sound bridges + hanja/element matched
   Korean name recommendations.
   Accepts ANY human script. No Latin-only assumptions.
   ========================================================================= */

import { ELEMENTS, EL_NAME, EL_KO } from './saju.js';

/* ------------------------------------------------------------------
   1. Hangul romanization (Revised Romanization, generated)
   ------------------------------------------------------------------ */

const L_INIT = ['g', 'kk', 'n', 'd', 'tt', 'r', 'm', 'b', 'pp', 's', 'ss', '', 'j', 'jj', 'ch', 'k', 't', 'p', 'h'];
const V_MID = ['a', 'ae', 'ya', 'yae', 'eo', 'e', 'yeo', 'ye', 'o', 'wa', 'wae', 'oe', 'yo', 'u', 'wo', 'we', 'wi', 'yu', 'eu', 'ui', 'i'];
const T_FIN = ['', 'k', 'k', 'k', 'n', 'n', 'n', 't', 'l', 'k', 'm', 'l', 'l', 'l', 'p', 'l', 'm', 'p', 'p', 't', 't', 'ng', 't', 't', 'k', 't', 'p', 't'];

export function romanizeSyllable(ch) {
  const code = ch.codePointAt(0) - 0xac00;
  if (code < 0 || code > 11171) return '';
  const l = Math.floor(code / 588), v = Math.floor((code % 588) / 28), t = code % 28;
  return L_INIT[l] + V_MID[v] + T_FIN[t];
}

/** Extra English-friendly spellings people actually type. */
const ROM_ALIASES = {
  '서': ['seo', 'suh', 'suh', 'suh'], '연': ['yeon', 'yun', 'yon', 'youn'], '준': ['jun', 'joon', 'zhun'],
  '지': ['ji', 'gee', 'jee'], '우': ['woo', 'u', 'wo'], '유': ['yu', 'you', 'yoo'], '윤': ['yoon', 'yun', 'youn'],
  '현': ['hyun', 'hyeon'], '정': ['jung', 'jeong', 'jong'], '성': ['sung', 'seong'], '영': ['young', 'yeong'],
  '은': ['eun', 'un', 'eun'], '민': ['min', 'meen'], '수': ['soo', 'su', 'sue'], '진': ['jin', 'jean', 'gene'],
  '희': ['hee', 'hui', 'heui'], '혜': ['hye', 'hae'], '재': ['jae', 'je'], '태': ['tae', 'te'], '호': ['ho', 'hoh'],
  '하': ['ha', 'hah'], '나': ['na', 'nah'], '라': ['ra', 'la'], '루': ['lu', 'roo', 'lou'], '미': ['mi', 'mee'],
  '소': ['so', 'suh', 'saw'], '아': ['a', 'ah', 'aa'], '안': ['an', 'ahn', 'anne'], '온': ['on', 'ohn'],
  '시': ['si', 'shi', 'shee'], '도': ['do', 'doh'], '규': ['gyu', 'kyu'], '빈': ['bin', 'been'],
  '율': ['yul', 'yool'], '결': ['gyeol', 'kyul'], '람': ['ram', 'lam'], '완': ['wan'], '원': ['won', 'one'],
  '채': ['chae', 'che'], '보': ['bo', 'boh'], '슬': ['seul', 'sul'], '늘': ['neul'], '별': ['byeol', 'byul'],
  '솔': ['sol', 'soul'], '담': ['dam'], '겸': ['gyeom', 'kyum'], '후': ['hu', 'hoo'], '훈': ['hun', 'hoon']
};

export function romanVariants(syl) {
  const out = new Set();
  const base = romanizeSyllable(syl);
  if (base) out.add(base);
  (ROM_ALIASES[syl] || []).forEach(r => out.add(r));
  if (base.includes('eo')) out.add(base.replace(/eo/g, 'u'));
  if (base.includes('eu')) out.add(base.replace(/eu/g, 'u'));
  if (/^s/.test(base)) out.add('sh' + base.slice(1));
  return [...out].filter(Boolean);
}

/* ------------------------------------------------------------------
   2. Script detection + universal name analysis
   ------------------------------------------------------------------ */

const RE = {
  latin: /[A-Za-z\u00c0-\u024f\u1e00-\u1eff]/,
  kana: /[\u3040-\u30ff]/,
  hangul: /[\uac00-\ud7af]/,
  han: /[\u4e00-\u9fff]/,
  cyrillic: /[\u0400-\u04ff]/,
  greek: /[\u0370-\u03ff]/,
  arabic: /[\u0600-\u06ff\u0750-\u077f]/,
  thai: /[\u0e00-\u0e7f]/,
  devanagari: /[\u0900-\u097f]/,
  hebrew: /[\u0590-\u05ff]/
};

export function detectScript(str) {
  if (RE.kana.test(str)) return 'kana';
  if (RE.hangul.test(str)) return 'hangul';
  if (RE.cyrillic.test(str)) return 'cyrillic';
  if (RE.greek.test(str)) return 'greek';
  if (RE.arabic.test(str)) return 'arabic';
  if (RE.thai.test(str)) return 'thai';
  if (RE.devanagari.test(str)) return 'devanagari';
  if (RE.hebrew.test(str)) return 'hebrew';
  if (RE.han.test(str)) return 'han';
  if (RE.latin.test(str)) return 'latin';
  return 'other';
}

const stripDiacritics = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').normalize('NFC');

/* ---- Latin → Hangul syllable bridge ---- */
const LAT_SYL = [
  // 2-3 letter clusters first (longest match)
  ['sh', ['시', '슈', '셰']], ['ch', ['치', '체', '처']], ['th', ['트', '서', '테']], ['ph', ['피', '프']],
  ['wh', ['화', '위']], ['ck', ['크', '쿠']], ['ng', ['응', '앙']], ['oo', ['우', '유']], ['ee', ['이']],
  ['ea', ['이', '에']], ['ou', ['우', '오']], ['ai', ['아이', '에']], ['ay', ['에이', '예']],
  ['an', ['안', '앤']], ['en', ['엔', '은']], ['in', ['인']], ['on', ['온']], ['un', ['언', '운']],
  ['am', ['암']], ['em', ['엠', '임']], ['im', ['임', '임']], ['om', ['옴']], ['um', ['움']],
  ['el', ['엘', '엘']], ['al', ['알']], ['il', ['일']], ['ol', ['올']], ['ul', ['울']],
  ['ar', ['아르', '아']], ['er', ['어', '에르']], ['or', ['오르', '오']], ['ir', ['이르', '이']],
  ['ia', ['이아', '야']], ['io', ['이오', '요']], ['ua', ['우아', '와']], ['ie', ['이', '예']],
  ['a', ['아', '애']], ['e', ['에', '이']], ['i', ['이']], ['o', ['오', '어']], ['u', ['우', '유']],
  ['b', ['브', '비', '보']], ['c', ['크', '시', '카']], ['d', ['드', '다', '디']], ['f', ['프', '피']],
  ['g', ['그', '지', '가']], ['h', ['흐', '하', '히']], ['j', ['즈', '지', '자']], ['k', ['크', '카', '키']],
  ['l', ['르', '라', '리']], ['m', ['므', '마', '미']], ['n', ['느', '나', '니']], ['p', ['프', '파', '피']],
  ['q', ['크']], ['r', ['르', '라', '리']], ['s', ['스', '사', '시']], ['t', ['트', '타', '티']],
  ['v', ['브', '비']], ['w', ['우', '와']], ['x', ['크스', '시']], ['y', ['이', '유']], ['z', ['즈', '자']]
];

const LAT_INITIAL = {
  '': [11], b: [7], c: [15, 9], d: [3], f: [17], g: [0, 12], h: [18], j: [12, 18], k: [15], l: [5], m: [6],
  n: [2], p: [17], q: [15], r: [5], s: [9], t: [16], v: [7], w: [11], x: [15], y: [11], z: [12],
  sh: [9], ch: [14], th: [9, 16], ph: [17], wh: [18], cl: [15], kl: [15], bl: [7], gl: [0], tr: [16], dr: [3], br: [7], pr: [17], fl: [17], fr: [17], pl: [17], gr: [0], kr: [15], sp: [9], st: [9], sk: [9], sm: [9], sn: [9], sw: [9]
};
const LAT_VOWEL = {
  a: [0, 1], e: [5, 20], i: [20], o: [8, 4], u: [13, 18], y: [20],
  ee: [20], ea: [20, 5], oo: [13], ou: [8, 13], oa: [8], ai: [0, 1], ay: [0, 1], au: [0, 13],
  ie: [20, 5], ei: [5, 20], eu: [18, 13], ui: [18, 20], oe: [9, 5], ue: [13]
};
const compose = (ini, vow) => String.fromCharCode(0xac00 + ini * 588 + vow * 28);

/** Latin → Hangul syllable bridge, syllable by syllable (consonant + vowel). */
function latinToKoUnits(latin) {
  const s = latin.toLowerCase();
  const units = [];
  const re = /([^aeiouy]*)([aeiouy]+)/g;
  let m;
  while ((m = re.exec(s)) !== null) {
    const onset = m[1];
    const vowel = m[2];
    const inis = LAT_INITIAL[onset] || LAT_INITIAL[onset.slice(-2)] || LAT_INITIAL[onset.slice(-1)] || [11];
    const vows = LAT_VOWEL[vowel] || LAT_VOWEL[vowel[0]] || [0];
    const kos = [];
    inis.forEach(i => vows.forEach(v => kos.push(compose(i, v))));
    if (!kos.length) continue;
    units.push({ src: m[0], ko: kos.slice(0, 3) });
  }
  // coda-aware extras: "em", "an", "in" … still help for names like 은/안
  const extras = [];
  LAT_SYL.forEach(([pat, kos]) => {
    if (pat.length >= 2 && /^[aeiouy][a-z]$/.test(pat) && s.includes(pat)) extras.push({ src: pat, ko: kos });
  });
  if (extras.length) units.push(...extras);
  return units;
}

/* ---- Japanese kana → Hangul ---- */
const KANA = {
  'あ': '아', 'い': '이', 'う': '우', 'え': '에', 'お': '오',
  'か': '카', 'き': '키', 'く': '쿠', 'け': '케', 'こ': '코',
  'さ': '사', 'し': '시', 'す': '스', 'せ': '세', 'そ': '소',
  'た': '타', 'ち': '치', 'つ': '츠', 'て': '테', 'と': '토',
  'な': '나', 'に': '니', 'ぬ': '누', 'ね': '네', 'の': '노',
  'は': '하', 'ひ': '히', 'ふ': '후', 'へ': '헤', 'ほ': '호',
  'ま': '마', 'み': '미', 'む': '무', 'め': '메', 'も': '모',
  'や': '야', 'ゆ': '유', 'よ': '요', 'ら': '라', 'り': '리', 'る': '루', 'れ': '레', 'ろ': '로',
  'わ': '와', 'を': '오', 'ん': '은', 'が': '가', 'ぎ': '기', 'ぐ': '구', 'げ': '게', 'ご': '고',
  'ざ': '자', 'じ': '지', 'ず': '즈', 'ぜ': '제', 'ぞ': '조', 'だ': '다', 'ぢ': '지', 'づ': '즈', 'で': '데', 'ど': '도',
  'ば': '바', 'び': '비', 'ぶ': '부', 'べ': '베', 'ぼ': '보', 'ぱ': '파', 'ぴ': '피', 'ぷ': '푸', 'ぺ': '페', 'ぽ': '포',
  'ぁ': '아', 'ぃ': '이', 'ぅ': '우', 'ぇ': '에', 'ぉ': '오', 'ゃ': '야', 'ゅ': '유', 'ょ': '요', 'っ': '', 'ー': ''
};
const KANA_COMBOS = {
  'きゃ': '캬', 'きゅ': '큐', 'きょ': '쿄', 'しゃ': '샤', 'しゅ': '슈', 'しょ': '쇼',
  'ちゃ': '차', 'ちゅ': '추', 'ちょ': '초', 'にゃ': '냐', 'にゅ': '뉴', 'にょ': '뇨',
  'ひゃ': '햐', 'ひゅ': '휴', 'ひょ': '효', 'みゃ': '먀', 'みゅ': '뮤', 'みょ': '묘',
  'りゃ': '랴', 'りゅ': '류', 'りょ': '료', 'ぎゃ': '갸', 'ぎゅ': '규', 'ぎょ': '교',
  'じゃ': '자', 'じゅ': '주', 'じょ': '조', 'びゃ': '뱌', 'びゅ': '뷰', 'びょ': '뵤',
  'ぴゃ': '퍄', 'ぴゅ': '퓨', 'ぴょ': '표'
};

function kanaToKo(str) {
  const katakana = str.replace(/[\u30a1-\u30f6]/g, ch => String.fromCharCode(ch.charCodeAt(0) - 0x60));
  let out = '';
  for (let i = 0; i < katakana.length; i++) {
    const two = katakana.slice(i, i + 2);
    if (KANA_COMBOS[two]) { out += KANA_COMBOS[two]; i += 1; continue; }
    const ch = katakana[i];
    if (KANA[ch] !== undefined) out += KANA[ch];
  }
  return out;
}

/* ---- Cyrillic / Greek transliteration ---- */
const CYR = {
  'а': 'a', 'б': 'b', 'в': 'v', 'г': 'g', 'д': 'd', 'е': 'e', 'ё': 'yo', 'ж': 'zh', 'з': 'z', 'и': 'i',
  'й': 'i', 'к': 'k', 'л': 'l', 'м': 'm', 'н': 'n', 'о': 'o', 'п': 'p', 'р': 'r', 'с': 's', 'т': 't',
  'у': 'u', 'ф': 'f', 'х': 'h', 'ц': 'ts', 'ч': 'ch', 'ш': 'sh', 'щ': 'sh', 'ъ': '', 'ы': 'y', 'ь': '',
  'э': 'e', 'ю': 'yu', 'я': 'ya', 'і': 'i', 'ї': 'yi', 'є': 'ye', 'ґ': 'g'
};
const GRK = {
  'α': 'a', 'β': 'v', 'γ': 'g', 'δ': 'd', 'ε': 'e', 'ζ': 'z', 'η': 'i', 'θ': 'th', 'ι': 'i', 'κ': 'k',
  'λ': 'l', 'μ': 'm', 'ν': 'n', 'ξ': 'x', 'ο': 'o', 'π': 'p', 'ρ': 'r', 'σ': 's', 'ς': 's', 'τ': 't',
  'υ': 'y', 'φ': 'f', 'χ': 'h', 'ψ': 'ps', 'ω': 'o'
};

function transliterate(str) {
  let out = '';
  for (const ch of str.toLowerCase()) {
    if (CYR[ch] !== undefined) out += CYR[ch];
    else if (GRK[ch] !== undefined) out += GRK[ch];
    else out += ch;
  }
  return out;
}

/* ---- Deterministic fallback for any other script ---- */
function fnv1a(str) {
  let h = 0x811c9dc5;
  for (const ch of str) {
    h ^= ch.codePointAt(0);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h >>> 0;
}

const UNI_POOL = ['아', '하', '리', '마', '소', '유', '나', '은', '지', '안', '세', '미', '도', '라', '온', '시', '우', '연', '주', '별', '솔', '담', '윤', '혜', '재', '현'];

function hashUnits(str) {
  const h = fnv1a(str);
  const count = Math.min(4, Math.max(1, Math.ceil([...str.trim()].filter(c => !/\s|[.,'`\-]/.test(c)).length / 2)));
  const units = [];
  for (let i = 0; i < count; i++) {
    const idx = (h >>> (i * 5)) % UNI_POOL.length;
    const idx2 = (h >>> (i * 5 + 3)) % UNI_POOL.length;
    units.push({ src: [...str][i] || '', ko: [UNI_POOL[idx], UNI_POOL[idx2]] });
  }
  return units;
}

/**
 * Analyze a name in ANY script into Korean sound units.
 * @returns {{raw, display, script, latin, hintKo, units, note}}
 */
export function analyzeName(rawInput) {
  const raw = (rawInput || '').trim();
  if (!raw) return null;
  const script = detectScript(raw);
  const display = raw.replace(/\s+/g, ' ');
  let latin = '', hintKo = '', units = [], note = '';

  if (script === 'latin') {
    latin = stripDiacritics(raw).toLowerCase().replace(/[^a-z]/g, '');
    units = latinToKoUnits(latin);
    note = raw !== display ? `Matched on “${stripDiacritics(raw)}” (accents normalised).` : '';
  } else if (script === 'kana') {
    hintKo = kanaToKo(raw);
    units = [...hintKo].filter(c => /[\uac00-\ud7af]/.test(c)).map((c, i) => ({ src: [...raw][i] || '', ko: [c] }));
    note = `Read in Korean as “${hintKo}”.`;
  } else if (script === 'hangul') {
    hintKo = raw.replace(/[^가-힣]/g, '');
    units = [...hintKo].map(c => ({ src: c, ko: [c] }));
    note = 'Korean input — matched on the sound you already have.';
  } else if (script === 'han') {
    // Han characters: use the Korean reading where we know it, else deterministic rhythm
    hintKo = '';
    units = hashUnits(raw);
    note = 'Han characters matched by rhythm and shape balance.';
  } else if (script === 'cyrillic' || script === 'greek') {
    latin = transliterate(raw).replace(/[^a-z]/g, '');
    units = latinToKoUnits(latin);
    note = `Transliterated “${latin}” and matched on sound.`;
  } else {
    latin = transliterate(raw).replace(/[^a-z]/g, '');
    if (latin.length >= 2) {
      units = latinToKoUnits(latin);
      note = 'Transliterated and matched on sound.';
    } else {
      units = hashUnits(raw);
      note = 'Matched on rhythm and script signature.';
    }
  }
  return { raw, display, script, latin, hintKo, units, note };
}

/* ------------------------------------------------------------------
   3. Hanja glossary (gloss + element) used by the name database
   ------------------------------------------------------------------ */

export const HANJA = {
  '瑞': { g: 'auspicious jade omen', el: 'earth' }, '娟': { g: 'graceful, willowy beauty', el: 'wood' },
  '河': { g: 'river', el: 'water' }, '準': { g: 'standard, true measure', el: 'water' },
  '智': { g: 'wisdom', el: 'fire' }, '祐': { g: 'protected by heaven', el: 'earth' },
  '俊': { g: 'outstanding, gifted', el: 'wood' }, '道': { g: 'the way, a path', el: 'earth' },
  '潤': { g: 'to enrich, to moisten', el: 'water' }, '敏': { g: 'quick-witted', el: 'metal' },
  '時': { g: 'time, the right moment', el: 'fire' }, '周': { g: 'all around, complete', el: 'earth' },
  '元': { g: 'origin, first', el: 'wood' }, '侑': { g: 'to help, to encourage', el: 'earth' },
  '健': { g: 'strong and steady', el: 'wood' }, '賢': { g: 'wise and worthy', el: 'metal' },
  '宇': { g: 'the whole sky, a house', el: 'earth' }, '眞': { g: 'genuine, true', el: 'metal' },
  '善': { g: 'goodness', el: 'earth' }, '友': { g: 'friend', el: 'earth' },
  '延': { g: 'to extend, to continue', el: 'earth' }, '正': { g: 'upright, correct', el: 'metal' },
  '承': { g: 'to receive and carry on', el: 'water' }, '泰': { g: 'great peace', el: 'water' },
  '恩': { g: 'grace, kindness', el: 'earth' }, '浩': { g: 'vast water', el: 'water' },
  '律': { g: 'rhythm, law', el: 'metal' }, '始': { g: 'beginning', el: 'wood' },
  '溫': { g: 'warm', el: 'water' }, '路': { g: 'road', el: 'earth' },
  '雲': { g: 'cloud', el: 'water' }, '怡': { g: 'joyful, at ease', el: 'fire' },
  '安': { g: 'peace, safety', el: 'earth' }, '赫': { g: 'brilliant, glowing', el: 'fire' },
  '旿': { g: 'bright noon light', el: 'fire' }, '利': { g: 'sharp benefit', el: 'metal' },
  '韓': { g: 'Korea', el: 'earth' }, '潔': { g: 'clean, pure', el: 'water' },
  '圭': { g: 'jade tablet', el: 'earth' }, '彬': { g: 'graceful and cultivated', el: 'wood' },
  '建': { g: 'to build', el: 'earth' }, '才': { g: 'talent', el: 'wood' },
  '煦': { g: 'warm sunshine', el: 'fire' }, '勳': { g: 'merit, honour', el: 'fire' },
  '成': { g: 'to complete', el: 'earth' }, '東': { g: 'east, spring', el: 'wood' },
  '雅': { g: 'elegant, refined', el: 'wood' }, '柔': { g: 'soft, yielding', el: 'wood' },
  '媛': { g: 'beautiful woman', el: 'fire' }, '秀': { g: 'outstanding, sprouting', el: 'wood' },
  '多': { g: 'abundant', el: 'earth' }, '昭': { g: 'bright, clear', el: 'fire' },
  '詩': { g: 'poetry', el: 'wood' }, '娜': { g: 'graceful', el: 'wood' },
  '潾': { g: 'clear water light', el: 'water' }, '彩': { g: 'colour, radiance', el: 'fire' },
  '寶': { g: 'treasure', el: 'earth' }, '羅': { g: 'silk, to gather', el: 'wood' },
  '微': { g: 'subtle, small', el: 'earth' }, '笑': { g: 'laughter', el: 'wood' },
  '英': { g: 'blossom, hero', el: 'wood' }, '佳': { g: 'beautiful, fine', el: 'earth' },
  '嵐': { g: 'mountain mist', el: 'water' }, '民': { g: 'the people', el: 'earth' },
  '敘': { g: 'to tell, in order', el: 'metal' }, '旻': { g: 'autumn sky', el: 'fire' },
  '璘': { g: 'the lustre of jade', el: 'earth' }, '浩': { g: 'vast water', el: 'water' },
  '華': { g: 'splendour, flower', el: 'wood' }, '熙': { g: 'bright, prosperous', el: 'fire' },
  '澈': { g: 'clear through', el: 'water' }, '星': { g: 'star', el: 'fire' }
};

/* ------------------------------------------------------------------
   4. Surnames
   ------------------------------------------------------------------ */

export const SURNAMES = [
  { ko: '김', hz: '金', rom: 'Kim', el: 'metal', mean: 'gold', weight: 10 },
  { ko: '이', hz: '李', rom: 'Lee', el: 'wood', mean: 'plum tree', weight: 10 },
  { ko: '박', hz: '朴', rom: 'Park', el: 'earth', mean: 'simple, unworked wood', weight: 9 },
  { ko: '최', hz: '崔', rom: 'Choi', el: 'earth', mean: 'high, towering', weight: 6 },
  { ko: '정', hz: '鄭', rom: 'Jung', el: 'earth', mean: 'earnest', weight: 6 },
  { ko: '강', hz: '姜', rom: 'Kang', el: 'wood', mean: 'ginger, strong root', weight: 5 },
  { ko: '조', hz: '趙', rom: 'Cho', el: 'fire', mean: 'swift, far', weight: 5 },
  { ko: '윤', hz: '尹', rom: 'Yoon', el: 'water', mean: 'to govern with grace', weight: 5 },
  { ko: '장', hz: '張', rom: 'Jang', el: 'wood', mean: 'to unfurl', weight: 5 },
  { ko: '임', hz: '林', rom: 'Lim', el: 'wood', mean: 'forest', weight: 4 },
  { ko: '한', hz: '韓', rom: 'Han', el: 'earth', mean: 'Korea', weight: 4 },
  { ko: '오', hz: '吳', rom: 'Oh', el: 'water', mean: 'to call out', weight: 4 },
  { ko: '서', hz: '徐', rom: 'Seo', el: 'metal', mean: 'slow, unhurried', weight: 4 },
  { ko: '신', hz: '申', rom: 'Shin', el: 'metal', mean: 'to extend', weight: 4 },
  { ko: '권', hz: '權', rom: 'Kwon', el: 'wood', mean: 'authority, balance', weight: 3 },
  { ko: '황', hz: '黃', rom: 'Hwang', el: 'earth', mean: 'yellow, earth', weight: 3 },
  { ko: '안', hz: '安', rom: 'Ahn', el: 'earth', mean: 'peace', weight: 3 },
  { ko: '송', hz: '宋', rom: 'Song', el: 'wood', mean: 'pine, noble', weight: 3 },
  { ko: '류', hz: '柳', rom: 'Ryu', el: 'wood', mean: 'willow', weight: 3 },
  { ko: '홍', hz: '洪', rom: 'Hong', el: 'water', mean: 'great flood', weight: 3 },
  { ko: '전', hz: '全', rom: 'Jeon', el: 'metal', mean: 'whole, complete', weight: 3 },
  { ko: '고', hz: '高', rom: 'Ko', el: 'fire', mean: 'high', weight: 3 },
  { ko: '문', hz: '文', rom: 'Moon', el: 'water', mean: 'letters, pattern', weight: 3 },
  { ko: '손', hz: '孫', rom: 'Son', el: 'earth', mean: 'descendant', weight: 2 },
  { ko: '양', hz: '梁', rom: 'Yang', el: 'wood', mean: 'beam, bridge', weight: 2 },
  { ko: '배', hz: '裴', rom: 'Bae', el: 'earth', mean: 'long robe', weight: 2 },
  { ko: '백', hz: '白', rom: 'Baek', el: 'metal', mean: 'white, clear', weight: 2 },
  { ko: '허', hz: '許', rom: 'Heo', el: 'water', mean: 'to allow', weight: 2 },
  { ko: '유', hz: '兪', rom: 'Yoo', el: 'water', mean: 'to assent', weight: 2 },
  { ko: '남', hz: '南', rom: 'Nam', el: 'fire', mean: 'south', weight: 2 },
  { ko: '심', hz: '沈', rom: 'Shim', el: 'water', mean: 'deep', weight: 2 },
  { ko: '노', hz: '盧', rom: 'Noh', el: 'water', mean: 'black vessel', weight: 2 },
  { ko: '하', hz: '河', rom: 'Ha', el: 'water', mean: 'river', weight: 2 },
  { ko: '곽', hz: '郭', rom: 'Kwak', el: 'earth', mean: 'outer wall', weight: 1 },
  { ko: '성', hz: '成', rom: 'Sung', el: 'earth', mean: 'to complete', weight: 1 },
  { ko: '차', hz: '車', rom: 'Cha', el: 'fire', mean: 'chariot', weight: 1 },
  { ko: '주', hz: '朱', rom: 'Joo', el: 'fire', mean: 'vermilion', weight: 1 },
  { ko: '우', hz: '禹', rom: 'Woo', el: 'earth', mean: 'great one', weight: 1 },
  { ko: '구', hz: '具', rom: 'Koo', el: 'earth', mean: 'to prepare', weight: 1 },
  { ko: '민', hz: '閔', rom: 'Min', el: 'water', mean: 'to grieve, to care', weight: 1 },
  { ko: '진', hz: '陳', rom: 'Jin', el: 'earth', mean: 'to display', weight: 1 },
  { ko: '지', hz: '池', rom: 'Ji', el: 'water', mean: 'pond', weight: 1 },
  { ko: '엄', hz: '嚴', rom: 'Eom', el: 'earth', mean: 'strict', weight: 1 },
  { ko: '채', hz: '蔡', rom: 'Chae', el: 'wood', mean: 'wild grass', weight: 1 },
  { ko: '원', hz: '元', rom: 'Won', el: 'wood', mean: 'origin', weight: 1 },
  { ko: '천', hz: '千', rom: 'Cheon', el: 'fire', mean: 'thousand', weight: 1 },
  { ko: '방', hz: '方', rom: 'Bang', el: 'earth', mean: 'square, direction', weight: 1 },
  { ko: '공', hz: '孔', rom: 'Kong', el: 'water', mean: 'hole, opening', weight: 1 },
  { ko: '현', hz: '玄', rom: 'Hyun', el: 'water', mean: 'mysterious, dark', weight: 1 },
  { ko: '함', hz: '咸', rom: 'Ham', el: 'water', mean: 'all, together', weight: 1 },
  { ko: '변', hz: '卞', rom: 'Byun', el: 'water', mean: 'urgent, eager', weight: 1 },
  { ko: '염', hz: '廉', rom: 'Yeom', el: 'wood', mean: 'honest, frugal', weight: 1 },
  { ko: '여', hz: '呂', rom: 'Yeo', el: 'water', mean: 'spine, tone', weight: 1 },
  { ko: '추', hz: '秋', rom: 'Chu', el: 'metal', mean: 'autumn', weight: 1 },
  { ko: '도', hz: '都', rom: 'Do', el: 'earth', mean: 'capital city', weight: 1 },
  { ko: '소', hz: '蘇', rom: 'So', el: 'wood', mean: 'to revive', weight: 1 },
  { ko: '석', hz: '石', rom: 'Seok', el: 'earth', mean: 'stone', weight: 1 },
  { ko: '선', hz: '宣', rom: 'Sun', el: 'water', mean: 'to proclaim', weight: 1 },
  { ko: '설', hz: '薛', rom: 'Seol', el: 'wood', mean: 'mugwort', weight: 1 },
  { ko: '마', hz: '馬', rom: 'Ma', el: 'fire', mean: 'horse', weight: 1 },
  { ko: '길', hz: '吉', rom: 'Gil', el: 'earth', mean: 'auspicious', weight: 1 },
  { ko: '연', hz: '延', rom: 'Yeon', el: 'earth', mean: 'to extend', weight: 1 },
  { ko: '위', hz: '魏', rom: 'Wi', el: 'earth', mean: 'lofty tower', weight: 1 },
  { ko: '표', hz: '表', rom: 'Pyo', el: 'metal', mean: 'outer surface', weight: 1 },
  { ko: '명', hz: '明', rom: 'Myung', el: 'fire', mean: 'bright', weight: 1 },
  { ko: '기', hz: '奇', rom: 'Ki', el: 'wood', mean: 'unusual', weight: 1 },
  { ko: '반', hz: '潘', rom: 'Ban', el: 'water', mean: 'water in which rice is washed', weight: 1 },
  { ko: '왕', hz: '王', rom: 'Wang', el: 'earth', mean: 'king', weight: 1 },
  { ko: '금', hz: '琴', rom: 'Keum', el: 'metal', mean: 'zither', weight: 1 },
  { ko: '옥', hz: '玉', rom: 'Ok', el: 'earth', mean: 'jade', weight: 1 },
  { ko: '육', hz: '陸', rom: 'Yook', el: 'earth', mean: 'land', weight: 1 },
  { ko: '인', hz: '印', rom: 'In', el: 'earth', mean: 'seal', weight: 1 },
  { ko: '맹', hz: '孟', rom: 'Maeng', el: 'earth', mean: 'eldest', weight: 1 },
  { ko: '제', hz: '諸', rom: 'Je', el: 'water', mean: 'all', weight: 1 },
  { ko: '탁', hz: '卓', rom: 'Tak', el: 'fire', mean: 'outstanding', weight: 1 },
  { ko: '국', hz: '鞠', rom: 'Kook', el: 'wood', mean: 'to nurture', weight: 1 },
  { ko: '어', hz: '魚', rom: 'Eo', el: 'water', mean: 'fish', weight: 1 },
  { ko: '은', hz: '殷', rom: 'Eun', el: 'earth', mean: 'abundant, deep', weight: 1 }
];

/* ------------------------------------------------------------------
   5. Given names (2 syllables) — curated, modern, natural
   ------------------------------------------------------------------ */

const G = (ko, hz, gender, charm, note) => ({ ko, hz, gender, charm, note });

export const GIVEN_NAMES = [
  G('서연', '瑞娟', 'F', 10, 'The literary classic — soft, unhurried, quietly expensive.'),
  G('서아', '瑞雅', 'F', 9, 'Trendy without trying: auspicious + elegant.'),
  G('하윤', '河潤', 'F', 9, 'River-rich. Sounds like the title of a ballad.'),
  G('지유', '智柔', 'F', 9, 'Clever and soft at once — very modern Seoul.'),
  G('채원', '彩媛', 'F', 8, 'Radiance + beauty. A stage-name favourite.'),
  G('수아', '秀雅', 'F', 9, 'Refined, with a clean two-beat rhythm.'),
  G('지아', '智雅', 'F', 9, 'Short, bright, easy for anyone to say.'),
  G('예은', '睿恩', 'F', 8, 'Grace that comes with insight.'),
  G('다은', '多恩', 'F', 8, 'Lots of grace — generous and warm.'),
  G('하은', '河恩', 'F', 8, 'River of grace. Gentle, flowing sound.'),
  G('윤서', '潤瑞', 'F', 9, 'Grace first, auspiciousness second — a name that glows.'),
  G('소율', '昭律', 'F', 8, 'Clear light + rhythm. Slightly artsy.'),
  G('시은', '詩恩', 'F', 8, 'Poetry and grace — delicate on the tongue.'),
  G('유나', '柔娜', 'F', 8, 'Soft and swaying. Very singable.'),
  G('예린', '睿潾', 'F', 8, 'Wise, with water-light.'),
  G('수빈', '秀彬', 'F', 8, 'Polished and cultivated.'),
  G('하린', '河潾', 'F', 8, 'River light — shimmering, quiet.'),
  G('민서', '敏瑞', 'F', 9, 'Quick-minded and lucky-sounding.'),
  G('아린', '雅潾', 'F', 8, 'Elegant glimmer.'),
  G('나연', '娜娟', 'F', 8, 'Grace upon grace — a classic K-pop name shape.'),
  G('다인', '多仁', 'N', 8, 'Abundant kindness. Warm and unisex.'),
  G('연서', '娟瑞', 'F', 8, 'Willowy and auspicious.'),
  G('은서', '恩瑞', 'F', 9, 'Kindness + good fortune. A gentle favourite.'),
  G('채린', '彩潾', 'F', 8, 'Colour and water-light.'),
  G('보라', '寶羅', 'F', 7, 'Treasure gathered — also a pure-Korean colour, purple.'),
  G('미소', '微笑', 'F', 7, 'Literally "smile". Impossible to say angrily.'),
  G('소영', '昭英', 'F', 7, 'Bright blossom.'),
  G('지영', '智英', 'F', 7, 'Wise and blooming.'),
  G('하영', '河英', 'F', 7, 'River blossom.'),
  G('예나', '睿娜', 'F', 8, 'Wise and graceful.'),
  G('은채', '恩彩', 'F', 8, 'Graceful colour.'),
  G('가은', '佳恩', 'F', 8, 'Fine grace.'),
  G('서진', '瑞眞', 'N', 8, 'Auspicious truth — steady and bright.'),
  G('유진', '裕眞', 'N', 7, 'Abundant truth.'),
  G('수진', '秀眞', 'F', 7, 'Refined and genuine.'),
  G('예진', '睿眞', 'F', 8, 'Wise and true.'),
  G('서현', '瑞賢', 'N', 9, 'Auspicious wisdom.'),
  G('지안', '智安', 'N', 9, 'Wise peace — very current.'),
  G('하람', '河嵐', 'N', 7, 'River mist. Soft, unusual.'),
  G('다온', '', 'N', 7, 'Pure Korean: "all the good things have come".'),
  G('가온', '', 'N', 7, 'Pure Korean: "the centre of the world".'),
  G('라온', '', 'N', 7, 'Pure Korean: "joyful".'),
  G('아름', '', 'F', 7, 'Pure Korean: "beautiful".'),
  G('슬기', '', 'N', 6, 'Pure Korean: "wisdom".'),
  G('나래', '', 'F', 6, 'Pure Korean: "wing".'),
  G('한별', '', 'N', 6, 'Pure Korean: "one star".'),
  G('초롱', '', 'F', 6, 'Pure Korean: "lantern".'),
  G('보람', '', 'N', 6, 'Pure Korean: "worthwhile".'),
  G('하늘', '', 'N', 7, 'Pure Korean: "sky".'),

  G('서준', '瑞俊', 'M', 10, 'The modern leading-man name.'),
  G('하준', '河準', 'M', 9, 'River + standard: calm and exact.'),
  G('지우', '智祐', 'N', 9, 'Wisdom protected.'),
  G('도윤', '道潤', 'M', 10, 'The way, enriched. Top of the charts for years.'),
  G('민준', '敏俊', 'M', 9, 'Quick and gifted.'),
  G('예준', '睿俊', 'M', 9, 'Wise and outstanding.'),
  G('시우', '時祐', 'M', 8, 'Blessed timing.'),
  G('주원', '周元', 'M', 8, 'Complete and original.'),
  G('유준', '侑俊', 'M', 8, 'Encouraging and gifted.'),
  G('건우', '健祐', 'M', 8, 'Strong and protected.'),
  G('현우', '賢祐', 'M', 8, 'Wise and protected.'),
  G('우진', '宇眞', 'M', 8, 'The whole sky, truly.'),
  G('선우', '善友', 'M', 9, 'A good friend — gentle and steady.'),
  G('연우', '延祐', 'N', 9, 'Blessing extended.'),
  G('정우', '正祐', 'M', 8, 'Upright and protected.'),
  G('승우', '承祐', 'M', 8, 'Carrying the blessing forward.'),
  G('태윤', '泰潤', 'M', 8, 'Great peace, enriched.'),
  G('준서', '俊瑞', 'M', 9, 'Gifted and fortunate.'),
  G('서윤', '瑞潤', 'N', 9, 'Fortunate and generous.'),
  G('지호', '智浩', 'M', 8, 'Wise and vast.'),
  G('은우', '恩祐', 'M', 8, 'Grace and protection.'),
  G('하율', '河律', 'N', 8, 'River rhythm — musical and modern.'),
  G('시온', '始溫', 'N', 8, 'A warm beginning.'),
  G('로운', '路雲', 'M', 8, 'Road of clouds — dreamy, contemporary.'),
  G('이안', '怡安', 'N', 9, 'Joyful peace.'),
  G('도현', '道賢', 'M', 8, 'The wise path.'),
  G('준혁', '俊赫', 'M', 8, 'Brilliant and gifted.'),
  G('태오', '泰旿', 'M', 8, 'Great noon light.'),
  G('리안', '利安', 'N', 8, 'Sharp and peaceful.'),
  G('한결', '韓潔', 'N', 8, 'Pure as one — a favourite of the 1990s that came back.'),
  G('규민', '圭敏', 'M', 8, 'Jade tablet, quick mind.'),
  G('우빈', '宇彬', 'M', 8, 'Sky and grace.'),
  G('태건', '泰建', 'M', 7, 'Great peace, built.'),
  G('재윤', '才潤', 'M', 8, 'Talent, enriched.'),
  G('시후', '時煦', 'M', 8, 'Warm hour — soft and bright.'),
  G('지훈', '智勳', 'M', 8, 'Wise merit.'),
  G('성민', '成敏', 'M', 7, 'Completion and quickness.'),
  G('동현', '東賢', 'M', 7, 'Eastern wisdom.'),
  G('서우', '瑞祐', 'N', 9, 'Auspicious protection.'),
  G('하온', '河溫', 'N', 8, 'A warm river.'),
  G('유빈', '柔彬', 'N', 8, 'Soft and cultivated.'),
  G('다현', '多賢', 'N', 8, 'Much wisdom.'),
  G('시안', '詩安', 'N', 8, 'Poetic peace.'),
  G('민호', '敏浩', 'M', 7, 'Quick and vast.'),
  G('영호', '英浩', 'M', 6, 'Blossom and vastness — a warm uncle name in the best way.'),
  G('상우', '相祐', 'M', 6, 'Mutual blessing.'),
  G('지환', '智煥', 'M', 7, 'Wisdom shining.'),
  G('동욱', '東旭', 'M', 6, 'Eastern sunrise.'),
  G('재현', '才賢', 'M', 8, 'Talent and wisdom.'),
  G('민재', '敏才', 'M', 8, 'Quick and talented.'),
  G('태현', '泰賢', 'M', 8, 'Great and wise.')
];

/* ------------------------------------------------------------------
   6. Scoring
   ------------------------------------------------------------------ */

const elOf = (syl, hz) => {
  if (hz && HANJA[hz]) return HANJA[hz].el;
  // fallback: hunminjeongeum initial-consonant element
  const code = syl.codePointAt(0) - 0xac00;
  const initial = Math.floor(code / 588);
  const map = ['wood', 'wood', 'fire', 'fire', 'earth', 'earth', 'metal', 'metal', 'metal', 'metal', 'water', 'water', 'metal', 'metal', 'metal', 'wood', 'wood', 'earth', 'water'];
  return map[initial] || 'earth';
};

export function nameElements(name) {
  const syls = [...name.ko];
  const hzs = [...name.hz];
  return syls.map((s, i) => ({ syl: s, hz: hzs[i] || '', el: elOf(s, hzs[i] || ''), gloss: hzs[i] && HANJA[hzs[i]] ? HANJA[hzs[i]].g : 'pure Korean sound' }));
}

function matchStrength(koSyl, analysis) {
  let best = 0;
  const variants = romanVariants(koSyl);
  if (analysis.hintKo) {
    if (analysis.hintKo.includes(koSyl)) best = Math.max(best, 1);
    else {
      // same initial jamo
      const a = koSyl.codePointAt(0) - 0xac00;
      for (const c of analysis.hintKo) {
        const b = c.codePointAt(0) - 0xac00;
        if (a >= 0 && b >= 0 && Math.floor(a / 588) === Math.floor(b / 588)) best = Math.max(best, 0.45);
      }
    }
  }
  if (analysis.latin) {
    for (const v of variants) {
      if (!v) continue;
      if (v.length >= 2 && analysis.latin.includes(v)) best = Math.max(best, v.length >= 3 ? 1 : 0.85);
      else if (v.length >= 2 && analysis.latin.startsWith(v)) best = Math.max(best, 0.7);
    }
  }
  // unit-level match (works for any script, incl. hash fallback)
  for (const u of analysis.units || []) {
    if (u.ko.includes(koSyl)) best = Math.max(best, 0.72);
    else if (u.ko.some(k => k[0] === koSyl[0])) best = Math.max(best, 0.22);
  }
  return best;
}

function surnameFor(analysis, chart) {
  const first = (analysis.latin && analysis.latin[0]) ||
    (analysis.hintKo ? romanizeSyllable(analysis.hintKo[0])[0] : '') ||
    (analysis.units[0] && romanizeSyllable(analysis.units[0].ko[0])[0]) || '';
  const initialMap = {
    a: ['안', '이', '오', '엄'], b: ['박', '배', '백', '변'], c: ['최', '차', '채', '천'],
    d: ['도', '동', '단'], e: ['이', '은', '엄', '여'], f: [], g: ['강', '김', '고', '구', '권', '길'],
    h: ['하', '한', '허', '홍', '황', '함'], i: ['이', '임', '인'], j: ['정', '전', '조', '장', '주', '지', '진'],
    k: ['김', '강', '권', '고', '구', '기'], l: ['이', '임', '류', '나', '라'], m: ['문', '민', '명', '마', '맹'],
    n: ['남', '나', '노'], o: ['오', '옥', '어'], p: ['박', '배', '백', '표'], q: [], r: ['류', '라', '노'],
    s: ['서', '손', '송', '신', '심', '성', '석', '선', '설', '소'], t: ['도', '탁', '천'],
    u: ['우', '유', '윤', '은'], v: [], w: ['왕', '우', '원', '위', '윤'], x: [], y: ['유', '윤', '양', '여', '연', '엄'],
    z: ['장', '조', '정', '지']
  };
  let pool = (initialMap[first] || []).map(ko => SURNAMES.find(s => s.ko === ko)).filter(Boolean);
  if (!pool.length) pool = SURNAMES.filter(s => s.weight >= 4);
  // Prefer a surname whose element supports the balancing element or the day master
  const bal = chart ? chart.balancing : null;
  const dm = chart ? chart.dayElement : null;
  const scored = pool.map(s => {
    let sc = s.weight * 2;
    if (bal && s.el === bal) sc += 6;
    if (dm && s.el === dm) sc += 3;
    return { s, sc };
  }).sort((a, b) => b.sc - a.sc);
  return scored[0].s;
}

export function recommendNames({ chart, nameInput, gender = 'N', count = 3 }) {
  const analysis = analyzeName(nameInput) || analyzeName('Soul');
  const surname = surnameFor(analysis, chart);
  const targetEls = chart ? [chart.balancing, ...ELEMENTS.filter(e => (chart.elements[e] || 0) <= 1 && e !== chart.balancing)] : [];
  const strongest = chart ? chart.strongest : null;

  const scored = GIVEN_NAMES.map(n => {
    const els = nameElements(n);
    let elementPts = 0;
    els.forEach((e, i) => {
      const rank = targetEls.indexOf(e.el);
      if (rank === 0) elementPts += 12;
      else if (rank > 0) elementPts += 8 - rank * 2;
      if (strongest && e.el === strongest) elementPts -= 4;
    });
    elementPts = Math.max(-6, Math.min(20, elementPts));
    if (els.length && els[els.length - 1].el === targetEls[0]) elementPts += 2;

    const s1 = matchStrength(els[0].syl, analysis);
    const s2 = els[1] ? matchStrength(els[1].syl, analysis) : 0;
    const hi = Math.max(s1, s2), lo = Math.min(s1, s2);
    const phonetic = hi * 24 + lo * 5 + (hi >= 0.85 ? 6 : 0);

    let genderPts = 0;
    if (gender === 'N') genderPts = n.gender === 'N' ? 4 : 2;
    else if (n.gender === gender) genderPts = 6;
    else if (n.gender === 'N') genderPts = 2;
    else genderPts = -14;

    const charmPts = n.charm * 1.3;
    const total = elementPts + phonetic + genderPts + charmPts;
    return { name: n, els, score: total, elementPts, phonetic, genderPts, s1, s2 };
  }).sort((a, b) => b.score - a.score);

  // de-duplicate syllable overlap for a more useful top 3
  const picked = [];
  for (const cand of scored) {
    const ko = cand.name.ko;
    if (picked.some(p => p.name.ko === ko || p.name.ko[0] === ko[0])) continue;
    picked.push(cand);
    if (picked.length >= count) break;
  }

  return picked.map((cand, idx) => {
    const n = cand.name;
    const fullKo = surname.ko + n.ko;
    const romGiven = [...n.ko].map(romanizeSyllable).map(s => s.charAt(0).toUpperCase() + s.slice(1)).join('-');
    const hanja = n.hz ? surname.hz + n.hz : surname.hz + ' (한글)';
    const glosses = cand.els.map(e => `${e.hz || e.syl} (${romanizeSyllable(e.syl)}) — ${e.gloss}`);
    const meaning = n.note;
    const bridge = cand.els.map(e => {
      if (analysis.hintKo && analysis.hintKo.includes(e.syl)) return { syl: e.syl, hit: e.syl, kind: 'read' };
      const hit = romanVariants(e.syl).find(v => v.length >= 2 && analysis.latin && analysis.latin.includes(v));
      if (hit) return { syl: e.syl, hit, kind: 'sound' };
      if (analysis.units && analysis.units.some(u => u.ko.includes(e.syl))) return { syl: e.syl, hit: e.syl, kind: 'echo' };
      return { syl: e.syl, hit: null, kind: 'element' };
    });
    return {
      rank: idx + 1,
      surname, given: n,
      ko: fullKo,
      givenKo: n.ko,
      hanja,
      hanjaFull: surname.hz + (n.hz || ''),
      rom: `${surname.rom} ${romGiven}`,
      romNoSpace: surname.rom + romGiven.replace(/-/g, ''),
      elements: cand.els,
      elementSummary: [...new Set(cand.els.map(e => EL_NAME[e.el]))].join(' + '),
      satisfying: cand.elementPts >= 20,
      glosses,
      meaning,
      bridge,
      analysisNote: analysis.note,
      score: Math.round(cand.score)
    };
  });
}

export function elementLabel(el) { return `${EL_NAME[el]} ${EL_KO[el]}`; }
