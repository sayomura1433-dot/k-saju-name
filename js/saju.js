/* =========================================================================
   K-Saju Engine — Four Pillars (사주팔자), solar terms, elements, chemistry
   Pure client-side. No dependencies.
   ========================================================================= */

export const STEMS = [
  { hz: '甲', ko: '갑', rom: 'Gap',  el: 'wood',  yang: true,  en: 'Yang Wood' },
  { hz: '乙', ko: '을', rom: 'Eul',  el: 'wood',  yang: false, en: 'Yin Wood' },
  { hz: '丙', ko: '병', rom: 'Byeong', el: 'fire', yang: true,  en: 'Yang Fire' },
  { hz: '丁', ko: '정', rom: 'Jeong', el: 'fire', yang: false, en: 'Yin Fire' },
  { hz: '戊', ko: '무', rom: 'Mu',   el: 'earth', yang: true,  en: 'Yang Earth' },
  { hz: '己', ko: '기', rom: 'Gi',   el: 'earth', yang: false, en: 'Yin Earth' },
  { hz: '庚', ko: '경', rom: 'Gyeong', el: 'metal', yang: true,  en: 'Yang Metal' },
  { hz: '辛', ko: '신', rom: 'Sin',  el: 'metal', yang: false, en: 'Yin Metal' },
  { hz: '壬', ko: '임', rom: 'Im',   el: 'water', yang: true,  en: 'Yang Water' },
  { hz: '癸', ko: '계', rom: 'Gye',  el: 'water', yang: false, en: 'Yin Water' }
];

export const BRANCHES = [
  { hz: '子', ko: '자', rom: 'Ja',  el: 'water', animal: 'Rat',     hours: '23:00–00:59', en: 'Water' },
  { hz: '丑', ko: '축', rom: 'Chuk', el: 'earth', animal: 'Ox',     hours: '01:00–02:59', en: 'Earth' },
  { hz: '寅', ko: '인', rom: 'In',  el: 'wood',  animal: 'Tiger',   hours: '03:00–04:59', en: 'Wood' },
  { hz: '卯', ko: '묘', rom: 'Myo', el: 'wood',  animal: 'Rabbit',  hours: '05:00–06:59', en: 'Wood' },
  { hz: '辰', ko: '진', rom: 'Jin', el: 'earth', animal: 'Dragon',  hours: '07:00–08:59', en: 'Earth' },
  { hz: '巳', ko: '사', rom: 'Sa',  el: 'fire',  animal: 'Snake',   hours: '09:00–10:59', en: 'Fire' },
  { hz: '午', ko: '오', rom: 'O',   el: 'fire',  animal: 'Horse',   hours: '11:00–12:59', en: 'Fire' },
  { hz: '未', ko: '미', rom: 'Mi',  el: 'earth', animal: 'Sheep',   hours: '13:00–14:59', en: 'Earth' },
  { hz: '申', ko: '신', rom: 'Sin', el: 'metal', animal: 'Monkey',  hours: '15:00–16:59', en: 'Metal' },
  { hz: '酉', ko: '유', rom: 'Yu',  el: 'metal', animal: 'Rooster', hours: '17:00–18:59', en: 'Metal' },
  { hz: '戌', ko: '술', rom: 'Sul', el: 'earth', animal: 'Dog',     hours: '19:00–20:59', en: 'Earth' },
  { hz: '亥', ko: '해', rom: 'Hae', el: 'water', animal: 'Pig',     hours: '21:00–22:59', en: 'Water' }
];

export const ELEMENTS = ['wood', 'fire', 'earth', 'metal', 'water'];
export const EL_KO = { wood: '木', fire: '火', earth: '土', metal: '金', water: '水' };
export const EL_NAME = { wood: 'Wood', fire: 'Fire', earth: 'Earth', metal: 'Metal', water: 'Water' };
export const EL_KOR = { wood: '목', fire: '화', earth: '토', metal: '금', water: '수' };

const GENERATES = { wood: 'fire', fire: 'earth', earth: 'metal', metal: 'water', water: 'wood' };
const CONTROLS  = { wood: 'earth', earth: 'water', water: 'fire', fire: 'metal', metal: 'wood' };

