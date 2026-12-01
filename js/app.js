/* =========================================================================
   SajuName Studio — app shell, rendering, interactions
   ========================================================================= */

import { computeChart, compatibility, chemistryType, EL_NAME, EL_KO, ELEMENTS, BRANCHES, STEMS, elementDistribution } from './saju.js';
import { recommendNames, analyzeName, nameElements } from './names.js';
import { PERSONAS, personaById } from './personas.js';
import { TAROT, QUESTIONS, drawCards, readingOf } from './tarot.js';
import { renderDestinyCard } from './card.js';
import { PRO_URL } from './config.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const store = {
  get(k, d) { try { const v = localStorage.getItem('ksaju.' + k); return v ? JSON.parse(v) : d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem('ksaju.' + k, JSON.stringify(v)); } catch { /* private mode */ } }
};

const state = {
  mode: 'saju',
  reader: store.get('reader', 'seorin'),
  gender: 'F',
  chart: null,
  recs: null,
  nameRaw: '',
  me: store.get('me', null),
  bias: store.get('bias', null),
  tarot: { question: 'love', spread: [], free: '' },
  dice: null
};

const personaCharts = {};
PERSONAS.forEach(p => {
  personaCharts[p.id] = computeChart({ year: +p.birthday.slice(0, 4), month: +p.birthday.slice(5, 7), day: +p.birthday.slice(8, 10), hour: p.birthTime, tzOffsetMinutes: 540 });
});

const persona = () => personaById(state.reader);

/* ---------------- toast ---------------- */
let toastTimer;
function toast(msg) {
  let t = $('#toast');
  if (!t) { t = document.createElement('div'); t.id = 'toast'; t.className = 'toast'; document.body.appendChild(t); }
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 2600);
}

/* ---------------- reader grid ---------------- */
function renderReaders() {
  $('#readerGrid').innerHTML = PERSONAS.map(p => `
    <button class="reader-card ${p.id === state.reader ? 'is-active' : ''}" data-reader="${p.id}" aria-pressed="${p.id === state.reader}">
      <div class="rc-art"><img src="${p.avatar}" alt="${p.name}, ${p.role} — fictional idol character" loading="lazy"></div>
      <div class="rc-body">
        <div class="rc-name">${p.name}<span>${p.ko}</span></div>
        <div class="rc-role">${p.role} · ${EL_NAME[p.element]}</div>
        <div class="rc-tags">${p.tags.map(t => `<i>${t}</i>`).join('')}</div>
        <p class="rc-line">${p.oneLiner}</p>
      </div>
      <span class="rc-el el-${p.element}">${EL_KO[p.element]}</span>
    </button>`).join('');
  $$('#readerGrid .reader-card').forEach(btn => btn.addEventListener('click', () => selectReader(btn.dataset.reader)));
}

function selectReader(id) {
  state.reader = id;
  store.set('reader', id);
  const p = persona();
  $$('#readerGrid .reader-card').forEach(b => {
    const on = b.dataset.reader === id;
    b.classList.toggle('is-active', on);
    b.setAttribute('aria-pressed', on);
  });
  $('#chipAvatar').src = p.avatar;
  $('#chipName').textContent = p.name;
  updateVoiceBubbles();
  if (state.chart && state.recs) renderSajuResult();
  if (state.me) renderMemberScores();
  if (state.bias && state.me) renderBiasChemistry();
  if (state.tarot.spread.length) renderSpread();
  if (state.dice) renderDiceResult();
}

function updateVoiceBubbles() {
  const p = persona();
  $$('.reader-bubble').forEach(b => {
    const img = b.querySelector('img');
    if (img && !b.closest('#sajuResult')) img.src = p.avatar;
  });
  const sv = $('#sajuVoice');
  if (sv) { sv.querySelector('img').src = p.avatar; sv.querySelector('p').textContent = p.voice.hello(''); }
  const di = $('#diceIdle');
  if (di) { di.querySelector('img').src = p.avatar; di.querySelector('p').textContent = p.voice.diceAsk(); }
}

/* ---------------- mode navigation ---------------- */
function setMode(mode, scroll = true) {
  state.mode = mode;
  $$('.tab').forEach(t => t.classList.toggle('is-active', t.dataset.mode === mode));
  $$('.panel').forEach(p => p.classList.toggle('is-active', p.dataset.panel === mode));
  if (scroll) {
    const target = $(`#panel-${mode}`);
    const y = target.getBoundingClientRect().top + window.scrollY - 70;
    window.scrollTo({ top: y, behavior: 'smooth' });
  }
}

