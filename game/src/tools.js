// tools.js — the four hand tools and everything a click on a bed can do.
// Row-harvest combo: a mature bed harvested beside other mature beds pays extra,
// so clearing a whole golden row in one pass is worth more than picking singles.

import { CROPS, COMBO_PER_NEIGHBOUR, SEASON_BONUS } from './config.js';
import { isMature, neighboursOf, emptyPlot } from './garden.js';
import { seasonOf } from './calendar.js';

export const TOOLS = ['seed', 'can', 'harvest', 'info'];

// Plant the selected seed in an empty bed. Returns a message for the status line.
export function plantAt(state, index) {
  const plot = state.garden.plots[index];
  if (plot.crop) return 'That bed is already planted.';
  const cropId = state.selectedSeed;
  if (state.seeds[cropId] <= 0) {
    if (state.coins < CROPS[cropId].seedCost) return `Not enough coins for ${CROPS[cropId].name} seed.`;
    state.coins -= CROPS[cropId].seedCost;
  } else {
    state.seeds[cropId] -= 1;
  }
  plot.crop = cropId;
  plot.age = 0;
  return `Planted ${CROPS[cropId].name} in bed ${index + 1}.`;
}

// Water a bed with the can: soil moisture jumps and stays useful into tomorrow.
export function waterAt(state, index) {
  const plot = state.garden.plots[index];
  plot.moisture = 100;
  plot.wateredToday = true;
  state.player.at = index;
  return plot.crop ? `Watered the ${CROPS[plot.crop].name}.` : 'Watered the empty bed.';
}

// Harvest a mature bed. Counts mature neighbours BEFORE clearing for the combo,
// and applies the in-season bonus when the crop matches the current season.
export function harvestAt(state, index) {
  const plot = state.garden.plots[index];
  if (!plot.crop) return 'Nothing grows in that bed yet.';
  if (!isMature(plot)) return 'Not ripe yet — give it water and days.';
  const crop = CROPS[plot.crop];
  const matureNeighbours = neighboursOf(index)
    .filter((n) => isMature(state.garden.plots[n])).length;
  const combo = matureNeighbours * COMBO_PER_NEIGHBOUR;
  const inSeason = seasonOf(state.calendar) === crop.bestSeason;
  let price = crop.sellPrice + combo;
  if (inSeason) price = Math.round(price * SEASON_BONUS);
  state.coins += price;
  state.harvest[crop.id] = (state.harvest[crop.id] || 0) + 1;
  state.lastCombo = combo;
  state.lastGain = price;
  state.garden.plots[index] = emptyPlot();
  const bits = [`Harvested ${crop.name} for ${price} coins.`];
  if (combo > 0) bits.push(`Row combo +${combo} from ${matureNeighbours} ripe neighbour(s).`);
  if (inSeason) bits.push(`${crop.bestSeason} bonus applied.`);
  return bits.join(' ');
}

// Sell one crop line from the harvest store (the right-panel rows call this).
export function sellHarvest(state, cropId) {
  const count = state.harvest[cropId] || 0;
  if (count <= 0) return 'No harvested crop to sell.';
  state.harvest[cropId] = 0;
  const gain = count * CROPS[cropId].sellPrice;
  state.coins += gain;
  return `Sold ${count} × ${CROPS[cropId].name} for ${gain} coins.`;
}

// Plain-language description of a bed for the info tool.
export function describePlot(state, index) {
  const plot = state.garden.plots[index];
  if (!plot.crop) return `Bed ${index + 1}: empty. Moisture ${Math.round(plot.moisture)}%.`;
  const crop = CROPS[plot.crop];
  const ripe = isMature(plot) ? 'RIPE — harvest it!' : `day ${Math.floor(plot.age)} of ${crop.growDays}`;
  return `Bed ${index + 1}: ${crop.name}, ${ripe}. Moisture ${Math.round(plot.moisture)}%. Best in ${crop.bestSeason}.`;
}
