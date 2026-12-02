// main.js — bootstrap, game state, mouse/keyboard input, and the End Day turn.
// Loop: pick a seed -> plant -> water with the can -> days pass -> harvest -> sell.

import { START_COINS, START_SEEDS, CROP_IDS } from './config.js';
import { createGarden, growOvernight, winterOvernight } from './garden.js';
import { createCalendar, advanceDay, seasonOf } from './calendar.js';
import { plantAt, waterAt, harvestAt, sellHarvest, describePlot } from './tools.js';
import { draw, plotRect, END_DAY_RECT, TOOL_RECTS, SEED_RECTS, SELL_RECTS } from './render.js';
import { beepPlant, beepWater, beepHarvest, beepCoin, beepError, beepDay } from './sound.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const state = {
  coins: START_COINS,
  seeds: { ...START_SEEDS },
  harvest: { wheat: 0, corn: 0, pumpkin: 0, bean: 0 },
  garden: createGarden(),
  calendar: createCalendar(),
  tool: 'seed',
  selectedSeed: 'wheat',
  player: { at: 0 },
  lastCombo: 0,
  lastGain: 0,
  message: 'Welcome to Amber Field Rows. Pick a seed, click a bed, then water it with the can.',
  shotMode: 0,
};

function refresh() { draw(ctx, state); }

function endDay() {
  const winter = seasonOf(state.calendar) === 'Winter';
  if (winter) winterOvernight(state.garden); else growOvernight(state.garden);
  const changed = advanceDay(state.calendar);
  beepDay();
  state.message = changed
    ? `A new season begins: ${seasonOf(state.calendar)}! Day ${state.calendar.day} at Amber Field.`
    : `Day ${state.calendar.day} dawns over the amber rows. Moisture carried through the night.`;
  refresh();
}

function inRect(x, y, r) { return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h; }

canvas.addEventListener('click', (ev) => {
  const box = canvas.getBoundingClientRect();
  const x = (ev.clientX - box.left) * (canvas.width / box.width);
  const y = (ev.clientY - box.top) * (canvas.height / box.height);

  if (inRect(x, y, END_DAY_RECT)) { endDay(); return; }
  for (const tr of TOOL_RECTS) if (inRect(x, y, tr)) { state.tool = tr.tool; state.message = `Tool: ${tr.tool}.`; refresh(); return; }
  for (const sr of SEED_RECTS) if (inRect(x, y, sr)) { state.selectedSeed = sr.id; state.tool = 'seed'; state.message = `Seed selected: ${sr.id}. Click an empty bed to plant.`; refresh(); return; }
  for (const sr of SELL_RECTS) if (inRect(x, y, sr)) {
    const before = state.coins;
    state.message = sellHarvest(state, sr.id);
    if (state.coins > before) beepCoin(); else beepError();
    refresh(); return;
  }
  for (let i = 0; i < state.garden.plots.length; i++) {
    if (!inRect(x, y, plotRect(i))) continue;
    state.player.at = i;
    if (state.tool === 'seed') { const m = plantAt(state, i); state.message = m; if (m.startsWith('Planted')) beepPlant(); else beepError(); }
    else if (state.tool === 'can') { state.message = waterAt(state, i); beepWater(); }
    else if (state.tool === 'harvest') { const c = state.coins; state.message = harvestAt(state, i); if (state.coins > c) beepHarvest(); else beepError(); }
    else { state.message = describePlot(state, i); }
    refresh();
    return;
  }
});

window.addEventListener('keydown', (ev) => {
  const toolKeys = { 1: 'seed', 2: 'can', 3: 'harvest', 4: 'info' };
  const seedKeys = { q: 0, w: 1, e: 2, r: 3 };
  const k = ev.key.toLowerCase();
  if (toolKeys[ev.key]) { state.tool = toolKeys[ev.key]; state.message = `Tool: ${state.tool}.`; refresh(); }
  else if (k in seedKeys) { state.selectedSeed = CROP_IDS[seedKeys[k]]; state.message = `Seed selected: ${state.selectedSeed}.`; refresh(); }
  else if (k === ' ' || k === 'enter') { ev.preventDefault(); endDay(); }
});

// Deterministic screenshot scenes: ?shot=1..4 restages the farm before first paint.
const shotParam = Number(new URLSearchParams(window.location.search).get('shot') || 0);
if (shotParam >= 1 && shotParam <= 4) applyShot(state, shotParam);

refresh();