/* ---------------- initial form ---------------- */
function initForm() {
  const dateEl = $('#birthDate');
  dateEl.max = new Date().toISOString().slice(0, 10);
  $$('#genderSeg button').forEach(b => b.addEventListener('click', () => {
    state.gender = b.dataset.gender;
    $$('#genderSeg button').forEach(x => x.classList.toggle('is-active', x === b));
  }));

  $('#nameInput').addEventListener('input', e => {
    const v = e.target.value.trim();
    const a = v ? analyzeName(v) : null;
    const echo = $('#nameEcho');
    if (!a) { echo.textContent = ''; return; }
    const hint = a.hintKo ? `Korean reading: ${a.hintKo}` : a.latin ? `Matched on: ${a.latin}` : '';
    const script = { latin: 'Latin script', kana: 'Japanese kana', hangul: 'Hangul', han: 'Han characters', cyrillic: 'Cyrillic', greek: 'Greek', arabic: 'Arabic', thai: 'Thai', devanagari: 'Devanagari', hebrew: 'Hebrew', other: 'custom script' }[a.script] || 'custom script';
    echo.textContent = `${script} · ${hint}`;
  });

  $('#sajuForm').addEventListener('submit', e => {
    e.preventDefault();
    runSaju();
  });
}

function birthFromInputs(dateStr, timeStr) {
  if (!dateStr) return null;
  const [y, m, d] = dateStr.split('-').map(Number);
  const hour = timeStr === '' ? null : Number(timeStr);
  return { year: y, month: m, day: d, hour, tzOffsetMinutes: Number($('#tzSelect')?.value || 540) };
}

function runSaju() {
  const raw = $('#nameInput').value.trim();
  if (!raw) { toast('Add a name first — any language works.'); $('#nameInput').focus(); return; }
  const b = birthFromInputs($('#birthDate').value, $('#birthTime').value);
  if (!b) { toast('Add a birth date.'); $('#birthDate').focus(); return; }

  const chart = computeChart({ ...b, minute: 30 });
  const recs = recommendNames({ chart, nameInput: raw, gender: state.gender, count: 3 });
  state.chart = chart;
  state.recs = recs;
  state.nameRaw = raw;
  store.set('last', { raw, date: $('#birthDate').value, time: $('#birthTime').value, gender: state.gender });
  renderSajuResult();
  const el = $('#sajuResult');
  el.hidden = false;
  setTimeout(() => el.scrollIntoView({ behavior: 'smooth', block: 'start' }), 80);
}

/* ---------------- renderers ---------------- */
function scoreRing(score, size = 108) {
  const r = 40, c = 2 * Math.PI * r;
  return `<div class="score-ring" style="width:${size}px;height:${size}px">
    <svg width="${size}" height="${size}" viewBox="0 0 92 92">
      <circle cx="46" cy="46" r="${r}" fill="none" stroke="rgba(244,238,223,.16)" stroke-width="4"/>
      <circle cx="46" cy="46" r="${r}" fill="none" stroke="#D3B36B" stroke-width="4" stroke-linecap="round"
        stroke-dasharray="${c}" stroke-dashoffset="${c - (c * score) / 100}"/>
    </svg>
    <div class="val">${score}<small>CHEMISTRY</small></div>
  </div>`;
}

function chemHero(chart, chem, p, opts = {}) {
  const type = chemistryType(chem.score);
  const dm = chart.dayMaster;
  return `
  <div class="chem-hero">
    <div class="ch-portrait">
      <img src="${p.avatar}" alt="${p.name}">
      <span class="ch-el">${EL_KO[p.element]}</span>
    </div>
    <div class="ch-body">
      <div class="ch-kicker">${opts.kicker || `Idol chemistry · ${p.name} · ${p.role}`}</div>
      <div class="ch-type">${opts.title || type.name}<small>${opts.sub || type.ko + ' · ' + type.tag}</small></div>
      <p class="ch-line">${p.voice.chemistry(chem.score, type.name)}</p>
      <div class="ch-score-wrap">
        ${scoreRing(chem.score)}
        <div class="ch-vs">
          YOUR DAY MASTER<br><b>${dm.hz} ${dm.ko} · ${EL_NAME[dm.el]}</b><br>
          ${p.name}'S DAY MASTER<br><b>${personaCharts[p.id].dayMaster.hz} ${personaCharts[p.id].dayMaster.ko} · ${EL_NAME[personaCharts[p.id].dayElement]}</b>
        </div>
      </div>
    </div>
  </div>`;
}

