'use strict';

const { lastNDays } = require('./dates');

const ANSI = {
  reset: '\x1b[0m',
  bold: '\x1b[1m',
  dim: '\x1b[2m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  red: '\x1b[31m',
  cyan: '\x1b[36m',
  gray: '\x1b[90m'
};

const LEVEL_COLOR = { green: ANSI.green, yellow: ANSI.yellow, red: ANSI.red };
const LEVEL_LABEL = {
  green: 'steady',
  yellow: 'pushing it',
  red: 'burnout risk'
};

function colorize(text, color) {
  return `${color}${text}${ANSI.reset}`;
}

function dayType(dateStr, shipDays, restDays) {
  if (restDays.has(dateStr) && shipDays.has(dateStr)) return 'both';
  if (restDays.has(dateStr)) return 'rest';
  if (shipDays.has(dateStr)) return 'ship';
  return 'gap';
}

function symbolFor(type) {
  switch (type) {
    case 'ship':
      return colorize('█', ANSI.green);
    case 'rest':
      return colorize('·', ANSI.cyan);
    case 'both':
      return colorize('▣', ANSI.green);
    default:
      return colorize('░', ANSI.gray);
  }
}

function terminalCalendar(shipDays, restDays, days = 28) {
  const dates = lastNDays(days);
  const lines = [];
  for (let i = 0; i < dates.length; i += 7) {
    const chunk = dates.slice(i, i + 7);
    const rowSymbols = chunk.map((d) => symbolFor(dayType(d, shipDays, restDays))).join(' ');
    const weekLabel = colorize(chunk[0], ANSI.dim);
    lines.push(`  ${weekLabel}  ${rowSymbols}`);
  }
  return lines.join('\n');
}

function statusText(stats) {
  const levelColor = LEVEL_COLOR[stats.level];
  const levelWord = colorize(LEVEL_LABEL[stats.level].toUpperCase(), levelColor + ANSI.bold);

  const restLine =
    stats.daysSinceRest === null
      ? colorize('no rest day logged yet', ANSI.yellow)
      : `last rest ${colorize(`${stats.daysSinceRest} day${stats.daysSinceRest === 1 ? '' : 's'} ago`, levelColor)}`;

  return [
    `${ANSI.bold}pulse:${ANSI.reset} ${levelWord}`,
    `${ANSI.bold}shipping streak:${ANSI.reset} ${stats.streak} day${stats.streak === 1 ? '' : 's'} without a break`,
    `${ANSI.bold}this week:${ANSI.reset} shipped on ${stats.weeklyVelocity}/7 days`,
    `${ANSI.bold}rest:${ANSI.reset} ${restLine}`
  ].join('\n');
}

function legend() {
  return `  ${symbolFor('ship')} shipped   ${symbolFor('rest')} rest   ${symbolFor('both')} both   ${symbolFor('gap')} nothing logged`;
}

function generateHTMLReport(stats, days = 90) {
  const dates = lastNDays(days);
  const levelColorMap = { green: '#3ecf8e', yellow: '#f5c451', red: '#f5544d' };
  const cellColor = { ship: '#3ecf8e', rest: '#4ea1f5', both: '#a875f0', gap: '#2a2a2e' };

  const cells = dates
    .map((d) => {
      const type = dayType(d, stats.shipDays, stats.restDays);
      const color = cellColor[type];
      return `<div class="cell" style="background:${color}" title="${d} — ${type}"></div>`;
    })
    .join('\n      ');

  const level = stats.level;
  const restLine =
    stats.daysSinceRest === null
      ? 'No rest day logged yet'
      : `Last rest ${stats.daysSinceRest} day${stats.daysSinceRest === 1 ? '' : 's'} ago`;

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<title>founderpulse report</title>
<style>
  :root { color-scheme: dark; }
  body {
    background: #111113;
    color: #eaeaea;
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
    max-width: 720px;
    margin: 48px auto;
    padding: 0 24px;
  }
  h1 { font-size: 20px; letter-spacing: -0.02em; margin-bottom: 4px; }
  .sub { color: #999; font-size: 13px; margin-bottom: 32px; }
  .pulse-badge {
    display: inline-block;
    padding: 6px 14px;
    border-radius: 999px;
    font-weight: 700;
    font-size: 13px;
    letter-spacing: 0.04em;
    text-transform: uppercase;
    background: ${levelColorMap[level]}22;
    color: ${levelColorMap[level]};
    border: 1px solid ${levelColorMap[level]}55;
    margin-bottom: 24px;
  }
  .stats { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 32px; }
  .stat { background: #1a1a1d; border-radius: 10px; padding: 14px 16px; }
  .stat .label { color: #999; font-size: 12px; margin-bottom: 4px; }
  .stat .value { font-size: 18px; font-weight: 600; }
  .grid {
    display: grid;
    grid-template-columns: repeat(7, 1fr);
    gap: 4px;
    margin-bottom: 20px;
  }
  .cell { width: 100%; padding-top: 100%; border-radius: 3px; }
  .legend { display: flex; gap: 16px; font-size: 12px; color: #999; flex-wrap: wrap; }
  .legend span { display: inline-flex; align-items: center; gap: 6px; }
  .legend i { width: 10px; height: 10px; border-radius: 2px; display: inline-block; }
  footer { margin-top: 40px; color: #666; font-size: 12px; }
  footer a { color: #999; }
</style>
</head>
<body>
  <h1>founderpulse</h1>
  <div class="sub">generated ${new Date().toISOString().slice(0, 10)} · last ${days} days</div>

  <div class="pulse-badge">${LEVEL_LABEL[level]}</div>

  <div class="stats">
    <div class="stat"><div class="label">Shipping streak</div><div class="value">${stats.streak} days</div></div>
    <div class="stat"><div class="label">This week</div><div class="value">${stats.weeklyVelocity}/7 days shipped</div></div>
    <div class="stat"><div class="label">Rest</div><div class="value">${restLine}</div></div>
    <div class="stat"><div class="label">Window</div><div class="value">${days} days</div></div>
  </div>

  <div class="grid">
      ${cells}
  </div>

  <div class="legend">
    <span><i style="background:${cellColor.ship}"></i> shipped</span>
    <span><i style="background:${cellColor.rest}"></i> rest</span>
    <span><i style="background:${cellColor.both}"></i> both</span>
    <span><i style="background:${cellColor.gap}"></i> nothing logged</span>
  </div>

  <footer>Generated locally by <a href="https://github.com/YOUR-USERNAME/founderpulse">founderpulse</a>. No data ever leaves your machine.</footer>
</body>
</html>
`;
}

module.exports = { terminalCalendar, statusText, legend, generateHTMLReport, ANSI, colorize };