export const HIDDEN_STEMS = [
  ['water'],                 // 子 壬
  ['earth', 'metal', 'water'],   // 丑 己辛癸
  ['wood', 'fire', 'earth'],     // 寅 甲丙戊
  ['wood'],                  // 卯 乙
  ['earth', 'wood', 'water'],    // 辰 戊乙癸
  ['fire', 'metal', 'earth'],    // 巳 丙庚戊
  ['fire', 'earth'],             // 午 丁己
  ['earth', 'fire', 'wood'],     // 未 己丁乙
  ['metal', 'water', 'earth'],   // 申 庚壬戊
  ['metal'],                 // 酉 辛
  ['earth', 'metal', 'fire'],    // 戌 戊辛丁
  ['water', 'wood']          // 亥 壬甲
];

/* ---------------- Julian day helpers ---------------- */

const DEG = Math.PI / 180;
const DAY_MS = 86400000;

export function julianFromMs(ms) { return ms / DAY_MS + 2440587.5; }
export function msFromJulian(jd) { return (jd - 2440587.5) * DAY_MS; }

export function julianDayNumber(y, m, d) {
  const a = Math.floor((14 - m) / 12);
  const yy = y + 4800 - a;
  const mm = m + 12 * a - 3;
  return d + Math.floor((153 * mm + 2) / 5) + 365 * yy + Math.floor(yy / 4)
    - Math.floor(yy / 100) + Math.floor(yy / 400) - 32045;
}

/* ---------------- Solar longitude (Meeus, ~0.002°) ---------------- */

function norm360(x) { return ((x % 360) + 360) % 360; }

export function sunLongitude(jd) {
  const T = (jd - 2451545.0) / 36525;
  const L0 = 280.46646 + 36000.76983 * T + 0.0003032 * T * T;
  const M = (357.52911 + 35999.05029 * T - 0.0001537 * T * T) * DEG;
  const C = (1.914602 - 0.004817 * T - 0.000014 * T * T) * Math.sin(M)
    + (0.019993 - 0.000101 * T) * Math.sin(2 * M)
    + 0.000289 * Math.sin(3 * M);
  const trueLong = L0 + C;
  const omega = (125.04 - 1934.136 * T) * DEG;
  let lambda = trueLong - 0.00569 - 0.00478 * Math.sin(omega);
  // Long-period planetary perturbations (Meeus 25.10)
  const A  = (153.23 + 22518.7541 * T) * DEG;
  const B  = (216.57 + 45037.5082 * T) * DEG;
  const Cc = (312.69 + 32964.3577 * T) * DEG;
  const D  = (350.74 + 445267.1142 * T - 0.00144 * T * T) * DEG;
  const E  = (231.19 + 20.20 * T) * DEG;
  lambda += 0.00134 * Math.cos(A) + 0.00154 * Math.cos(B)
    + 0.00200 * Math.cos(Cc) + 0.00179 * Math.sin(D) + 0.00178 * Math.sin(E);
  return norm360(lambda);
}

function signedDelta(lon, target) { return ((lon - target + 540) % 360) - 180; }

/** Instant (ms, UTC) when the Sun reaches `lon` degrees, searched near `guessMs`. */
export function solarTermInstant(lon, guessMs) {
  const guessJd = julianFromMs(guessMs);
  let prevJd = guessJd - 12;
  let prev = signedDelta(sunLongitude(prevJd), lon);
  let found = null;
  for (let i = 1; i <= 96; i++) {
    const jd = guessJd - 12 + i * 0.25;
    const cur = signedDelta(sunLongitude(jd), lon);
    if (prev < 0 && cur >= 0) { found = [prevJd, jd]; break; }
    prevJd = jd; prev = cur;
  }
  if (!found) {
    // wide fallback scan (±40 days) in case the guess is far off
    prevJd = guessJd - 40;
    prev = signedDelta(sunLongitude(prevJd), lon);
    for (let i = 1; i <= 320; i++) {
      const jd = guessJd - 40 + i * 0.25;
      const cur = signedDelta(sunLongitude(jd), lon);
      if (prev < 0 && cur >= 0) { found = [prevJd, jd]; break; }
      prevJd = jd; prev = cur;
    }
  }
  if (!found) return null;
  let lo = found[0], hi = found[1];
  for (let i = 0; i < 60; i++) {
    const mid = (lo + hi) / 2;
    if (signedDelta(sunLongitude(mid), lon) < 0) lo = mid; else hi = mid;
  }
  return msFromJulian((lo + hi) / 2);
}

