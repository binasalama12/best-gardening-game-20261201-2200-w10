// calendar.js — day counter and season wheel.
// One season lasts DAYS_PER_SEASON days; after Winter the year rolls over.

import { SEASONS, DAYS_PER_SEASON } from './config.js';

export function createCalendar() {
  return { day: 1, year: 1 };
}

// Season name for the current day, e.g. day 8 of year 1 is Summer day 1.
export function seasonOf(cal) {
  const idx = Math.floor((cal.day - 1) / DAYS_PER_SEASON) % SEASONS.length;
  return SEASONS[idx];
}

// 1-based day inside the current season (1..DAYS_PER_SEASON).
export function dayInSeason(cal) {
  return ((cal.day - 1) % DAYS_PER_SEASON) + 1;
}

// Advance one day; returns true when the season changed so the UI can announce it.
export function advanceDay(cal) {
  const before = seasonOf(cal);
  cal.day += 1;
  if (cal.day > SEASONS.length * DAYS_PER_SEASON) {
    cal.day = 1;
    cal.year += 1;
  }
  return seasonOf(cal) !== before;
}

// Short label used by the HUD calendar, e.g. "Autumn · Day 4 of 7".
export function calendarLabel(cal) {
  return `${seasonOf(cal)} · Day ${dayInSeason(cal)} of ${DAYS_PER_SEASON}`;
}
