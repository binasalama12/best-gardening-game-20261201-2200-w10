// render.js — all canvas drawing for Amber Field Rows (1280x720).
// Layout: top HUD bar (title, coins, season calendar), left seed store,
// right harvest store, six long rows of two big beds running to a small barn
// at the horizon, and a bottom control strip with tools and End Day.
// Everything is drawn with canvas shapes — no images, no external assets.

import { CANVAS_W, CANVAS_H, ROWS, COLS, CROPS, CROP_IDS, THEME, DAYS_PER_SEASON } from './config.js';
import { stageOf, isMature } from './garden.js';
import { seasonOf, dayInSeason } from './calendar.js';

// Geometry shared with main.js hit-testing.
export const FIELD_X = 228;
export const FIELD_Y = 118;
export const PLOT_W = 392;
export const PLOT_H = 56;
export const PLOT_GAP_X = 16;
export const PLOT_GAP_Y = 8;

export function plotRect(index) {
  const row = Math.floor(index / COLS);
  const col = index % COLS;
  return {
    x: FIELD_X + col * (PLOT_W + PLOT_GAP_X),
    y: FIELD_Y + row * (PLOT_H + PLOT_GAP_Y),
    w: PLOT_W, h: PLOT_H,
  };
}
export const END_DAY_RECT = { x: 1092, y: 640, w: 168, h: 56 };
export const TOOL_RECTS = [
  { tool: 'seed', x: 228, y: 640, w: 150, h: 56 },
  { tool: 'can', x: 386, y: 640, w: 150, h: 56 },
  { tool: 'harvest', x: 544, y: 640, w: 150, h: 56 },
  { tool: 'info', x: 702, y: 640, w: 150, h: 56 },
];
export const SEED_RECTS = CROP_IDS.map((id, i) => ({ id, x: 12, y: 150 + i * 64, w: 196, h: 56 }));
export const SELL_RECTS = CROP_IDS.map((id, i) => ({ id, x: 1072, y: 150 + i * 64, w: 196, h: 56 }));