/* ---------------- Birth moment ---------------- */

/**
 * @param {object} o {year, month, day, hour(0-23|null), minute, tzOffsetMinutes}
 * tzOffsetMinutes: minutes east of UTC (KST = 540)
 */
export function birthMoment({ year, month, day, hour = 12, minute = 0, tzOffsetMinutes = 540 }) {
  return Date.UTC(year, month - 1, day, hour, minute, 0) - tzOffsetMinutes * 60000;
}

/* ---------------- Four Pillars ---------------- */

const SOLAR_TERM_HZ = {
  315: '立春', 345: '驚蟄', 15: '淸明', 45: '立夏', 75: '芒種', 105: '小暑',
  135: '立秋', 165: '白露', 195: '寒露', 225: '立冬', 255: '大雪', 285: '小寒'
};
export const SOLAR_TERM_NAMES = SOLAR_TERM_HZ;
export const MONTH_BRANCH_NAMES = ['寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥', '子', '丑'];

export function ganzi(stemIdx, branchIdx) {
  const s = STEMS[((stemIdx % 10) + 10) % 10];
  const b = BRANCHES[((branchIdx % 12) + 12) % 12];
  return {
    stem: ((stemIdx % 10) + 10) % 10,
    branch: ((branchIdx % 12) + 12) % 12,
    hz: s.hz + b.hz,
    ko: s.ko + b.ko,
    rom: `${s.rom.charAt(0).toUpperCase() + s.rom.slice(1).toLowerCase()}-${b.rom.toLowerCase()}`,
    stemObj: s, branchObj: b
  };
}

export function monthPillar(yearStemIdx, monthIndex) { // monthIndex 0 = 寅月
  const stem = (yearStemIdx * 2 + 2 + monthIndex) % 10;
  return ganzi(stem, (2 + monthIndex) % 12);
}

export function hourPillar(dayStemIdx, hourBranch) {
  const stem = (dayStemIdx * 2 + hourBranch) % 10;
  return ganzi(stem, hourBranch);
}

export function hourBranchOf(hour) {
  return Math.floor(((hour + 1) % 24) / 2);
}

/**
 * Main entry. Returns the chart object.
 */
