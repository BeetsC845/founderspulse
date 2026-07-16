'use strict';

const { toISODate, lastNDays } = require('./dates');

function shipDaySet(shipLogs) {
  return new Set(shipLogs.map((e) => e.date));
}

function restDaySet(restLogs) {
  return new Set(restLogs.map((e) => e.date));
}

// Consecutive days (not counting today, which isn't finished yet) where
// shipping happened with no logged rest day, walking backward until a
// rest day or an unlogged gap day breaks the chain.
function currentShipStreak(shipDays, restDays, todayStr) {
  let streak = 0;
  const cursor = new Date(todayStr);
  cursor.setDate(cursor.getDate() - 1);

  while (true) {
    const iso = toISODate(cursor);
    if (restDays.has(iso)) break;
    if (!shipDays.has(iso)) break;
    streak++;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

// Days since the most recent logged rest day. Returns null if no rest has
// ever been logged.
function daysSinceLastRest(restDays, todayStr) {
  if (restDays.size === 0) return null;
  const sorted = Array.from(restDays).sort();
  const last = sorted[sorted.length - 1];
  const diffMs = new Date(todayStr) - new Date(last);
  return Math.round(diffMs / (1000 * 60 * 60 * 24));
}

// Unique shipping days logged in the last 7 days.
function weeklyVelocity(shipDays, todayStr) {
  const window = lastNDays(7);
  return window.filter((d) => shipDays.has(d)).length;
}

// green / yellow / red pulse level, driven primarily by days since rest,
// falling back to the raw shipping streak if rest has never been logged.
function pulseLevel(daysSinceRest, streak) {
  const signal = daysSinceRest === null ? streak : daysSinceRest;
  if (signal >= 10) return 'red';
  if (signal >= 5) return 'yellow';
  return 'green';
}

function computeStats(data, todayStr = require('./dates').today()) {
  const shipDays = shipDaySet(data.shipLogs);
  const restDays = restDaySet(data.restLogs);
  const streak = currentShipStreak(shipDays, restDays, todayStr);
  const sinceRest = daysSinceLastRest(restDays, todayStr);
  const velocity = weeklyVelocity(shipDays, todayStr);
  const level = pulseLevel(sinceRest, streak);

  return {
    shipDays,
    restDays,
    streak,
    daysSinceRest: sinceRest,
    weeklyVelocity: velocity,
    level
  };
}

module.exports = {
  shipDaySet,
  restDaySet,
  currentShipStreak,
  daysSinceLastRest,
  weeklyVelocity,
  pulseLevel,
  computeStats
};