function renderSajuResult() {
  const chart = state.chart, recs = state.recs, p = persona();
  const chem = compatibility(chart, personaCharts[p.id]);
  const type = chemistryType(chem.score);
  const best = recs[0];

  const pillarsHtml = chart.pillars.map(pl => {
    const rel = {
      year: 'Foundations · ancestry',
      month: 'Career · the world',
      day: 'You · your partner',
      hour: 'Hidden talent · dreams'
    }[pl.key];
    return `<div class="pillar">
      <span class="p-label">${pl.label} · ${pl.ko}</span>
      <div class="p-hz">${pl.hz}</div>
      <div class="p-ko">${pl.ko}</div>
      <div class="p-rom">${pl.rom}</div>
      <div class="p-bar"><i class="bg-${pl.el}"></i></div>
      <div class="p-el el-${pl.el}">${EL_NAME[pl.el]} ${EL_KO[pl.el]} · ${pl.stemObj.animal || ''}${pl.branchObj.animal}</div>
      <div class="p-rel">${rel}</div>
    </div>`;
  }).join('');

  const unknownHour = chart.pillars.length === 3 ? `<div class="pillar" style="opacity:.55">
      <span class="p-label">Hour · 시주</span>
      <div class="p-hz">—</div>
      <div class="p-ko">모름</div>
      <div class="p-rom">unknown</div>
      <div class="p-bar"><i style="background:rgba(26,23,18,.15)"></i></div>
      <div class="p-el">add a birth time</div>
      <div class="p-rel">The part nobody sees</div>
    </div>` : '';

  const dm = chart.character;
  const elRows = ELEMENTS.map(el => {
    const max = Math.max(4, ...ELEMENTS.map(e => chart.elements[e]));
    return `<div class="bar">
      <span class="b-name el-${el}">${EL_NAME[el]} ${EL_KO[el]}</span>
      <span class="b-track"><i class="bg-${el}" style="width:${(chart.elements[el] / max) * 100}%"></i></span>
      <span class="b-val">${chart.elements[el]}</span>
    </div>`;
  }).join('');

  $('#sajuResult').innerHTML = `
    ${chemHero(chart, chem, p, { kicker: `Idol chemistry · ${p.name} · ${p.role}`, title: type.name, sub: `${type.ko} · ${type.tag}` })}

    <div class="block">
      <div class="block-head"><span class="num">01</span><h2>Your four pillars</h2>
        <span class="sub">${chart.date.year}-${String(chart.date.month).padStart(2, '0')}-${String(chart.date.day).padStart(2, '0')} · ${chart.solarTerm} month</span></div>
      <div class="pillars">${pillarsHtml}${unknownHour}</div>
      <div class="chart-meta">
        <span>Solar year <b>${chart.sajuYear}</b> (${chart.pillars[0].hz})</span>
        <span>Month pillar <b>${chart.pillars[1].hz}</b> since ${chart.solarTerm}</span>
        <span>Day pillar <b>${chart.dayPillar.hz}</b></span>
        <span>${chart.pillars.length === 4 ? 'Hour pillar <b>' + chart.pillars[3].hz + '</b>' : 'Hour pillar <b>unknown</b> — six characters read'}</span>
      </div>
    </div>

    <div class="block">
      <div class="block-head"><span class="num">02</span><h2>Day master</h2><span class="sub">일간 · the core of you</span></div>
      <div class="split">
        <div class="dm-card">
          <div class="dm-hz">${chart.dayMaster.hz}</div>
          <div class="dm-title">${dm.title}</div>
          <div class="dm-image">${dm.image}</div>
          <div class="dm-rows">
            <div class="dm-row"><b>Core</b><span>${dm.core}</span></div>
            <div class="dm-row"><b>Strength</b><span>${dm.strength}</span></div>
            <div class="dm-row"><b>Shadow</b><span>${dm.shadow}</span></div>
            <div class="dm-row"><b>In love</b><span>${dm.love}</span></div>
            <div class="dm-row"><b>On stage</b><span>${dm.stage}</span></div>
            <div class="dm-row"><b>Season</b><span>${dm.seasonLine}</span></div>
          </div>
        </div>
        <div class="el-panel">
          <div class="radar-wrap">${radarSVG(chart.elements)}</div>
          <div class="bars">${elRows}</div>
          <div class="balance">
            <span class="b-el bg-${chart.balancing}">${EL_KO[chart.balancing]}</span>
            <span><b>Balancing element: ${EL_NAME[chart.balancing]}</b><br>
            ${chart.lacking.length ? `Your chart has no ${EL_NAME[chart.balancing]} at all.` : `Your weakest element is ${EL_NAME[chart.balancing]} (${chart.elements[chart.balancing]} of ${chart.totalChars}).`}
            ${p.name} says: “${p.voice.elementIntro(EL_NAME[chart.balancing])}”</span>
          </div>
        </div>
      </div>
    </div>

    <div class="block">
      <div class="block-head"><span class="num">03</span><h2>Your Korean name</h2><span class="sub">${best.rom}</span></div>
      ${nameCardHtml(best, chart, p)}
      <div class="share-strip">
        <canvas id="cardPreview" width="1080" height="1350" aria-label="Destiny card preview"></canvas>
        <div class="share-copy">
          <h3>K-Name Destiny Card</h3>
          <p>1080 × 1350, ready for Instagram. Your name, hanja, day pillar, element balance and ${p.name}'s chemistry score — with ${p.name}'s signature line.</p>
          <div class="share-actions">
            <button class="btn primary" id="downloadCard">Download card (PNG)</button>
            <button class="btn ghost" id="copyName">Copy name</button>
          </div>
          <p class="micro" style="margin-top:.7rem" id="cardNote"></p>
        </div>
      </div>
    </div>

    ${proBlockHtml(recs.slice(1), chart, p)}
  `;

  wireNameActions(best, chart, chem, p);
  drawPreview(best, chart, chem, p);
  requestAnimationFrame(() => {
    $$('#sajuResult .bar .b-track i').forEach(i => { const w = i.style.width; i.style.width = '0'; requestAnimationFrame(() => { i.style.width = w; }); });
  });
}