export function computeChart({ year, month, day, hour = null, minute = 0, tzOffsetMinutes = 540 }) {
  const hasHour = hour !== null && hour !== undefined;
  const hh = hasHour ? hour : 12;
  const birthMs = birthMoment({ year, month, day, hour: hh, minute, tzOffsetMinutes });

  // 立春 of the civil year — solar year boundary
  let refMs = Date.UTC(year, 1, 4, 0, 0, 0) - tzOffsetMinutes * 60000;
  let lichunMs = solarTermInstant(315, refMs);
  let sajuYear = year;
  if (birthMs < lichunMs) {
    sajuYear = year - 1;
    refMs = Date.UTC(year - 1, 1, 4, 0, 0, 0) - tzOffsetMinutes * 60000;
    lichunMs = solarTermInstant(315, refMs);
  }

  // month boundaries (12 節) from 立春 of the saju year
  const bounds = [{ lon: 315, ms: lichunMs, name: '立春' }];
  for (let k = 1; k <= 12; k++) {
    const lon = (315 + 30 * k) % 360;
    const guess = lichunMs + k * 30.436875 * DAY_MS;
    const ms = solarTermInstant(lon, guess);
    bounds.push({ lon, ms, name: SOLAR_TERM_HZ[lon] || (k === 12 ? '立春' : '') });
  }
  let monthIndex = 0;
  for (let k = 0; k < 12; k++) {
    if (birthMs >= bounds[k].ms && birthMs < bounds[k + 1].ms) { monthIndex = k; break; }
  }
  // birth before 立春 (January / early Feb) already shifted the year; if still not found, k=0
  const yearStem = ((sajuYear - 4) % 10 + 10) % 10;
  const yearBranch = ((sajuYear - 4) % 12 + 12) % 12;
  const yearP = ganzi(yearStem, yearBranch);
  const monthP = monthPillar(yearStem, monthIndex);

  const jdn = julianDayNumber(year, month, day);
  const dayIdx = ((jdn + 49) % 60 + 60) % 60;
  const dayP = ganzi(dayIdx % 10, dayIdx % 12);

  let hourP = null;
  if (hasHour) {
    const hb = hourBranchOf(hour);
    hourP = hourPillar(dayP.stem, hb);
  }

  const pillars = [
    { key: 'year', label: 'Year', ko: '년주', hangulName: '태어난 해', ...yearP, el: STEMS[yearP.stem].el },
    { key: 'month', label: 'Month', ko: '월주', hangulName: '태어난 달', ...monthP, el: STEMS[monthP.stem].el },
    { key: 'day', label: 'Day', ko: '일주', hangulName: '나 자신', stemObj: STEMS[dayP.stem], branchObj: BRANCHES[dayP.branch],
      stem: dayP.stem, branch: dayP.branch, hz: dayP.hz, ko: dayP.ko, rom: dayP.rom, el: STEMS[dayP.stem].el },
    ...(hourP ? [{ key: 'hour', label: 'Hour', ko: '시주', hangulName: '숨은 재능', stemObj: STEMS[hourP.stem], branchObj: BRANCHES[hourP.branch],
      stem: hourP.stem, branch: hourP.branch, hz: hourP.hz, ko: hourP.ko, rom: hourP.rom, el: STEMS[hourP.stem].el }] : [])
  ];

  const elements = elementDistribution(pillars);
  const weighted = weightedElements(pillars);
  const dayMaster = STEMS[dayP.stem];

  const chart = {
    date: { year, month, day },
    hour: hasHour ? { hour, minute } : null,
    tzOffsetMinutes,
    birthMs,
    sajuYear,
    monthIndex,
    monthBranchHz: MONTH_BRANCH_NAMES[monthIndex],
    solarTerm: bounds[monthIndex].name,
    nextTerm: { name: bounds[monthIndex + 1].name, ms: bounds[monthIndex + 1].ms },
    pillars,
    dayPillar: pillars[2],
    elements,
    weighted,
    dayMaster,
    dayElement: dayMaster.el,
    lacking: ELEMENTS.filter(e => elements[e] === 0),
    strongest: ELEMENTS.reduce((a, b) => (elements[b] > elements[a] ? b : a), 'wood'),
    weakest: ELEMENTS.reduce((a, b) => (elements[b] < elements[a] ? b : a), 'wood'),
    totalChars: hasHour ? 8 : 6
  };
  chart.balancing = balancingElement(chart);
  chart.character = dayMasterProfile(chart);
  return chart;
}

export function elementDistribution(pillars) {
  const counts = { wood: 0, fire: 0, earth: 0, metal: 0, water: 0 };
  pillars.forEach(p => {
    counts[STEMS[p.stem].el] += 1;
    counts[BRANCHES[p.branch].el] += 1;
  });
  return counts;
}

/** Hidden-stem weighted score (main qi 1.2, middle 0.9, residual 0.6). */
export function weightedElements(pillars) {
  const score = { wood: 0, fire: 0, earth: 0, metal: 0, water: 0 };
  const hid = ['male'];
  const weights = [1.2, 0.9, 0.6];
  pillars.forEach(p => {
    score[STEMS[p.stem].el] += 1.0;
    HIDDEN_STEMS[p.branch].forEach((el, i) => { score[el] += (weights[i] || 0.4) * 0.55; });
  });
  return score;
}

