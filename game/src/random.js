// random.js — tiny seeded RNG (mulberry32) so screenshot scenes never drift.
// The game never calls Math.random for scene layout; everything flows through here.

export function makeRng(seed) {
  let state = (seed >>> 0) || 1;
  return function next() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Deterministic integer in [0, n) drawn from the supplied generator.
export function randInt(rng, n) {
  return Math.floor(rng() * n);
}

// Pick one entry from a list using the supplied generator.
export function pick(rng, list) {
  return list[randInt(rng, list.length)];
}