function radarSVG(counts) {
  const cx = 118, cy = 108, R = 76;
  const max = Math.max(4, ...ELEMENTS.map(e => counts[e]));
  const ang = ELEMENTS.map((_, i) => (-90 + i * 72) * Math.PI / 180);
  const pt = (i, r) => [cx + Math.cos(ang[i]) * r, cy + Math.sin(ang[i]) * r];
  const ring = f => ELEMENTS.map((_, i) => pt(i, R * f).join(',')).join(' ');
  const poly = ELEMENTS.map((e, i) => pt(i, (counts[e] / max) * R).join(',')).join(' ');
  const labels = ELEMENTS.map((e, i) => {
    const [x, y] = pt(i, R + 18);
    return `<text x="${x}" y="${y + 3}" text-anchor="middle">${EL_NAME[e]} ${EL_KO[e]}</text>`;
  }).join('');
  return `<svg class="radar" viewBox="0 0 236 226" role="img" aria-label="Five element radar">
    ${[0.25, 0.5, 0.75, 1].map(f => `<polygon class="grid-line" points="${ring(f)}"/>`).join('')}
    ${ELEMENTS.map((_, i) => { const [x, y] = pt(i, R); return `<line class="axis" x1="${cx}" y1="${cy}" x2="${x}" y2="${y}"/>`; }).join('')}
    <polygon class="shape" points="${poly}"/>
    ${ELEMENTS.map((e, i) => { const [x, y] = pt(i, (counts[e] / max) * R); return `<circle class="point" cx="${x}" cy="${y}" r="2.6"/>`; }).join('')}
    ${labels}
  </svg>`;
}

function nameCardHtml(n, chart, p) {
  const rows = n.elements.map(e => `<tr><td>${e.syl}</td><td>${e.hz || '—'}</td><td>${e.gloss}</td><td class="el-${e.el}">${EL_NAME[e.el]}</td></tr>`).join('');
  const bridgeLine = (n.bridge || []).map(b => b.hit ? `<b>${b.syl}</b> ← ${b.hit}` : `<b>${b.syl}</b> ← element`).join(' · ');
  return `
  <div class="name-card">
    <div class="nr-left">
      <div class="nr-kicker">${p.name} picked this for you</div>
      <div class="nr-hanja">${n.hanja}</div>
      <div class="nr-hangul">${n.ko}</div>
      <div class="nr-rom">${n.rom}</div>
      <div class="nr-elements">${n.elements.map(e => `<span>${e.hz || '한글'} · ${EL_NAME[e.el]}</span>`).join('')}</div>
      <div class="nr-actions">
        <button class="btn primary" id="speakName">❯ Hear it (ko-KR)</button>
        <button class="btn ghost" id="speakSlow">Slow</button>
      </div>
    </div>
    <div class="nr-right">
      <p class="nr-meaning">${n.meaning}</p>
      <p class="micro" style="color:rgba(244,238,223,.6)">Sound bridge · ${bridgeLine} <span style="opacity:.6">(surname ${n.surname.ko} ← your first sound)</span></p>
      <table class="syl-table"><tbody>
        ${rows}
        <tr><td>${n.surname.ko}</td><td>${n.surname.hz}</td><td>${n.surname.mean} — your family name, chosen to match your first sound</td><td class="el-${n.surname.el}">${EL_NAME[n.surname.el]}</td></tr>
      </tbody></table>
      <p class="micro" style="color:rgba(244,238,223,.55)">${n.analysisNote || ''}</p>
    </div>
    <div class="nr-stamp">${p.name}<br>${EL_KO[p.element]}<br>OBANG</div>
  </div>`;
}

function proBlockHtml(rest, chart, p) {
  const locked = rest.map(r => `<div class="pro-card">
      <span class="pro-label">Name ${r.rank} · locked</span>
      <h4>${r.ko}</h4>
      <p>${r.rom} · ${r.elementSummary}</p>
      <div class="lock">🔒</div>
    </div>`).join('');
  return `
  <section class="pro-block">
    <div class="pro-head">
      <h2>The full OBANG pack</h2>
      <span class="pro-tag">Preview · not a checkout</span>
    </div>
    <div class="pro-grid">
      ${locked}
      <div class="pro-card">
        <span class="pro-label">10-year daeun</span>
        <h4>대운 大運</h4>
        <p>Your four luck pillars to 2036, with the year each one turns.</p>
        <div class="lock">🔒</div>
      </div>
    </div>
    <div class="pro-foot">
      <span class="price">$6.90 <small>full name pack · signature guide</small></span>
      <a class="btn primary" href="${PRO_URL}" target="_blank" rel="noopener">See the pack <span aria-hidden="true">↗</span></a>
      <p class="pro-fine">Honest preview: the free reading above is complete. The pack adds names 2 and 3, the daeun timeline and a hangul signature worksheet. No payment form lives on this page.</p>
    </div>
  </section>`;
}