export function balancingElement(chart) {
  const c = chart.elements;
  // 1) element missing entirely (and that does not feed an already-overwhelming element)
  const missing = ELEMENTS.filter(e => c[e] === 0);
  if (missing.length) {
    return missing.sort((a, b) => c[GENERATES[a]] - c[GENERATES[b]])[0];
  }
  // 2) otherwise the weakest element
  return ELEMENTS.slice().sort((a, b) => c[a] - c[b])[0];
}

/* ---------------- Day master profiles ---------------- */

const DAY_MASTER_TEXT = {
  wood: {
    image: 'A tall tree breaking through stone',
    core: 'You grow. Quietly, stubbornly, upward — and people end up resting in your shade.',
    strength: 'Vision, patience, an instinct for what is still becoming.',
    shadow: 'You can dig your roots in so deep that you miss the door opening beside you.',
    love: 'You love like a season, not a spark — slow to begin, impossible to unroot.',
    stage: 'You hold the long arc. Your presence grows on people after the first minute.',
    need: 'Water to keep growing, and a little sunlight that is not yours to give.'
  },
  fire: {
    image: 'A hearth that lights the whole room',
    core: 'You warm. Instantly, visibly — and the room reorganises itself around your energy.',
    strength: 'Charisma, courage, the ability to make a moment feel like a beginning.',
    shadow: 'You burn bright and short, then wonder why everyone else needs a pause.',
    love: 'You love out loud. Everyone knows before the two of you do.',
    stage: 'You are the chorus. The part people hum on the walk home.',
    need: 'Wood to feed you, and water so the flame does not eat its own light.'
  },
  earth: {
    image: 'A mountain that everything else is built on',
    core: 'You hold. Steady, generous, quietly load-bearing — the reason things stand.',
    strength: 'Reliability, taste, an almost unfair patience.',
    shadow: 'You absorb other people\'s weight until the weight is the relationship.',
    love: 'You love by showing up. Every day. Without a speech.',
    stage: 'You are the floor of the song. Remove you and the whole thing floats.',
    need: 'Fire to warm you, wood to keep you from hardening into stone.'
  },
  metal: {
    image: 'A blade kept clean in a silk case',
    core: 'You refine. You cut away the unnecessary — in craft, in people, in yourself.',
    strength: 'Precision, standards, a taste that reads as authority.',
    shadow: 'You polish so hard that the soft parts look like flaws.',
    love: 'You love in gestures, not paragraphs. The gesture will be perfect.',
    stage: 'You are the detail that makes the whole stage look expensive.',
    need: 'Earth to form you, water to soften the edge you hide behind.'
  },
  water: {
    image: 'Deep water under a winter moon',
    core: 'You move. Around obstacles, under conversations, into rooms before you enter them.',
    strength: 'Empathy, intelligence, an unreadable calm that people keep leaning toward.',
    shadow: 'You flow so well you can end up somewhere you never chose.',
    love: 'You love like water: filling the shape of whoever you are with.',
    stage: 'You are the mood. Audiences feel you before they see you.',
    need: 'Metal to give you direction, earth to keep you from draining away.'
  }
};

export function dayMasterProfile(chart) {
  const base = DAY_MASTER_TEXT[chart.dayElement];
  const dm = chart.dayMaster;
  const yangYin = dm.yang ? 'Yang' : 'Yin';
  const yangYinLine = dm.yang
    ? 'Yang means it moves outward first — visible, warm, radically direct.'
    : 'Yin means it moves inward first — receptive, precise, quietly magnetic.';
  return {
    title: `${yangYin} ${EL_NAME[chart.dayElement]} (${dm.hz}, ${dm.ko})`,
    image: base.image, core: base.core, strength: base.strength, shadow: base.shadow,
    love: base.love, stage: base.stage, need: base.need, yangYinLine,
    seasonLine: seasonLine(chart)
  };
}