function rect(ctx, x, y, w, h, fill) {
  ctx.fillStyle = fill;
  ctx.fillRect(x, y, w, h);
}
function text(ctx, str, x, y, size, colour, align) {
  ctx.fillStyle = colour || THEME.panelText;
  ctx.font = `bold ${size}px Georgia, serif`;
  ctx.textAlign = align || 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

function drawSky(ctx, season) {
  const grad = ctx.createLinearGradient(0, 0, 0, FIELD_Y + 20);
  grad.addColorStop(0, season === 'Winter' ? '#cfd8dc' : THEME.skyTop);
  grad.addColorStop(1, season === 'Winter' ? '#eceff1' : THEME.skyBottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 56, CANVAS_W, FIELD_Y);
  // Low dusk sun.
  ctx.fillStyle = season === 'Winter' ? '#ffffff' : '#fff3b0';
  ctx.beginPath(); ctx.arc(640, 96, 22, 0, Math.PI * 2); ctx.fill();
}

function drawBarn(ctx) {
  // Small barn at the far end of the rows, on the horizon line.
  rect(ctx, 596, 66, 88, 50, THEME.barn);
  ctx.fillStyle = THEME.barnRoof;
  ctx.beginPath();
  ctx.moveTo(588, 68); ctx.lineTo(640, 44); ctx.lineTo(692, 68); ctx.closePath(); ctx.fill();
  rect(ctx, 628, 88, 24, 28, '#3a2415');
  rect(ctx, 606, 74, 14, 14, '#ffe9b8');
  rect(ctx, 660, 74, 14, 14, '#ffe9b8');
}

function drawCrop(ctx, plot, r) {
  const stage = stageOf(plot);
  if (stage < 0) return;
  const crop = CROPS[plot.crop];
  const cx = r.x + r.w / 2;
  const base = r.y + r.h - 6;
  ctx.strokeStyle = crop.dark;
  ctx.fillStyle = crop.colour;
  ctx.lineWidth = 3;
  if (plot.crop === 'wheat') {
    for (let s = -3; s <= 3; s++) {
      const x = cx + s * 42;
      const h = 14 + stage * 9;
      ctx.beginPath(); ctx.moveTo(x, base); ctx.lineTo(x, base - h); ctx.stroke();
      if (stage >= 2) { ctx.beginPath(); ctx.ellipse(x, base - h - 4, 5, 8 + stage * 2, 0, 0, Math.PI * 2); ctx.fill(); }
      if (stage === 0) { ctx.beginPath(); ctx.ellipse(x, base - 4, 6, 3, 0, 0, Math.PI * 2); ctx.fill(); }
    }
  } else if (plot.crop === 'corn') {
    for (let s = -2; s <= 2; s++) {
      const x = cx + s * 62;
      const h = 16 + stage * 12;
      ctx.beginPath(); ctx.moveTo(x, base); ctx.lineTo(x, base - h); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(x - 8, base - h * 0.5, 10, 4, -0.6, 0, Math.PI * 2); ctx.fillStyle = crop.dark; ctx.fill();
      ctx.beginPath(); ctx.ellipse(x + 8, base - h * 0.7, 10, 4, 0.6, 0, Math.PI * 2); ctx.fill();
      if (stage >= 2) { ctx.fillStyle = crop.colour; ctx.beginPath(); ctx.ellipse(x + 5, base - h * 0.62, 5, 10, 0.3, 0, Math.PI * 2); ctx.fill(); }
    }
  } else if (plot.crop === 'pumpkin') {
    if (stage === 0) {
      ctx.beginPath(); ctx.ellipse(cx, base - 4, 16, 5, 0, 0, Math.PI * 2); ctx.fillStyle = crop.dark; ctx.fill();
    } else {
      ctx.strokeStyle = crop.dark;
      ctx.beginPath(); ctx.moveTo(r.x + 20, base); ctx.bezierCurveTo(cx - 60, base - 16, cx + 60, base - 8, r.x + r.w - 20, base - 4); ctx.stroke();
      const n = stage === 1 ? 0 : stage === 2 ? 2 : 4;
      for (let i = 0; i < n; i++) {
        const x = cx + (i - (n - 1) / 2) * 74;
        const rad = stage === 3 ? 17 : 11;
        ctx.fillStyle = crop.colour;
        ctx.beginPath(); ctx.ellipse(x, base - rad + 4, rad, rad * 0.82, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = crop.dark; ctx.fillRect(x - 2, base - rad * 1.7 + 4, 4, 6);
      }
      if (stage === 1) { ctx.fillStyle = crop.dark; ctx.beginPath(); ctx.ellipse(cx, base - 6, 22, 7, 0, 0, Math.PI * 2); ctx.fill(); }
    }
  } else { // bean row: posts and climbing vines
    ctx.fillStyle = '#5a4028';
    ctx.fillRect(r.x + 26, r.y + 6, 5, r.h - 10);
    ctx.fillRect(r.x + r.w - 31, r.y + 6, 5, r.h - 10);
    ctx.strokeStyle = crop.dark; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(r.x + 28, r.y + 12); ctx.lineTo(r.x + r.w - 28, r.y + 12); ctx.stroke();
    const leaves = 2 + stage * 3;
    ctx.fillStyle = stage >= 2 ? crop.colour : crop.dark;
    for (let i = 0; i < leaves; i++) {
      const x = r.x + 50 + i * ((r.w - 100) / Math.max(1, leaves - 1));
      const y = r.y + 16 + (i % 2) * 14 + stage * 2;
      ctx.beginPath(); ctx.ellipse(x, y, 9, 6, 0.4, 0, Math.PI * 2); ctx.fill();
    }
    if (stage === 3) {
      ctx.fillStyle = '#cfe08a';
      for (let i = 0; i < 5; i++) ctx.fillRect(r.x + 70 + i * 58, r.y + 30, 4, 14);
    }
  }
  if (isMature(plot)) {
    text(ctx, 'RIPE', r.x + r.w - 8, r.y + 12, 13, '#fff2ae', 'right');
  }
}

function drawFarmer(ctx, state) {
  // The player stands beside the last-tended bed; with the can tool selected
  // the watering can is drawn in their hand, spout and all.
  const r = plotRect(state.player.at);
  const x = r.x - 26;
  const y = r.y + r.h - 4;
  ctx.fillStyle = '#f2c894'; ctx.beginPath(); ctx.arc(x, y - 52, 10, 0, Math.PI * 2); ctx.fill(); // head
  ctx.fillStyle = '#e8b93c'; ctx.fillRect(x - 12, y - 64, 24, 5); ctx.fillRect(x - 7, y - 70, 14, 7); // straw hat
  ctx.fillStyle = '#7a4a21'; ctx.fillRect(x - 8, y - 42, 16, 26); // shirt body
  ctx.fillStyle = '#4c5a26'; ctx.fillRect(x - 8, y - 16, 7, 16); ctx.fillRect(x + 1, y - 16, 7, 16); // legs
  ctx.strokeStyle = '#7a4a21'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(x + 6, y - 38); ctx.lineTo(x + 22, y - 26); ctx.stroke(); // arm out
  if (state.tool === 'can') {
    ctx.fillStyle = '#8fa3ad';
    ctx.fillRect(x + 18, y - 32, 20, 15); // can body
    ctx.beginPath(); ctx.moveTo(x + 38, y - 30); ctx.lineTo(x + 50, y - 20); ctx.lineTo(x + 38, y - 22); ctx.closePath(); ctx.fill(); // spout
    ctx.strokeStyle = '#8fa3ad'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(x + 28, y - 34, 7, Math.PI, 0); ctx.stroke(); // handle
    ctx.fillStyle = '#7ec8e3';
    for (let d = 0; d < 3; d++) ctx.fillRect(x + 48 + d * 3, y - 16 + d * 5, 3, 5); // droplets
  } else if (state.tool === 'harvest') {
    ctx.strokeStyle = '#c0c0c0'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(x + 26, y - 30, 9, 0.6, 2.4); ctx.stroke(); // sickle curve
  } else if (state.tool === 'seed') {
    ctx.fillStyle = '#a9743f'; ctx.fillRect(x + 16, y - 30, 14, 11); // seed pouch
  }
}

function drawPanel(ctx, x, y, w, h, title) {
  rect(ctx, x, y, w, h, THEME.panel);
  ctx.strokeStyle = THEME.panelEdge; ctx.lineWidth = 2; ctx.strokeRect(x, y, w, h);
  text(ctx, title, x + w / 2, y + 18, 16, THEME.panelEdge, 'center');
}

export function draw(ctx, state) {
  const season = seasonOf(state.calendar);
  rect(ctx, 0, 0, CANVAS_W, CANVAS_H, season === 'Winter' ? '#dfe7ea' : THEME.olive);
  drawSky(ctx, season);
  drawBarn(ctx);

  // Top HUD: title, coins, and the season calendar with its day pips.
  rect(ctx, 0, 0, CANVAS_W, 56, THEME.panel);
  text(ctx, 'AMBER FIELD ROWS', 16, 28, 24, THEME.panelEdge);
  text(ctx, `Coins: ${state.coins}`, 470, 28, 20, '#ffd94d');
  text(ctx, `${season} · Day ${dayInSeason(state.calendar)} of ${DAYS_PER_SEASON} · Year ${state.calendar.year}`, 760, 20, 18, THEME.panelText);
  for (let d = 0; d < DAYS_PER_SEASON; d++) {
    ctx.fillStyle = d < dayInSeason(state.calendar) ? THEME.panelEdge : '#6b5a43';
    ctx.beginPath(); ctx.arc(772 + d * 22, 42, 6, 0, Math.PI * 2); ctx.fill();
  }
  text(ctx, `Total day ${state.calendar.day}`, 1120, 28, 16, THEME.panelText);

  // Left panel: seed inventory (click a seed to select it; buying is automatic).
  drawPanel(ctx, 8, 118, 204, 330, 'SEED STORE');
  SEED_RECTS.forEach((sr, i) => {
    const crop = CROPS[sr.id];
    const selected = state.selectedSeed === sr.id;
    rect(ctx, sr.x, sr.y, sr.w, sr.h, selected ? '#5a4326' : '#3a2c1e');
    ctx.strokeStyle = selected ? '#ffd94d' : '#6b5a43'; ctx.lineWidth = selected ? 3 : 1;
    ctx.strokeRect(sr.x, sr.y, sr.w, sr.h);
    ctx.fillStyle = crop.colour; ctx.beginPath(); ctx.arc(sr.x + 22, sr.y + 20, 9, 0, Math.PI * 2); ctx.fill();
    text(ctx, `${crop.name}  x${state.seeds[sr.id]}`, sr.x + 38, sr.y + 18, 15, THEME.panelText);
    text(ctx, `${crop.seedCost}c · ${crop.growDays} days · best ${crop.bestSeason}`, sr.x + 10, sr.y + 40, 11, '#cbb27f');
    void i;
  });
  text(ctx, 'Click seed to select.', 110, 428, 12, '#cbb27f', 'center');

  // Right panel: harvest inventory with per-crop sell buttons.
  drawPanel(ctx, 1068, 118, 204, 330, 'HARVEST STORE');
  SELL_RECTS.forEach((sr) => {
    const crop = CROPS[sr.id];
    rect(ctx, sr.x, sr.y, sr.w, sr.h, '#3a2c1e');
    ctx.strokeStyle = '#6b5a43'; ctx.lineWidth = 1; ctx.strokeRect(sr.x, sr.y, sr.w, sr.h);
    ctx.fillStyle = crop.colour; ctx.beginPath(); ctx.arc(sr.x + 22, sr.y + 20, 9, 0, Math.PI * 2); ctx.fill();
    text(ctx, `${crop.name}  x${state.harvest[sr.id] || 0}`, sr.x + 38, sr.y + 18, 15, THEME.panelText);
    text(ctx, `SELL @ ${crop.sellPrice}c each`, sr.x + 10, sr.y + 40, 11, '#ffd94d');
  });
  text(ctx, 'Click a row to sell it.', 1170, 428, 12, '#cbb27f', 'center');

  // The field itself: six long rows, two big beds each, soil darkening when wet.
  for (let i = 0; i < ROWS * COLS; i++) {
    const r = plotRect(i);
    const plot = state.garden.plots[i];
    rect(ctx, r.x - 4, r.y - 3, r.w + 8, r.h + 6, THEME.oliveDark);
    rect(ctx, r.x, r.y, r.w, r.h, plot.moisture >= 55 ? THEME.soilWet : THEME.soil);
    ctx.strokeStyle = '#2e1f10'; ctx.lineWidth = 1;
    for (let f = 1; f < 5; f++) { ctx.beginPath(); ctx.moveTo(r.x + 8, r.y + f * 11); ctx.lineTo(r.x + r.w - 8, r.y + f * 11); ctx.stroke(); }
    drawCrop(ctx, plot, r);
    text(ctx, `${Math.round(plot.moisture)}% wet`, r.x + 8, r.y + 11, 11, '#e8d9ae');
  }
  if (season === 'Winter') {
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.fillRect(FIELD_X - 6, FIELD_Y - 4, PLOT_W * 2 + PLOT_GAP_X + 12, ROWS * (PLOT_H + PLOT_GAP_Y) + 2);
    text(ctx, 'WINTER REST — beds sleeping', 640, FIELD_Y + ROWS * (PLOT_H + PLOT_GAP_Y) + 16, 16, '#ffffff', 'center');
  }
  drawFarmer(ctx, state);

  // Combo readout under the field.
  if (state.lastCombo > 0) {
    text(ctx, `Last harvest combo +${state.lastCombo}c · gained ${state.lastGain}c`, 640, 524, 16, '#7a4a12', 'center');
  }

  // Bottom strip: help line, status message, tool buttons, End Day.
  rect(ctx, 0, 540, CANVAS_W, 180, THEME.panel);
  text(ctx, 'Keys 1-4 switch tools · Q/W/E/R pick seed · Click a bed to use the tool · Moisture carries overnight · Ripe neighbours pay a row combo', 640, 556, 14, '#cbb27f', 'center');
  text(ctx, state.message, 640, 584, 17, THEME.panelText, 'center');
  text(ctx, `Selected seed: ${CROPS[state.selectedSeed].name} — ${CROPS[state.selectedSeed].blurb}`, 640, 612, 13, '#cbb27f', 'center');
  const labels = { seed: '1 · SEED', can: '2 · CAN', harvest: '3 · HARVEST', info: '4 · INFO' };
  for (const tr of TOOL_RECTS) {
    const active = state.tool === tr.tool;
    rect(ctx, tr.x, tr.y, tr.w, tr.h, active ? '#8a6a20' : '#3a2c1e');
    ctx.strokeStyle = active ? '#ffd94d' : '#6b5a43'; ctx.lineWidth = active ? 3 : 1;
    ctx.strokeRect(tr.x, tr.y, tr.w, tr.h);
    text(ctx, labels[tr.tool], tr.x + tr.w / 2, tr.y + tr.h / 2, 16, active ? '#ffffff' : THEME.panelText, 'center');
  }
  rect(ctx, END_DAY_RECT.x, END_DAY_RECT.y, END_DAY_RECT.w, END_DAY_RECT.h, '#9c3d2e');
  ctx.strokeStyle = '#ffd94d'; ctx.lineWidth = 2;
  ctx.strokeRect(END_DAY_RECT.x, END_DAY_RECT.y, END_DAY_RECT.w, END_DAY_RECT.h);
  text(ctx, 'END DAY »', END_DAY_RECT.x + END_DAY_RECT.w / 2, END_DAY_RECT.y + END_DAY_RECT.h / 2, 19, '#ffffff', 'center');
}