/* ---------------- name actions ---------------- */
function wireNameActions(best, chart, chem, p) {
  const speak = (slow) => {
    if (!('speechSynthesis' in window)) { toast('This browser has no speech engine — try Chrome or Safari.'); return; }
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(best.ko);
    u.lang = 'ko-KR';
    const ko = speechSynthesis.getVoices().find(v => v.lang && v.lang.toLowerCase().startsWith('ko'));
    if (ko) u.voice = ko;
    u.rate = slow ? 0.62 : 0.88;
    u.pitch = 1;
    speechSynthesis.speak(u);
    if (!ko) toast('No Korean voice installed — playing with the default voice.');
  };
  $('#speakName')?.addEventListener('click', () => speak(false));
  $('#speakSlow')?.addEventListener('click', () => speak(true));
  $('#copyName')?.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(`${best.ko} (${best.rom})`); toast('Copied — go sign something.'); }
    catch { toast('Copy blocked by the browser. Select the name manually.'); }
  });
  $('#downloadCard')?.addEventListener('click', () => {
    const canvas = $('#cardPreview');
    canvas.toBlob(blob => {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `ksaju-${best.romNoSpace}.png`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      toast('Destiny card saved.');
    }, 'image/png');
  });
}

async function drawPreview(best, chart, chem, p) {
  const canvas = $('#cardPreview');
  if (!canvas) return;
  try {
    await renderDestinyCard({ canvas, name: { ...best, original: state.nameRaw }, chart, chem, persona: p, type: chemistryType(chem.score) });
    const note = $('#cardNote');
    if (note) note.textContent = `${p.name}'s stamp and comment are baked into the card.`;
  } catch (err) {
    const note = $('#cardNote');
    if (note) note.textContent = 'Card preview could not be drawn in this browser.';
    console.error(err);
  }
}

/* ---------------- mode 2: chemistry ---------------- */
function initChem() {
  if (state.me) fillChemForm(state.me);
  if (state.bias) {
    $('#biasName').value = state.bias.name || '';
    $('#biasDate').value = state.bias.date || '';
    $('#biasTime').value = state.bias.time || '';
  }

  $('#chemMe').addEventListener('submit', e => {
    e.preventDefault();
    const date = $('#chemDate').value;
    if (!date) { toast('Add your birth date.'); return; }
    const [y, m, d] = date.split('-').map(Number);
    const t = $('#chemTime').value;
    state.me = { name: $('#chemName').value.trim(), date, time: t, chart: null };
    state.me.chart = computeChart({ year: y, month: m, day: d, hour: t === '' ? null : Number(t), tzOffsetMinutes: 540 });
    store.set('me', { name: state.me.name, date, time: t });
    $('#chemMeNote').textContent = `Chart saved: ${state.me.chart.dayPillar.hz} day master.`;
    renderMemberScores();
    if ($('#biasDate').value) checkBias();
    toast('Chart saved on this device.');
  });

  $('#chemBias').addEventListener('submit', e => {
    e.preventDefault();
    checkBias();
  });

  renderMemberScores();
  if (state.me && state.bias && state.bias.date) checkBias();
}

function fillChemForm(me) {
  $('#chemName').value = me.name || '';
  $('#chemDate').value = me.date || '';
  if (me.time !== undefined) $('#chemTime').value = me.time || '';
}

function ensureMeChart() {
  if (state.me?.chart) return state.me.chart;
  if (state.me?.date) {
    const [y, m, d] = state.me.date.split('-').map(Number);
    state.me.chart = computeChart({ year: y, month: m, day: d, hour: state.me.time === '' ? null : Number(state.me.time), tzOffsetMinutes: 540 });
    return state.me.chart;
  }
  return null;
}

function renderMemberScores() {
  const me = ensureMeChart();
  const wrap = $('#memberScores');
  if (!wrap) return;
  if (!me) {
    wrap.innerHTML = '';
    return;
  }
  wrap.innerHTML = PERSONAS.map(p => {
    const chem = compatibility(me, personaCharts[p.id]);
    const t = chemistryType(chem.score);
    return `<button class="ms-card" data-goto-chem="${p.id}">
      <img src="${p.avatar}" alt="">
      <div>
        <div class="ms-name">${p.name}</div>
        <div class="ms-type">${t.name}</div>
      </div>
      <div class="ms-score">${chem.score}%</div>
    </button>`;
  }).join('');
  $$('[data-goto-chem]').forEach(b => b.addEventListener('click', () => {
    selectReader(b.dataset.gotoChem);
    toast(`Reading as ${persona().name}.`);
    const target = $('#chemResult').hidden ? $('#memberScores') : $('#chemResult');
    window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY - 90, behavior: 'smooth' });
  }));
}