function seasonLine(chart) {
  const m = chart.monthIndex; // 0 寅 = spring
  const season = m <= 2 ? 'spring' : m <= 5 ? 'summer' : m <= 8 ? 'autumn' : 'winter';
  const el = chart.monthBranchHz;
  const sr = BRANCHES.find(b => b.hz === el);
  const strengthMap = {
    wood: { spring: 'at home — flourishing', summer: 'spent outward', autumn: 'being cut back', winter: 'gathering strength' },
    fire: { spring: 'catching', summer: 'at full noon', autumn: 'banked embers', winter: 'a candle in a window' },
    earth: { spring: 'thawing', summer: 'baked solid', autumn: 'harvest-ready', winter: 'frozen but fertile' },
    metal: { spring: 'still in the ore', summer: 'forged', autumn: 'honed', winter: 'cold and clear' },
    water: { spring: 'melting', summer: 'evaporating', autumn: 'deepening', winter: 'still and vast' }
  };
  return `Born in the ${sr ? sr.animal : ''} month (${season}), your ${EL_NAME[chart.dayElement]} energy is ${strengthMap[chart.dayElement][season]}.`;
}

/* ---------------- Branch / stem relationships ---------------- */

const YUKHAP = [[0, 1], [2, 11], [3, 10], [4, 9], [5, 8], [6, 7]]; // 子丑 寅亥 卯戌 辰酉 巳申 午未
const SAMHAP = [
  { branches: [8, 0, 4], el: 'water' },
  { branches: [11, 3, 7], el: 'wood' },
  { branches: [2, 6, 10], el: 'fire' },
  { branches: [5, 9, 1], el: 'metal' }
];
const CHUNG = [[0, 6], [1, 7], [2, 8], [3, 9], [4, 10], [5, 11]];
const HYEONG = [[2, 8], [8, 5], [5, 2], [1, 10], [10, 7], [7, 1], [0, 3], [3, 0],
  [4, 4], [6, 6], [9, 9], [11, 11]];
const WONJIN = [[0, 7], [1, 6], [2, 9], [3, 8], [4, 11], [5, 10]];
const STEM_HAP = [[0, 5], [1, 6], [2, 7], [3, 8], [4, 9]];

const hasPair = (list, a, b) => list.some(([x, y]) => (x === a && y === b) || (x === b && y === a));
const inSamhap = (a, b) => SAMHAP.some(g => g.branches.includes(a) && g.branches.includes(b));

/* ---------------- Chemistry between two charts ---------------- */

const REL_LABEL = {
  same: 'same element',
  feed: 'you feed them',
  fed: 'they feed you',
  control: 'you steady them',
  controlled: 'they steady you',
  clash: 'a natural friction'
};

export function elementRelation(a, b) {
  if (a === b) return 'same';
  if (GENERATES[a] === b) return 'feed';
  if (GENERATES[b] === a) return 'fed';
  if (CONTROLS[a] === b) return 'control';
  if (CONTROLS[b] === a) return 'controlled';
  return 'clash';
}

