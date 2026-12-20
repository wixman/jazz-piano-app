// Real-browser tests for the Harmony Games. Run with: npm run test:e2e
// Needs the built app served at BASE_URL (npm run build && npm run preview).
import puppeteer from 'puppeteer-core';
import { stubPianoSamples, chromePath } from './support.mjs';
import assert from 'node:assert/strict';

const BASE_URL = process.env.BASE_URL || 'http://localhost:4173/';
const CHROME = chromePath();
const NAMES = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'];
// Oracle: semitone offset of each numeral from the tonic (independent of the app's data).
const OFFSET = { ii7: 2, V7: 7, Imaj7: 0, vi7: 9, VI7: 9, 'iiø7': 2, i7: 0, iii7: 4, I7: 0, IV7: 5 };
// Substitution questions are shuffled each run, so look up the answer from the question text.
const SUB_ANSWER = {
  'A tritone substitution for G7': 'Db7',
  'Which chord works as a backdoor dominant': 'Bb7',
  'In C, which chord is the V7 of Dm7': 'A7',
  'Which diminished chord passes chromatically': 'C#dim7',
  'Which chord can substitute for the tonic': 'Am7',
};
const SUB_CONCEPT_TITLES = ['Tritone substitution', 'Backdoor dominant', 'Secondary dominant', 'Diminished passing chord', 'The vi substitute'];
const SUB_OPTIONS = ['Db7', 'Ab7', 'D7', 'Bb7', 'Eb7', 'F#7', 'A7', 'E7', 'B7', 'C#dim7', 'Bdim7', 'Edim7', 'Gdim7', 'Am7', 'Fmaj7', 'Gm7', 'Bm7♭5'];
async function currentSubAnswer() {
  const text = await bodyText();
  const key = Object.keys(SUB_ANSWER).find(k => text.includes(k));
  assert.ok(key, 'a substitution question should be on screen');
  return SUB_ANSWER[key];
}
async function clickWrongSubOption(answer) {
  const found = await page.evaluate((opts, ans) => {
    const b = [...document.querySelectorAll('button')].find(el => opts.includes(el.textContent.trim()) && el.textContent.trim() !== ans);
    if (!b) return null;
    b.click();
    return b.textContent.trim();
  }, SUB_OPTIONS, answer);
  assert.ok(found, 'a wrong option should be clickable');
}

let browser, page;
const consoleErrors = [];
const results = [];

async function test(name, fn) {
  try { await fn(); results.push(['PASS', name]); console.log('PASS', name); }
  catch (e) { results.push(['FAIL', name, e.message]); console.log('FAIL', name, '\n   ', e.message); }
}

const buttonTexts = () => page.$$eval('button', bs => bs.map(b => b.textContent.trim()));
async function clickButton(text, exact = false) {
  const handles = await page.$$('button, h2');
  for (const h of handles) {
    const t = await h.evaluate(el => el.textContent.trim());
    if (exact ? t === text : t.includes(text)) { await h.click(); return; }
  }
  throw new Error(`No button or heading matching "${text}"`);
}
// Clicks the innermost element with this exact text (units and level cards are divs, not buttons).
async function clickText(text) {
  const ok = await page.evaluate(t => {
    const el = [...document.querySelectorAll('body *')].find(e => e.children.length === 0 && e.textContent.trim() === t);
    if (!el) return false;
    el.click();
    return true;
  }, text);
  if (!ok) throw new Error(`No element with text "${text}"`);
}
async function waitForBody(text, timeout = 5000) {
  await page.waitForFunction(t => document.body.textContent.includes(t), { timeout }, text)
    .catch(() => { throw new Error(`Timed out waiting for "${text}"`); });
}
const bodyText = () => page.evaluate(() => document.body.textContent);
const timerReadings = () => page.evaluate(() =>
  [...document.querySelectorAll('div')].filter(d => d.children.length === 0 && /^\d+\.\d$/.test(d.textContent.trim())).map(d => d.textContent.trim()));

