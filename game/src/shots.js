// shots.js — fixed screenshot scenes selected with ?shot=1..4.
// Each scene is built from a seeded RNG and hand-placed beds, so a capture is
// identical on every load: mixed growth stages, full HUD, the right season.

import { CROPS } from './config.js';
import { makeRng } from './random.js';

function setBed(state, index, cropId, age, moisture) {
  const plot = state.garden.plots[index];
  plot.crop = cropId;
  plot.age = age;
  plot.moisture = moisture;
}

// A bed exactly ripe for the given crop.
function ripe(state, index, cropId, moisture) {
  setBed(state, index, cropId, CROPS[cropId].growDays, moisture);
}

export function applyShot(state, shot) {
  const rng = makeRng(20261201 + shot * 977);
  state.shotMode = shot;

  if (shot === 1) {
    // Cover: Spring rows running to the horizon, every stage on show, can in hand.
    state.calendar.day = 3;
    state.coins = 64;
    state.tool = 'can';
    state.selectedSeed = 'wheat';
    setBed(state, 0, 'bean', 4, 90);       // ripe beans, near row
    setBed(state, 1, 'wheat', 1, 80);
    setBed(state, 2, 'corn', 2, 70);
    setBed(state, 3, 'wheat', 3, 95);      // ripe wheat
    setBed(state, 4, 'pumpkin', 3, 60);
    setBed(state, 5, 'bean', 1, 75);
    setBed(state, 6, 'wheat', 0, 55);      // fresh sprout
    setBed(state, 7, 'corn', 4, 85);
    setBed(state, 8, 'pumpkin', 6, 65);
    // beds 9 and 10 stay empty tilled soil; bed 11 gets a young bean row
    setBed(state, 11, 'bean', 2, 70);
    state.player.at = 3;
    state.message = 'Spring rows of Amber Field — water the wheat, it is nearly gold.';
  } else if (shot === 2) {
    // Summer: the whole field green and tall, inventories on display.
    state.calendar.day = 10;
    state.coins = 132;
    state.tool = 'seed';
    state.selectedSeed = 'corn';
    state.seeds = { wheat: 4, corn: 3, pumpkin: 2, bean: 3 };
    state.harvest = { wheat: 2, corn: 1, pumpkin: 0, bean: 2 };
    for (let i = 0; i < 12; i++) {
      const ids = ['corn', 'bean', 'wheat', 'pumpkin'];
      const id = ids[Math.floor(rng() * ids.length)];
      setBed(state, i, id, 1 + Math.floor(rng() * (CROPS[id].growDays - 1)), 60 + Math.floor(rng() * 40));
    }
    ripe(state, 5, 'corn', 95);
    state.player.at = 5;
    state.message = 'High summer: every row is up. Keep the soil wet and the corn climbs.';
  } else if (shot === 3) {
    // Autumn harvest: a golden wall of ripe beds, full harvest store, combo showing.
    state.calendar.day = 17;
    state.coins = 248;
    state.tool = 'harvest';
    state.selectedSeed = 'pumpkin';
    state.seeds = { wheat: 2, corn: 1, pumpkin: 3, bean: 1 };
    state.harvest = { wheat: 5, corn: 3, pumpkin: 2, bean: 4 };
    state.lastCombo = 9;
    state.lastGain = 61;
    ripe(state, 0, 'wheat', 80); ripe(state, 1, 'wheat', 85);
    ripe(state, 2, 'pumpkin', 75); ripe(state, 3, 'corn', 90);
    ripe(state, 4, 'wheat', 70); ripe(state, 5, 'pumpkin', 80);
    ripe(state, 6, 'corn', 65); ripe(state, 7, 'bean', 88);
    setBed(state, 8, 'wheat', 2, 60);
    ripe(state, 9, 'pumpkin', 92);
    setBed(state, 10, 'bean', 1, 55);
    ripe(state, 11, 'wheat', 78);
    state.player.at = 4;
    state.message = 'Harvest day! Ripe neighbours pay a row combo — clear the golden row together.';
  } else if (shot === 4) {
    // Winter: resting beds under a pale sky, the calendar takes centre stage.
    state.calendar.day = 24;
    state.coins = 310;
    state.tool = 'info';
    state.selectedSeed = 'bean';
    state.seeds = { wheat: 5, corn: 4, pumpkin: 2, bean: 4 };
    state.harvest = { wheat: 6, corn: 4, pumpkin: 3, bean: 5 };
    for (const plot of state.garden.plots) { plot.crop = null; plot.age = 0; plot.moisture = 25; }
    setBed(state, 2, 'wheat', 1, 30); // one stubborn sprout in the cold
    state.player.at = 0;
    state.message = 'Winter rest at Amber Field. The beds sleep — plan spring from the seed store.';
  }
}