export function compatibility(chartA, chartB) {
  const notes = [];
  let score = 54;

  const dmA = chartA.dayElement, dmB = chartB.dayElement;
  const rel = elementRelation(dmA, dmB);
  const relPoints = { same: 14, feed: 20, fed: 18, control: 10, controlled: 8, clash: -8 };
  score += relPoints[rel] || 0;
  const relText = {
    same: `Your day masters share ${EL_NAME[dmA]} — you recognise each other instantly, for better and for worse.`,
    feed: `Your ${EL_NAME[dmA]} feeds their ${EL_NAME[dmB]} — being around you visibly lifts them.`,
    fed: `Their ${EL_NAME[dmB]} feeds your ${EL_NAME[dmA]} — they recharge something you cannot recharge alone.`,
    control: `Your ${EL_NAME[dmA]} channels their ${EL_NAME[dmB]} — you give their energy a shape it was missing.`,
    controlled: `Their ${EL_NAME[dmB]} channels your ${EL_NAME[dmA]} — they calm the part of you that never sits still.`,
    clash: `Your ${EL_NAME[dmA]} and their ${EL_NAME[dmB]} rub against each other — attraction with a static charge.`
  };
  notes.push({ label: 'Day Master', value: relPoints[rel], text: relText[rel] });

  // day branches
  const bA = chartA.dayPillar.branch, bB = chartB.dayPillar.branch;
  let branchPts = 0, branchText = '';
  if (hasPair(YUKHAP, bA, bB)) { branchPts = 14; branchText = `Your day branches ${BRANCHES[bA].hz}${BRANCHES[bB].hz} form a 六合 bond — the classic "we just fit" pairing.`; }
  else if (inSamhap(bA, bB)) { branchPts = 10; branchText = `Your day branches sit in the same 三合 current — shared instincts, shared timing.`; }
  else if (hasPair(CHUNG, bA, bB)) { branchPts = -12; branchText = `Your day branches ${BRANCHES[bA].hz}${BRANCHES[bB].hz} clash (沖) — magnetic, then exhausting if nobody names it.`; }
  else if (hasPair(WONJIN, bA, bB)) { branchPts = -6; branchText = `A 怨嗔 edge between your day branches — old-feeling sensitivity that needs patience.`; }
  else if (hasPair(HYEONG, bA, bB)) { branchPts = -4; branchText = `A light 刑 between your day branches — a habit that irritates in close quarters.`; }
  else { branchPts = 4; branchText = `Neutral day branches — the bond is built, not fated.`; }
  score += branchPts;
  notes.push({ label: 'Day Branch', value: branchPts, text: branchText });

  // element complement
  let compPts = 0;
  const comps = [];
  ELEMENTS.forEach(el => {
    if (chartA.elements[el] === 0 && chartB.elements[el] >= 2) { compPts += 6; comps.push(`${EL_NAME[el]} — they carry what you lack`); }
    if (chartB.elements[el] === 0 && chartA.elements[el] >= 2) { compPts += 6; comps.push(`${EL_NAME[el]} — you carry what they lack`); }
  });
  compPts = Math.min(compPts, 16);
  score += compPts;
  notes.push({
    label: 'Element Fill', value: compPts,
    text: comps.length ? comps.join(' · ') : 'Your element mix is similar — you meet as equals, with the same blind spots.'
  });

  // extra branch bonds across all four pillars
  let bondPts = 0, bonds = 0;
  chartA.pillars.forEach(pa => chartB.pillars.forEach(pb => {
    if (pa.key === 'day' || pb.key === 'day') return;
    if (hasPair(YUKHAP, pa.branch, pb.branch)) bonds += 1;
    else if (inSamhap(pa.branch, pb.branch)) bonds += 0.5;
  }));
  bondPts = Math.min(8, Math.round(bonds * 2));
  score += bondPts;
  if (bondPts) notes.push({ label: 'Chart Bonds', value: bondPts, text: `${bonds} more harmonic branch link(s) across your charts — the friendship underneath the attraction.` });

  // stem harmony between year/day stems
  if (hasPair(STEM_HAP, chartA.dayPillar.stem, chartB.dayPillar.stem)) {
    score += 8;
    notes.push({ label: 'Stem Harmony', value: 8, text: 'Your day stems form a 天干合 — a rare, almost scripted pull.' });
  }

  score = Math.max(38, Math.min(99, Math.round(score)));
  const type = chemistryType(score);
  return { score, type, notes, relation: REL_LABEL[rel], dayElements: [dmA, dmB] };
}

export function chemistryType(score) {
  if (score >= 92) return { name: 'Soulmate Harmony', ko: '천생연분', tag: 'Once-in-a-chart', blurb: 'The kind of match a fortune teller keeps the shop open late for.' };
  if (score >= 84) return { name: 'Electric Stage Duo', ko: '무대 케미', tag: 'High voltage', blurb: 'You two make a room louder and better at the same time.' };
  if (score >= 76) return { name: 'Slow Burn Bloom', ko: '느린 개화', tag: 'Grows on you', blurb: 'Nothing dramatic — just a steadily improving story.' };
  if (score >= 68) return { name: 'Magnetic Contrast', ko: '자석의 극', tag: 'Opposites, honestly', blurb: 'Different rhythms, undeniable pull. Chemistry is not the same as comfort.' };
  return { name: 'Fated Lesson', ko: '인연의 숙제', tag: 'Teacher energy', blurb: 'You will learn something here. Whether you enjoy the lesson is separate.' };
}
