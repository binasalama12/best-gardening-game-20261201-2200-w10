// garden.js — the twelve beds: what is planted, how wet the soil is, how growth accrues.
// Moisture is stored per plot and carries across days; dry soil stalls growth.

import { PLOT_COUNT, ROWS, COLS, CROPS } from './config.js';

export function emptyPlot() {
  return { crop: null, age: 0, moisture: 40, wateredToday: false };
}

export function createGarden() {
  const plots = [];
  for (let i = 0; i < PLOT_COUNT; i++) plots.push(emptyPlot());
  return { plots };
}

// Growth stage 0..3 for drawing: sprout, young, near-ready, mature.
export function stageOf(plot) {
  if (!plot.crop) return -1;
  const need = CROPS[plot.crop].growDays;
  if (plot.age >= need) return 3;
  return Math.min(2, Math.floor((plot.age / need) * 3));
}

export function isMature(plot) {
  return plot.crop !== null && stageOf(plot) === 3;
}

// Indices of the beds that touch this one (up/down the row and across the gap).
export function neighboursOf(index) {
  const row = Math.floor(index / COLS);
  const col = index % COLS;
  const out = [];
  if (row > 0) out.push(index - COLS);
  if (row < ROWS - 1) out.push(index + COLS);
  if (col > 0) out.push(index - 1);
  if (col < COLS - 1) out.push(index + 1);
  return out;
}

// One night of growth: watered, moist beds gain a day; parched beds stand still.
// Soil always dries a little overnight, so yesterday's watering still matters today.
export function growOvernight(garden) {
  for (const plot of garden.plots) {
    if (plot.crop) {
      if (plot.moisture >= 30) plot.age += 1;
      else if (plot.moisture >= 15) plot.age += 0.5;
    }
    plot.moisture = Math.max(0, plot.moisture - 22);
    plot.wateredToday = false;
  }
}

// Winter rest: crops do not die, but nothing new ripens while the field sleeps.
export function winterOvernight(garden) {
  for (const plot of garden.plots) {
    plot.moisture = Math.max(0, plot.moisture - 10);
    plot.wateredToday = false;
  }
}
