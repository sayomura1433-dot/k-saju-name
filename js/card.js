/* =========================================================================
   Destiny card renderer — 1080 × 1350 PNG, drawn on canvas
   Includes the chosen idol illustration + signature line.
   ========================================================================= */

import { EL_NAME, EL_KO, EL_KOR, ELEMENTS } from './saju.js';
import { SITE_LABEL } from './config.js';

const W = 1080, H = 1350;

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function roundRect(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const w of words) {
    const test = line ? line + ' ' + w : w;
    if (ctx.measureText(test).width > maxWidth && line) { lines.push(line); line = w; }
    else line = test;
  }
  if (line) lines.push(line);
  return lines;
}

function drawTracked(ctx, text, x, y, tracking) {
  let cx = x;
  for (const ch of text) {
    ctx.fillText(ch, cx, y);
    cx += ctx.measureText(ch).width + tracking;
  }
  return cx - x - tracking;
}

function trackedWidth(ctx, text, tracking) {
  let w = 0;
  for (const ch of text) w += ctx.measureText(ch).width + tracking;
  return w - (text.length ? tracking : 0);
}

export async function renderDestinyCard({ canvas, name, chart, chem, persona, type }) {
  const ctx = canvas.getContext('2d');
  canvas.width = W; canvas.height = H;
  ctx.clearRect(0, 0, W, H);

  // ---- paper ----
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#FBF6EA');
  bg.addColorStop(0.55, '#F6EEDB');
  bg.addColorStop(1, '#EFE3C9');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // soft blooms
  const glow = ctx.createRadialGradient(880, 120, 40, 880, 120, 520);
  glow.addColorStop(0, 'rgba(211,179,107,.30)');
  glow.addColorStop(1, 'rgba(211,179,107,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);
  const glow2 = ctx.createRadialGradient(120, 1240, 30, 120, 1240, 460);
  glow2.addColorStop(0, 'rgba(46,107,90,.16)');
  glow2.addColorStop(1, 'rgba(46,107,90,0)');
  ctx.fillStyle = glow2;
  ctx.fillRect(0, 0, W, H);

  // paper speckle (deterministic)
  let seed = 7;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  ctx.fillStyle = 'rgba(120,100,70,.05)';
  for (let i = 0; i < 1400; i++) {
    const x = rnd() * W, y = rnd() * H, r = rnd() * 1.6 + 0.3;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }

  // ---- frames ----
  ctx.strokeStyle = '#A9853F';
  ctx.lineWidth = 2;
  ctx.strokeRect(38, 38, W - 76, H - 76);
  ctx.strokeStyle = 'rgba(169,133,63,.45)';
  ctx.lineWidth = 1;
  ctx.strokeRect(52, 52, W - 104, H - 104);

  // corner ornaments
  ctx.strokeStyle = '#B08D46';
  ctx.lineWidth = 2.5;
  [[52, 52, 1, 1], [W - 52, 52, -1, 1], [52, H - 52, 1, -1], [W - 52, H - 52, -1, -1]].forEach(([x, y, sx, sy]) => {
    ctx.beginPath();
    ctx.moveTo(x + sx * 54, y + sy * 0);
    ctx.lineTo(x, y);
    ctx.lineTo(x, y + sy * 54);
    ctx.stroke();
  });

  // ---- header ----
  ctx.fillStyle = '#B2412F';
  roundRect(ctx, 88, 96, 68, 68, 6);
  ctx.fill();
  ctx.fillStyle = '#FBF6EA';
  ctx.font = '500 40px "Noto Serif KR", "Noto Sans KR", serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('四', 122, 132);

  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#1A1712';
  ctx.font = '600 21px "Inter", system-ui, sans-serif';
  drawTracked(ctx, 'SAJUNAME STUDIO', 176, 124, 5);
  ctx.fillStyle = '#8A7B5D';
  ctx.font = '500 13px "Inter", system-ui, sans-serif';
  drawTracked(ctx, 'K-NAME DESTINY CARD', 177, 150, 4);

  // portrait
  const r = 92, px = 900, py = 168;
  try {
    const img = await loadImage(persona.avatar);
    ctx.save();
    ctx.beginPath(); ctx.arc(px, py, r, 0, Math.PI * 2); ctx.closePath(); ctx.clip();
    const s = Math.max((r * 2) / img.width, (r * 2) / img.height);
    const iw = img.width * s, ih = img.height * s;
    ctx.drawImage(img, px - iw / 2, py - ih * 0.28, iw, ih);
    ctx.restore();
    ctx.strokeStyle = 'rgba(169,133,63,.85)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(px, py, r, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = 'rgba(169,133,63,.35)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(px, py, r + 8, 0, Math.PI * 2); ctx.stroke();
  } catch (e) {
    ctx.strokeStyle = 'rgba(169,133,63,.5)';
    ctx.beginPath(); ctx.arc(px, py, r, 0, Math.PI * 2); ctx.stroke();
  }

  // divider
  ctx.strokeStyle = 'rgba(26,23,18,.16)';
  ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(88, 258); ctx.lineTo(760, 258); ctx.stroke();

  // ---- name ----
  ctx.fillStyle = '#A9853F';
  ctx.font = '600 15px "Inter", system-ui, sans-serif';
  drawTracked(ctx, 'YOUR KOREAN NAME', 88, 306, 5);

  ctx.fillStyle = '#B2412F';
  const hanjaSize = name.hanja.length > 3 ? 34 : 40;
  ctx.font = `500 ${hanjaSize}px "Noto Serif KR", "Noto Sans KR", serif`;
  if (name.hanja) drawTracked(ctx, name.hanja, 88, 366, 6);

  const koLen = [...name.ko].length;
  const nameSize = koLen >= 4 ? 150 : 178;
  ctx.fillStyle = '#17140F';
  ctx.font = `600 ${nameSize}px "Noto Serif KR", "Noto Sans KR", "Noto Sans JP", "Noto Sans SC", "Noto Sans Thai", "Noto Sans Arabic", sans-serif`;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(name.ko, 84, 366 + nameSize * 0.95);

  ctx.fillStyle = '#6C6250';
  ctx.font = 'italic 500 42px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(name.rom, 90, 366 + nameSize * 0.95 + 56);

  // original name echo
  if (chart && name.original) {
    const isRtl = /[\u0590-\u06ff]/.test(name.original);
    ctx.direction = isRtl ? 'rtl' : 'ltr';
    ctx.textAlign = isRtl ? 'right' : 'left';
    ctx.fillStyle = 'rgba(26,23,18,.48)';
    ctx.font = '400 22px "Noto Serif KR", "Noto Sans", "Noto Sans JP", "Noto Sans SC", "Noto Sans Thai", "Noto Sans Arabic", sans-serif';
    ctx.fillText(isRtl ? name.original : `for “${name.original}”`, isRtl ? 990 : 90, 366 + nameSize * 0.95 + 98);
    ctx.direction = 'ltr';
    ctx.textAlign = 'left';
  }

  // ---- day master + pillars ----
  const baseY = 366 + nameSize * 0.95 + 150;
  ctx.strokeStyle = 'rgba(26,23,18,.16)';
  ctx.beginPath(); ctx.moveTo(88, baseY - 34); ctx.lineTo(992, baseY - 34); ctx.stroke();

  ctx.fillStyle = '#A9853F';
  ctx.font = '600 14px "Inter", system-ui, sans-serif';
  drawTracked(ctx, 'FOUR PILLARS', 88, baseY, 5);
  ctx.fillStyle = '#17140F';
  ctx.font = '600 40px "Noto Serif KR", "Noto Sans KR", serif';
  const pillarText = chart.pillars.map(p => p.hz).join('  ');
  ctx.fillText(pillarText, 88, baseY + 52);
  ctx.fillStyle = '#6C6250';
  ctx.font = '500 16px "Inter", system-ui, sans-serif';
  ctx.fillText(`${chart.dayMaster.en} day master · ${chart.solarTerm} month · ${chart.date.year}`, 88, baseY + 82);

  // ---- element bars ----
  const bx = 600, bw = 320;
  const by = baseY - 14;
  const max = Math.max(4, ...ELEMENTS.map(e => chart.elements[e]));
  const colors = { wood: '#3F7A4E', fire: '#C0512F', earth: '#B08948', metal: '#7C8290', water: '#3A5F86' };
  ELEMENTS.forEach((el, i) => {
    const y = by + i * 30;
    const val = chart.elements[el];
    ctx.fillStyle = '#7C7260';
    ctx.font = '500 15px "Noto Serif KR", "Noto Sans KR", sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(`${EL_KO[el]} ${EL_KOR[el]}`, bx - 14, y + 12);
    ctx.textAlign = 'left';
    ctx.fillStyle = 'rgba(26,23,18,.08)';
    roundRect(ctx, bx, y, bw, 8, 4); ctx.fill();
    ctx.fillStyle = colors[el];
    roundRect(ctx, bx, y, Math.max(10, (val / max) * bw), 8, 4); ctx.fill();
    ctx.fillStyle = '#6C6250';
    ctx.font = '500 13px "Inter", sans-serif';
    ctx.fillText(String(val), bx + bw + 14, y + 12);
  });

  // ---- chemistry badge ----
  const badgeY = baseY + 120;
  ctx.fillStyle = '#1A1712';
  const badgeW = 620, badgeH = 96;
  roundRect(ctx, 88, badgeY, badgeW, badgeH, 4); ctx.fill();
  ctx.fillStyle = '#D3B36B';
  ctx.font = '600 15px "Inter", system-ui, sans-serif';
  drawTracked(ctx, 'IDOL CHEMISTRY', 116, badgeY + 34, 4);
  ctx.fillStyle = '#FBF6EA';
  ctx.font = '600 44px "Cormorant Garamond", "Noto Serif KR", serif';
  ctx.fillText(`${chem.score}%`, 116, badgeY + 78);
  const scoreW = ctx.measureText(`${chem.score}%`).width;
  ctx.fillStyle = 'rgba(251,246,234,.82)';
  ctx.font = 'italic 500 30px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(`${type.name}`, 116 + scoreW + 18, badgeY + 76);

  // ---- persona quote ----
  ctx.fillStyle = '#3A3328';
  ctx.font = 'italic 400 27px "Cormorant Garamond", Georgia, serif';
  const quote = persona.voice.cardLine(name.ko, chem.score);
  const lines = wrapText(ctx, quote, 640).slice(0, 3);
  lines.forEach((l, i) => ctx.fillText(l, 90, badgeY + 176 + i * 34));

  ctx.fillStyle = '#8A7B5D';
  ctx.font = '500 15px "Inter", system-ui, sans-serif';
  drawTracked(ctx, `${persona.name} · ${persona.role.toUpperCase()} · OBANG`, 92, badgeY + 176 + lines.length * 34 + 12, 3);

  // ---- seal ----
  ctx.save();
  ctx.translate(920, badgeY + 250);
  ctx.rotate(-0.06);
  ctx.strokeStyle = 'rgba(178,65,47,.85)';
  ctx.lineWidth = 4;
  ctx.strokeRect(-52, -52, 104, 104);
  ctx.fillStyle = 'rgba(178,65,47,.9)';
  ctx.font = '600 30px "Noto Serif KR", serif';
  ctx.textAlign = 'center';
  ctx.fillText('OBANG', 0, -8);
  ctx.font = '500 24px "Noto Serif KR", serif';
  ctx.fillText(EL_KO[persona.element], 0, 26);
  ctx.restore();
  ctx.textAlign = 'left';

  // ---- balancing element ----
  const balY = badgeY + 300;
  ctx.strokeStyle = 'rgba(26,23,18,.14)';
  ctx.beginPath(); ctx.moveTo(88, balY - 34); ctx.lineTo(760, balY - 34); ctx.stroke();
  ctx.fillStyle = '#A9853F';
  ctx.font = '600 13px "Inter", system-ui, sans-serif';
  drawTracked(ctx, 'BALANCING ELEMENT', 88, balY - 6, 4);
  ctx.fillStyle = colors[chart.balancing];
  ctx.beginPath(); ctx.arc(96, balY + 34, 9, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#17140F';
  ctx.font = '600 26px "Noto Serif KR", "Noto Sans KR", serif';
  ctx.fillText(`${EL_KO[chart.balancing]}  ${EL_NAME[chart.balancing]}`, 118, balY + 44);
  ctx.fillStyle = '#7C7260';
  ctx.font = '400 15px "Inter", system-ui, sans-serif';
  ctx.fillText('the wall your chart is missing — your name carries it', 118, balY + 72);

  // ---- footer ----
  ctx.strokeStyle = 'rgba(26,23,18,.16)';
  ctx.beginPath(); ctx.moveTo(88, H - 132); ctx.lineTo(992, H - 132); ctx.stroke();
  ctx.fillStyle = '#8A7B5D';
  ctx.font = '500 14px "Inter", system-ui, sans-serif';
  drawTracked(ctx, SITE_LABEL, 88, H - 96, 2);
  ctx.textAlign = 'right';
  ctx.fillStyle = 'rgba(26,23,18,.42)';
  ctx.font = '400 13px "Inter", system-ui, sans-serif';
  ctx.fillText('for fun, not fate · fictional idols', 992, H - 96);
  ctx.textAlign = 'left';
}