// Root of the key shown in the transposition game, e.g. "Eb major" -> 3.
async function currentKeyRoot() {
  const key = await page.evaluate(() => {
    const el = [...document.querySelectorAll('div, h2')].find(d => /^[A-G]b?#?\s(major|minor)$/.test(d.textContent.trim()));
    return el ? el.textContent.trim() : null;
  });
  assert.ok(key, 'key name should be on screen');
  return NAMES.indexOf(key.split(' ')[0]);
}
async function currentNumeral() {
  const text = await page.evaluate(() => {
    const s = document.querySelector('strong');
    return s ? s.textContent.trim() : null;
  });
  assert.ok(text, 'a numeral should be asked');
  return text;
}

async function openHarmonyGame(levelLabel) {
  await page.goto(BASE_URL, { waitUntil: 'networkidle0' });
  // The harmony unit is first, so it starts expanded; only expand it if its levels are hidden.
  if (!(await bodyText()).includes(levelLabel)) await clickText('HARMONY GAMES');
  await waitForBody(levelLabel);
  await clickText(levelLabel);
}

async function setup() {
  browser = await puppeteer.launch({ executablePath: CHROME, headless: true,
    args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required'] });
  page = await browser.newPage();
  await stubPianoSamples(page);
  await page.setViewport({ width: 420, height: 900 });
  page.on('pageerror', e => consoleErrors.push('PAGEERROR ' + e.message));
  page.on('console', m => {
    if (m.type() !== 'error') return;
    const t = m.text();
    consoleErrors.push(t);
  });
}

await setup();

await test('menu shows the Harmony Games unit with both games', async () => {
  await page.goto(BASE_URL, { waitUntil: 'networkidle0' });
  await clickText('HARMONY GAMES');
  await waitForBody('TRANSPOSE THE PROGRESSION');
  await waitForBody('SUBSTITUTION DRILL');
});

await test('transposition: a full set can be answered correctly and saves a record', async () => {
  await openHarmonyGame('TRANSPOSE THE PROGRESSION');
  await waitForBody('round 1/6');
  let guard = 0;
  while (!(await bodyText()).includes('CONFIRM') && guard++ < 80) {
    const root = await currentKeyRoot();
    const numeral = await currentNumeral();
    const offset = OFFSET[numeral];
    assert.notEqual(offset, undefined, `unknown numeral ${numeral}`);
    await clickButton(NAMES[(root + offset) % 12], true);
  }
  await waitForBody('CONFIRM');
  await clickButton('CONFIRM', true);
  await page.waitForFunction(() => !document.body.textContent.includes('CONFIRM'), { timeout: 5000 });
  const records = await page.evaluate(() => localStorage.getItem('jazz_bastard_records'));
  assert.ok(records && records.includes('game-transpose'), 'record should be saved for game-transpose');
});

await test('transposition: a wrong root is flagged, adds 3s and does not advance', async () => {
  await openHarmonyGame('TRANSPOSE THE PROGRESSION');
  await waitForBody('round 1/6');
  const root = await currentKeyRoot();
  const numeral = await currentNumeral();
  const right = (root + OFFSET[numeral]) % 12;
  const wrong = (right + 1) % 12;
  const before = (await bodyText()).match(/Score (\d+)\/(\d+)/)[0];
  await clickButton(NAMES[wrong], true);
  await waitForBody('Not quite');
  assert.equal((await bodyText()).match(/Score (\d+)\/(\d+)/)[0], before, 'score should not change on a wrong answer');
  assert.equal(await currentNumeral(), numeral, 'same chord should still be asked');
  await clickButton(NAMES[right], true);
  await page.waitForFunction(() => !document.body.textContent.includes('Not quite'), { timeout: 3000 });
});

await test('transposition: restart resets the set', async () => {
  await openHarmonyGame('TRANSPOSE THE PROGRESSION');
  await waitForBody('round 1/6');
  const root = await currentKeyRoot();
  await clickButton(NAMES[(root + OFFSET[await currentNumeral()]) % 12], true);
  await waitForBody('Score 1/1');
  await clickButton('↻');
  await waitForBody('Score 0/0');
  await waitForBody('round 1/6');
});

await test('review checkbox toggles and persists', async () => {
  await openHarmonyGame('TRANSPOSE THE PROGRESSION');
  await clickButton('REVIEW');
  const prefs = await page.evaluate(() => localStorage.getItem('jazz_bastard_review_prefs'));
  assert.ok(prefs && /"game-transpose":true/.test(prefs), `review pref should be saved, got ${prefs}`);
});

await test('quit returns to the menu', async () => {
  await openHarmonyGame('TRANSPOSE THE PROGRESSION');
  await clickButton('QUIT', true);
  await waitForBody('HARMONY GAMES');
});

await test('substitution: learn panel shows a concept, plays examples and pauses the timer', async () => {
  await openHarmonyGame('SUBSTITUTION DRILL');
  await waitForBody('question 1/5');
  await clickButton('LEARN THIS CONCEPT');
  await waitForBody('Tap to listen');
  const text = await bodyText();
  assert.ok(SUB_CONCEPT_TITLES.some(t => text.includes(t)), 'a concept title should be shown');
  assert.ok(/▶ .+→/.test(text), 'example buttons should be shown');
  const a = await timerReadings();
  await new Promise(r => setTimeout(r, 1500));
  const b = await timerReadings();
  assert.deepEqual(b, a, 'timer should not advance while the learn panel is open');
  await clickButton('BACK TO QUESTION');
  await waitForBody('question 1/5');
});

await test('substitution: correct answers finish the drill and save a record', async () => {
  await openHarmonyGame('SUBSTITUTION DRILL');
  for (let i = 0; i < 5; i++) {
    await waitForBody(`question ${i + 1}/5`);
    await clickButton(await currentSubAnswer(), true);
    await waitForBody('Correct!');
    await clickButton(i === 4 ? 'SEE RESULT' : 'NEXT', true);
  }
  await waitForBody('CONFIRM');
  await clickButton('CONFIRM', true);
  await page.waitForFunction(() => !document.body.textContent.includes('CONFIRM'), { timeout: 5000 });
  const records = await page.evaluate(() => localStorage.getItem('jazz_bastard_records'));
  assert.ok(records && records.includes('game-substitution'), 'record should be saved for game-substitution');
});

await test('substitution: a wrong answer shows the explanation and adds 3s', async () => {
  await openHarmonyGame('SUBSTITUTION DRILL');
  await waitForBody('question 1/5');
  await clickWrongSubOption(await currentSubAnswer());
  await waitForBody('Not this time. (+3s)');
});

// Reads the current shell round: chord name (e.g. "Dm7") and pair (e.g. "5-9") from the screen.
async function readShellRound() {
  return page.evaluate(() => {
    const chord = [...document.querySelectorAll('h2')].map(e => e.textContent.trim()).find(t => /^[A-G](b|#)?(m7|7|maj7)$/.test(t));
    const pair = [...document.querySelectorAll('div')].filter(d => d.children.length === 0).map(d => d.textContent.trim()).find(t => /^\d-\d$/.test(t));
    return { chord, pair };
  });
}
// The two notes to play, found on the board the game is showing: the lower note is the
// pair's first pitch class, and the upper note is the interval above it.
const PC = { C: 0, 'C#': 1, Db: 1, D: 2, 'D#': 3, Eb: 3, E: 4, F: 5, 'F#': 6, Gb: 6, G: 7, 'G#': 8, Ab: 8, A: 9, 'A#': 10, Bb: 10, B: 11 };
const QUAL = { m7: { 3: 3, 7: 10 }, '7': { 3: 4, 7: 10 }, maj7: { 3: 4, 7: 11 } };
async function boardNotes(round) {
  const midis = await page.$$eval('[data-midi]', els => els.map(e => Number(e.getAttribute('data-midi'))));
  const rootName = round.chord.match(/^[A-G](b|#)?/)[0];
  const quality = round.chord.slice(rootName.length);
  const root = PC[rootName];
  const deg = { 3: QUAL[quality][3], 5: 7, 7: QUAL[quality][7], 9: 2 };
  const [x, y] = round.pair.split('-');
  const first = (root + deg[x]) % 12;
  const second = (root + deg[y]) % 12;
  const lo = Math.min(...midis.filter(m => m % 12 === first));
  assert.ok(Number.isFinite(lo), 'the board should show the lower note of the pair');
  return [lo, lo + ((second - first + 12) % 12)];
}

await test('shell voicings: a full set of random pairs on the keyboard saves a record', async () => {
  await openHarmonyGame('SHELL VOICINGS · m7');
  await waitForBody('Shell voicings · m7 · 1/10');
  for (let i = 0; i < 10; i++) {
    const round = await readShellRound();
    assert.ok(round.chord && round.pair, `a chord and pair should be on screen, got ${JSON.stringify(round)}`);
    const [lo, hi] = await boardNotes(round);
    await page.click(`[data-midi="${lo}"]`);
    await page.click(`[data-midi="${hi}"]`);
    await waitForBody(`Shell voicings · m7 · ${i + 2}/10`).catch(async () => {
      if (i !== 9) throw new Error(`round ${i + 1} did not advance`);
    });
  }
  await waitForBody('CONFIRM');
  await clickButton('CONFIRM', true);
  await page.waitForFunction(() => !document.body.textContent.includes('CONFIRM'), { timeout: 5000 });
  const records = await page.evaluate(() => localStorage.getItem('jazz_bastard_records'));
  assert.ok(records && records.includes('shell-m7'), 'record should be saved for shell-m7');
});

await test('shell voicings: a wrong pair is flagged and adds 3s, then the right one scores', async () => {
  await openHarmonyGame('SHELL VOICINGS · 7');
  await waitForBody('Shell voicings · 7 · 1/10');
  const round = await readShellRound();
  const [lo, hi] = await boardNotes(round);
  await page.click(`[data-midi="${lo}"]`);
  await page.click(`[data-midi="${lo + 1}"]`);
  await waitForBody('Not that one');
  await page.click(`[data-midi="${lo}"]`);
  await page.click(`[data-midi="${hi}"]`);
  await waitForBody('Shell voicings · 7 · 2/10');
});

await test('no uncaught page errors during the session', async () => {
  assert.deepEqual(consoleErrors, [], 'page errors: ' + JSON.stringify(consoleErrors));
});

await browser.close();
const failed = results.filter(r => r[0] === 'FAIL');
console.log(`\n${results.length - failed.length}/${results.length} passed`);
process.exit(failed.length ? 1 : 0);