function checkBias() {
  const date = $('#biasDate').value;
  if (!date) { toast('Add your bias\'s birthday first.'); $('#biasDate').focus(); return; }
  const me = ensureMeChart();
  if (!me) { toast('Save your own chart first — the chemistry needs both.'); $('#chemDate').focus(); return; }
  const [y, m, d] = date.split('-').map(Number);
  const t = $('#biasTime').value;
  const biasChart = computeChart({ year: y, month: m, day: d, hour: t === '' ? null : Number(t), tzOffsetMinutes: 540 });
  state.bias = { name: $('#biasName').value.trim() || 'Your bias', date, time: t, chart: biasChart };
  store.set('bias', { name: state.bias.name, date, time: t });
  renderBiasChemistry();
}

function renderBiasChemistry() {
  if (!state.me || !state.bias) return;
  const me = ensureMeChart();
  const p = persona();
  const chem = compatibility(me, state.bias.chart);
  const type = chemistryType(chem.score);
  const el = $('#chemResult');
  el.hidden = false;
  el.innerHTML = `
    ${chemHero(me, chem, p, {
      kicker: `Custom chemistry · ${state.bias.name} × ${p.name}'s reading`,
      title: type.name,
      sub: `${type.ko} · ${state.bias.name} (${state.bias.chart.dayPillar.hz}) × you (${me.dayPillar.hz})`
    })}
    <div class="chem-detail" style="margin-top:1.4rem">
      <div>
        <h3 style="margin-bottom:.7rem">The four reasons</h3>
        <div class="chem-notes">
          ${chem.notes.map(n => `<div class="note-row">
            <div class="nr-top"><span>${n.label}</span><b class="${n.value >= 0 ? 'pos' : 'neg'}">${n.value > 0 ? '+' : ''}${n.value}</b></div>
            <p>${n.text}</p>
          </div>`).join('')}
        </div>
      </div>
      <div>
        <div class="voice">
          <img src="${p.avatar}" alt="">
          <div class="v-body">
            <div class="v-name">${p.name} · ${p.role}</div>
            <p>${p.voice.chemistry(chem.score, type.name)}</p>
            <p>${chem.score >= 84 ? 'Element-wise this is rare. Do not waste it on being shy.' : chem.score >= 68 ? 'It is workable and it is worth working on — those are not the same sentence.' : 'Read the notes above before you decide what this means. Chemistry is data, not destiny.'}</p>
          </div>
        </div>
        <div class="seal-card">
          <span class="seal-hz">緣 · 인연</span>
          <p>${type.blurb}</p>
        </div>
        <div class="chem-cta">
          <button class="btn ghost" id="chemToCard">Make a card for this</button>
        </div>
      </div>
    </div>
  `;
  $('#chemToCard')?.addEventListener('click', () => {
    if (!state.chart && state.me?.chart) { state.chart = state.me.chart; }
    toast('Open Mode 01 with your chart to build the full destiny card.');
    setMode('saju');
  });
  el.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

/* ---------------- mode 3: tarot ---------------- */
function initTarot() {
  $$('#tarotQuestions .chip').forEach(c => c.addEventListener('click', () => {
    state.tarot.question = c.dataset.q;
    $$('#tarotQuestions .chip').forEach(x => x.classList.toggle('is-active', x === c));
    if (state.tarot.spread.length) renderTarotReading();
  }));

  $('#tarotFree').addEventListener('input', e => { state.tarot.free = e.target.value; });
  $('#drawOne').addEventListener('click', () => deal(1));
  $('#drawThree').addEventListener('click', () => deal(3));
  $('#resetTarot').addEventListener('click', resetTarot);
  $('#deck').addEventListener('click', () => deal(1));
  $('#deck').style.cursor = 'pointer';

  renderDeckBacks();
}

function renderDeckBacks() {
  const deck = $('#deck');
  deck.innerHTML = Array.from({ length: 6 }, (_, i) => `<i style="transform: translate(${i * 1.2}px, ${-i * 1.4}px) rotate(${(i - 3) * 0.8}deg)"></i>`).join('');
}

function deal(n) {
  const drawn = drawCards(n);
  state.tarot.spread = drawn.map((d, i) => ({ ...d, flipped: false, index: i }));
  $('#deck').classList.add('shuffling');
  setTimeout(() => $('#deck').classList.remove('shuffling'), 700);
  renderSpread();
  $('#tarotReading').hidden = true;
  const hint = $('#deckHint');
  hint.textContent = `${n === 1 ? 'One card' : 'Three cards'} on the table — tap each card to turn it.`;
}

function resetTarot() {
  state.tarot.spread = [];
  $('#spread').innerHTML = '';
  $('#tarotReading').hidden = true;
  $('#deckHint').textContent = 'Shuffle, then draw. The deck stays on your side.';
}

function renderSpread() {
  const p = persona();
  const spread = $('#spread');
  spread.innerHTML = state.tarot.spread.map((s, i) => `
    <div class="tcard ${s.flipped ? 'is-flipped' : ''}" data-i="${i}" role="button" tabindex="0"
      aria-label="${s.flipped ? `${s.card.name}${s.reversed ? ', reversed' : ''}` : 'Face-down card'}">
      <div class="tcard-inner">
        <div class="tface back"></div>
        <div class="tface front">
          <div class="tc-num">${String(s.card.n).padStart(2, '0')} · ${s.card.ko}</div>
          <div class="tc-art">${s.card.art}</div>
          <div class="tc-name">${s.card.name}</div>
          <div class="tc-en">${s.card.key}</div>
          ${s.reversed ? '<div class="tc-rev">Reversed</div>' : ''}
        </div>
      </div>
    </div>`).join('');

  $$('#spread .tcard').forEach(card => {
    const flip = () => {
      const i = Number(card.dataset.i);
      if (state.tarot.spread[i].flipped) return;
      state.tarot.spread[i].flipped = true;
      card.classList.add('is-flipped');
      renderTarotReading();
    };
    card.addEventListener('click', flip);
    card.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip(); } });
  });
  renderTarotReading();
}

function renderTarotReading() {
  const flipped = state.tarot.spread.filter(s => s.flipped);
  if (!flipped.length) { $('#tarotReading').hidden = true; return; }
  const p = persona();
  const q = QUESTIONS.find(x => x.id === state.tarot.question);
  const free = state.tarot.free.trim();
  const el = $('#tarotReading');
  el.hidden = false;
  el.innerHTML = `
    <div class="voice">
      <img src="${p.avatar}" alt="">
      <div class="v-body">
        <div class="v-name">${p.name} · ${p.role}</div>
        <p>${p.voice.tarotAsk()}</p>
        <p>${free ? `You asked: “${escapeHtml(free)}.” ` : ''}Reading for <strong>${q.label}</strong>.</p>
      </div>
    </div>
    <div class="readings">
      ${flipped.map((s, i) => {
        const r = readingOf(s, state.tarot.question);
        return `<div class="reading-card">
          <div class="rc-top">
            <span class="rc-name">${s.card.name}</span>
            <span class="rc-label ${s.reversed ? 'rev' : ''}">${r.label}</span>
            <h3>${r.title}</h3>
          </div>
          <p>${r.body}</p>
          <div class="rc-lens">For ${q.label.toLowerCase()}: ${r.lens}</div>
        </div>`;
      }).join('')}
    </div>
    <div class="voice" style="margin-top:1rem">
      <img src="${p.avatar}" alt="">
      <div class="v-body"><div class="v-name">${p.name}</div><p>${p.voice.tarotClose()}</p></div>
    </div>
  `;
}

function escapeHtml(s) { return s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }

/* ---------------- mode 4: dice ---------------- */
const DICE_FACES = [
  { sym: '火', el: 'fire', ko: '화', color: 'Cinnabar red', hex: '#B2412F', item: 'a matcha latte, extra hot', dir: 'South · 南', move: 'Say it out loud before noon.' },
  { sym: '水', el: 'water', ko: '수', color: 'Indigo blue', hex: '#2C4A6E', item: 'a glass of water before coffee', dir: 'North · 北', move: 'Reply to the message you left on read.' },
  { sym: '木', el: 'wood', ko: '목', color: 'Pine green', hex: '#2E6B5A', item: 'something green on your desk', dir: 'East · 東', move: 'Start the small thing, not the big one.' },
  { sym: '金', el: 'metal', ko: '금', color: 'Moon silver', hex: '#9AA3AF', item: 'your good earrings', dir: 'West · 西', move: 'Clean one surface completely.' },
  { sym: '土', el: 'earth', ko: '토', color: 'Ochre gold', hex: '#B08948', item: 'a warm bowl of rice', dir: 'Centre · 中', move: 'Finish what is already open.' },
  { sym: '月', el: 'water', ko: '월', color: 'Hanji white', hex: '#EDE4D0', item: 'a night walk without headphones', dir: 'Home · 家', move: 'Cancel one plan and mean it.' }
];

const FACE_ROT = {
  1: [0, 0], 2: [0, -90], 3: [0, 180], 4: [0, 90], 5: [-90, 0], 6: [90, 0]
};
function rollDice() {
  const btn = $('#rollDice');
  btn.disabled = true;
  const a = 1 + Math.floor(Math.random() * 6);
  const b = 1 + Math.floor(Math.random() * 6);
  const cubeA = $('#cubeA'), cubeB = $('#cubeB');
  const [ax, ay] = FACE_ROT[a];
  const [bx, by] = FACE_ROT[b];
  const spins = 2 + Math.floor(Math.random() * 2);
  cubeA.style.transform = `rotateX(${ax + 360 * spins}deg) rotateY(${ay + 360 * spins}deg) rotateZ(${Math.random() * 90}deg)`;
  cubeB.style.transform = `rotateX(${bx + 360 * (spins + 1)}deg) rotateY(${by + 360 * spins}deg) rotateZ(${Math.random() * 90}deg)`;
  $('#diceStage').classList.add('is-rolling');

  setTimeout(() => {
    cubeA.style.transition = 'none'; cubeB.style.transition = 'none';
    cubeA.style.transform = `rotateX(${ax}deg) rotateY(${ay}deg)`;
    cubeB.style.transform = `rotateX(${bx}deg) rotateY(${by}deg)`;
    requestAnimationFrame(() => {
      cubeA.style.transition = ''; cubeB.style.transition = '';
    });
    $('#diceStage').classList.remove('is-rolling');
    state.dice = { a, b };
    renderDiceResult();
    btn.disabled = false;
  }, 1200);
}

function renderDiceResult() {
  const { a, b } = state.dice;
  const face = DICE_FACES[b - 1];
  const p = persona();
  const luck = Math.min(99, 32 + a * 8 + b * 3 + ((a * b) % 7));
  const luckyNum = ((a * 3 + b * 2) % 9) + 1;
  const el = $('#diceResult');
  el.hidden = false;
  el.innerHTML = `
    <div class="chem-hero" style="margin-top:2rem">
      <div class="ch-portrait">
        <img src="${p.avatar}" alt="">
        <span class="ch-el">${EL_KO[p.element]}</span>
      </div>
      <div class="ch-body">
        <div class="ch-kicker">Lucky dice · ${p.name} · ${p.role}</div>
        <div class="luck-index">${luck}<span style="font-size:.35em;letter-spacing:.2em;color:rgba(244,238,223,.5)"> /100 LUCK</span></div>
        <p class="ch-line">${p.voice.diceClose(luck)} ${face.move}</p>
      </div>
    </div>
    <div class="luck-grid">
      <div class="luck-item"><div class="li-label">Fortune die</div><div class="li-value">${a}</div><div class="li-sub">${a >= 5 ? 'high roll' : a >= 3 ? 'steady' : 'low, but honest'}</div></div>
      <div class="luck-item"><div class="li-label">Direction die</div><div class="li-value">${face.sym} ${face.ko}</div><div class="li-sub">${face.dir}</div></div>
      <div class="luck-item"><div class="li-label">Lucky colour</div><div class="li-value"><span class="swatch" style="background:${face.hex}"></span>${face.color}</div><div class="li-sub">wear or carry it</div></div>
      <div class="luck-item"><div class="li-label">Lucky number</div><div class="li-value">${luckyNum}</div><div class="li-sub">${luckyNum === a ? 'matches your roll' : 'from the dice sum'}</div></div>
      <div class="luck-item"><div class="li-label">Lucky item</div><div class="li-value" style="font-size:1rem">${face.item}</div><div class="li-sub">small, cheap, real</div></div>
      <div class="luck-item"><div class="li-label">The move</div><div class="li-value" style="font-size:1rem">${face.move}</div><div class="li-sub">one action, today</div></div>
    </div>
  `;
}

/* ---------------- init ---------------- */
function init() {
  $('#year').textContent = new Date().getFullYear();
  renderReaders();
  const p = persona();
  $('#chipAvatar').src = p.avatar;
  $('#chipName').textContent = p.name;
  updateVoiceBubbles();
  $('#readerChip').addEventListener('click', () => {
    $('#readers').scrollIntoView({ behavior: 'smooth', block: 'start' });
    toast('Pick a reader — the whole studio changes tone.');
  });

  $$('.tab').forEach(t => t.addEventListener('click', () => setMode(t.dataset.mode)));
  $$('[data-goto]').forEach(b => b.addEventListener('click', () => setMode(b.dataset.goto)));

  initForm();
  initChem();
  initTarot();
  $('#rollDice').addEventListener('click', rollDice);

  const last = store.get('last', null);
  if (last) {
    $('#nameInput').value = last.raw || '';
    $('#birthDate').value = last.date || '';
    $('#birthTime').value = last.time || '';
    if (last.gender) {
      state.gender = last.gender;
      $$('#genderSeg button').forEach(x => x.classList.toggle('is-active', x.dataset.gender === last.gender));
    }
  }

  if (window.speechSynthesis) speechSynthesis.getVoices();

  const topbar = $('#topbar');
  const progress = $('#progress');
  const onScroll = () => {
    topbar.classList.toggle('is-stuck', window.scrollY > 10);
    const h = document.documentElement;
    const pct = (h.scrollTop / (h.scrollHeight - h.clientHeight)) * 100;
    progress.style.width = pct + '%';
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // deep-link ?mode=tarot
  const m = new URLSearchParams(location.search).get('mode');
  if (m && ['saju', 'chem', 'tarot', 'dice'].includes(m)) setMode(m, false);
}

document.addEventListener('DOMContentLoaded', init);
