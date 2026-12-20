// Smoke test: every level in the roadmap opens without page errors and shows a QUIT button.
// Levels are read from src/data/roadmap.js so the test follows the real menu.
import puppeteer from 'puppeteer-core';
import { stubPianoSamples, chromePath } from './support.mjs';
import { readFileSync } from 'node:fs';

const BASE_URL = process.env.BASE_URL || 'http://localhost:4173/';
const CHROME = chromePath();

// Parse "unit title" and "level label" pairs from roadmap.js, in order.
const levels = [];
let unit = null;
for (const line of readFileSync(new URL('../../src/data/roadmap.js', import.meta.url), 'utf8').split('\n')) {
  const t = line.match(/\btitle:\s*['"](.+?)['"]/);
  if (t) unit = t[1];
  const l = line.match(/\blabel:\s*['"](.+?)['"]/);
  if (l && unit) levels.push({ unit, label: l[1] });
}

const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ['--no-sandbox'] });
const page = await browser.newPage();
await stubPianoSamples(page);
await page.setViewport({ width: 420, height: 900 });
const pageErrors = [];
page.on('pageerror', e => pageErrors.push(e.message));

// Units and level cards are divs with a click handler on the wrapper. A level can share its
// unit's name (e.g. DIMINISHED 7THS), so levels take the last match (inside the card) and units the first.
async function clickText(text, pick = 'first') {
  return page.evaluate((t, which) => {
    const matches = [...document.querySelectorAll('body *')].filter(e => e.children.length === 0 && e.textContent.trim() === t);
    const el = which === 'last' ? matches[matches.length - 1] : matches[0];
    if (!el) return false;
    el.click();
    return true;
  }, text, pick);
}

const failures = [];
let checked = 0;
for (const { unit: unitTitle, label } of levels) {
  await page.goto(BASE_URL, { waitUntil: 'networkidle0' });
  // The app opens on the Review tab now; the levels live on the Roadmap tab.
  await clickText('ROADMAP');
  const body = () => page.evaluate(() => document.body.textContent);
  if (!(await body()).includes(label)) {
    if (!(await clickText(unitTitle))) { failures.push(`${label}: unit "${unitTitle}" not found`); continue; }
  }
  const before = pageErrors.length;
  if (!(await clickText(label, 'last'))) { failures.push(`${label}: level card not found`); continue; }
  await new Promise(r => setTimeout(r, 400));
  const text = await body();
  const buttons = await page.$$eval('button', bs => bs.map(b => b.textContent.trim()));
  if (text.includes('LOADING PIANO')) failures.push(`${label}: piano never finished loading`);
  else if (!buttons.some(t => t === 'QUIT' || t === 'BACK')) {
    failures.push(`${label}: no QUIT or BACK button after opening (buttons: ${buttons.slice(0, 6).join(' | ')})`);
  }
  if (pageErrors.length > before) failures.push(`${label}: ${pageErrors.slice(before).join(' | ')}`);
  checked++;
}

await browser.close();
console.log(`Checked ${checked}/${levels.length} levels`);
for (const f of failures) console.log('FAIL', f);
console.log(failures.length ? `${failures.length} failing` : 'all levels open cleanly');
process.exit(failures.length ? 1 : 0);
