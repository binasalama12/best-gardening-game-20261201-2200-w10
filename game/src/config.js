// config.js — Amber Field Rows: crop data, season data, theme palette.
// Every number the rest of the game needs lives here so tuning stays in one place.

export const CANVAS_W = 1280;
export const CANVAS_H = 720;

// The field: six long rows stretching toward the horizon, two big beds per row.
export const ROWS = 6;
export const COLS = 2;
export const PLOT_COUNT = ROWS * COLS;

// Four crops. Wheat is the cheap sprinter, pumpkin the slow earner.
export const CROPS = {
  wheat: {
    id: 'wheat', name: 'Wheat', seedCost: 4, sellPrice: 11, growDays: 3,
    bestSeason: 'Autumn', colour: '#e8b93c', dark: '#b8860b',
    blurb: 'Cheap and fast. Golden heads in three days.',
  },
  corn: {
    id: 'corn', name: 'Corn', seedCost: 8, sellPrice: 24, growDays: 5,
    bestSeason: 'Summer', colour: '#f2d24b', dark: '#3f7d2c',
    blurb: 'Tall stalks, steady money, loves summer heat.',
  },
  pumpkin: {
    id: 'pumpkin', name: 'Pumpkin', seedCost: 16, sellPrice: 52, growDays: 8,
    bestSeason: 'Autumn', colour: '#e07b24', dark: '#7a4a12',
    blurb: 'Expensive seed, slow vines, big orange payoff.',
  },
  bean: {
    id: 'bean', name: 'Bean Row', seedCost: 6, sellPrice: 17, growDays: 4,
    bestSeason: 'Spring', colour: '#7fae4c', dark: '#3d5c22',
    blurb: 'Climbing rows that thrive in spring rain.',
  },
};
export const CROP_IDS = ['wheat', 'corn', 'pumpkin', 'bean'];

// Seasons rotate every seven days, four seasons to a year.
export const SEASONS = ['Spring', 'Summer', 'Autumn', 'Winter'];
export const DAYS_PER_SEASON = 7;
export const SEASON_BONUS = 1.5; // sell multiplier when a crop is harvested in its best season
export const COMBO_PER_NEIGHBOUR = 3; // extra coins per adjacent mature plot at harvest time

export const START_COINS = 60;
export const START_SEEDS = { wheat: 3, corn: 2, pumpkin: 1, bean: 2 };

// Dusk-amber palette: wheat gold, pumpkin orange, olive green, sunset sky.
export const THEME = {
  skyTop: '#f7c873', skyBottom: '#e88f4d',
  soil: '#6b4a2b', soilDark: '#54381f', soilWet: '#3f2a16',
  olive: '#6d7c3a', oliveDark: '#4c5a26',
  panel: '#2e2118', panelEdge: '#e8b93c', panelText: '#ffe9b8',
  barn: '#9c3d2e', barnRoof: '#5e241b',
  textDark: '#33241a',
};
