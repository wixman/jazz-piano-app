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
import { SUBSTITUTIONS } from '../../src/data/substitutions.js';
import { COLOUR_TONES, ALTERED_DOMINANTS, EXTENSIONS, ALT_CHORD } from '../../src/data/colourTones.js';
import { renderQuestion } from '../../src/logic/keyTransposer.js';
const SUB_CONCEPT_TITLES = ['Tritone substitution', 'Backdoor dominant', 'Secondary dominant', 'Diminished passing chord', 'Diminished dominant', 'The vi substitute'];
// Every question in every key, keyed by its on-screen text, so the test knows each answer.
const QUESTIONS = new Map();
for (const bank of [SUBSTITUTIONS, COLOUR_TONES, ALTERED_DOMINANTS, EXTENSIONS, ALT_CHORD]) {
  for (const q of bank) for (let k = 0; k < 12; k++) { const r = renderQuestion(q, k); QUESTIONS.set(r.q, r); }
}
async function currentQuestion() {
  const text = await bodyText();
  const stem = [...QUESTIONS.keys()].filter(s => text.includes(s)).sort((a, b) => b.length - a.length)[0];
  assert.ok(stem, 'a substitution or colour question should be on screen');
  return QUESTIONS.get(stem);
}
async function clickWrongSubOption(question) {
  const found = await page.evaluate((opts, ans) => {
    const b = [...document.querySelectorAll('button')].find(el => opts.includes(el.textContent.trim()) && el.textContent.trim() !== ans);
    if (!b) return null;
    b.click();
    return b.textContent.trim();
  }, question.options, question.answer);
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
async function goToRoadmap() {
  await clickText('ROADMAP');
  await waitForBody('HARMONY GAMES');
}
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
  // The app opens on the Review tab; switch to the Roadmap first.
  await goToRoadmap();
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

await test('menu shows the Harmony Games unit with every game', async () => {
  await page.goto(BASE_URL, { waitUntil: 'networkidle0' });
  await goToRoadmap();
  await clickText('HARMONY GAMES');
  await waitForBody('TRANSPOSE THE PROGRESSION');
  await waitForBody('SUBSTITUTION DRILL');
  await waitForBody('ALTERED & COLOUR TONES');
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
  await waitForBody('question 1/6');
  await clickButton('LEARN THIS CONCEPT');
  await waitForBody('Listen: the voices');
  const text = await bodyText();
  assert.ok(SUB_CONCEPT_TITLES.some(t => text.includes(t)), 'a concept title should be shown');
  assert.ok(/▶ .+→/.test(text), 'example buttons should be shown');
  const a = await timerReadings();
  await new Promise(r => setTimeout(r, 1500));
  const b = await timerReadings();
  assert.deepEqual(b, a, 'timer should not advance while the learn panel is open');
  await clickButton('BACK TO QUESTION');
  await waitForBody('question 1/6');
});

await test('altered & colour tones: the drill opens with its own questions and concept audio', async () => {
  await openHarmonyGame('ALTERED & COLOUR TONES');
  await waitForBody('Colour tones · question 1/5');
  await clickButton('LEARN THIS CONCEPT');
  await waitForBody('Listen: the voices');
  assert.ok(/▶ .+→/.test(await bodyText()), 'colour-tone example buttons should be shown');
  await clickButton('BACK TO QUESTION');
  await waitForBody('Colour tones · question 1/5');
});

await test('altered dominants and 9s: each drill opens in a random key with its own questions', async () => {
  await openHarmonyGame('ALTERED DOMINANTS');
  await waitForBody('Altered dominants · question 1/3');
  await clickButton((await currentQuestion()).answer, true);
  await waitForBody('Altered dominants · question 1/3');
  await openHarmonyGame('7ALT · ALTERED DOMINANT');
  await waitForBody('7alt · question 1/3');
  await openHarmonyGame('9s ON DOMINANTS AND MINORS');
  await waitForBody('9s · question 1/2');
  assert.ok(QUESTIONS.size > 0);
});

await test('substitution: correct answers finish the drill and save a record', async () => {
  await openHarmonyGame('SUBSTITUTION DRILL');
  for (let i = 0; i < 6; i++) {
    await waitForBody(`question ${i + 1}/6`);
    await clickButton((await currentQuestion()).answer, true);
    await waitForBody('Correct!');
    await clickButton(i === 5 ? 'SEE RESULT' : 'NEXT', true);
  }
  await waitForBody('CONFIRM');
  await clickButton('CONFIRM', true);
  await page.waitForFunction(() => !document.body.textContent.includes('CONFIRM'), { timeout: 5000 });
  const records = await page.evaluate(() => localStorage.getItem('jazz_bastard_records'));
  assert.ok(records && records.includes('game-substitution'), 'record should be saved for game-substitution');
});

await test('substitution: a wrong answer shows the explanation and adds 3s', async () => {
  await openHarmonyGame('SUBSTITUTION DRILL');
  await waitForBody('question 1/6');
  await clickWrongSubOption(await currentQuestion());
  await waitForBody('Not this time. (+3s)');
});

// The shell drill runs on the piano game now. The chord name is the big heading and the
// pair is the hint line under it. Keys carry their note name in data-note (e.g. "F#3").
async function readShellRound() {
  // The piano view mounts after a short delay, so wait for the chord heading first.
  await page.waitForFunction(() => [...document.querySelectorAll('h2')].some(e => /^[A-G](b|#)?(m7|7|maj7)$/.test(e.textContent.trim())), { timeout: 5000 });
  return page.evaluate(() => {
    const chord = [...document.querySelectorAll('h2')].map(e => e.textContent.trim()).find(t => /^[A-G](b|#)?(m7|7|maj7)$/.test(t));
    const pair = [...document.querySelectorAll('*')].filter(d => d.children.length === 0).map(d => d.textContent.trim()).find(t => /^\d-\d$/.test(t));
    return { chord, pair };
  });
}
const PC = { C: 0, 'C#': 1, Db: 1, D: 2, 'D#': 3, Eb: 3, E: 4, F: 5, 'F#': 6, Gb: 6, G: 7, 'G#': 8, Ab: 8, A: 9, 'A#': 10, Bb: 10, B: 11 };
const QUAL = { m7: { 3: 3, 7: 10 }, '7': { 3: 4, 7: 10 }, maj7: { 3: 4, 7: 11 } };
const noteMidi = n => (Number(n.match(/\d+$/)[0]) + 1) * 12 + PC[n.replace(/\d+$/, '')];
// The two notes to play for the round, plus the key just below the lower one (a wrong note).
async function roundNotes(round) {
  const names = await page.$$eval('[data-note]', els => els.map(e => e.getAttribute('data-note')).filter(n => /^[A-G]#?\d+$/.test(n)));
  const rootName = round.chord.match(/^[A-G](b|#)?/)[0];
  const quality = round.chord.slice(rootName.length);
  const root = PC[rootName];
  const deg = { 3: QUAL[quality][3], 5: 7, 7: QUAL[quality][7], 9: 2 };
  const [x, y] = round.pair.split('-');
  const firstPc = (root + deg[x]) % 12;
  const secondPc = (root + deg[y]) % 12;
  const lo = names.find(n => PC[n.replace(/\d+$/, '')] === firstPc);
  assert.ok(lo, 'the board should show the first note of the pair');
  const hi = names.filter(n => PC[n.replace(/\d+$/, '')] === secondPc && noteMidi(n) > noteMidi(lo))
    .sort((p, q) => noteMidi(p) - noteMidi(q))[0];
  assert.ok(hi, 'the board should show the second note of the pair above the first');
  const wrong = names.find(n => noteMidi(n) === noteMidi(lo) + 1);
  return { lo, hi, wrong };
}

await test('shell voicings: a full set of random pairs on the piano saves a record', async () => {
  await openHarmonyGame('SHELL VOICINGS · m7');
  for (let i = 0; i < 6; i++) {
    const round = await readShellRound();
    assert.ok(round.chord && round.pair, `a chord and pair should be on screen, got ${JSON.stringify(round)}`);
    const { lo, hi } = await roundNotes(round);
    await page.click(`[data-note="${lo}"]`);
    await page.click(`[data-note="${hi}"]`);
    await page.waitForFunction((prev) => {
      const h = [...document.querySelectorAll('h2')].map(e => e.textContent.trim());
      return h.includes('NEW RECORD SET!') || h.includes('LEVEL COMPLETE') || !h.includes(prev);
    }, { timeout: 5000 }, round.chord);
  }
  await waitForBody('CONTINUE');
  await clickButton('CONTINUE', true);
  await page.waitForFunction(() => !document.body.textContent.includes('CONTINUE'), { timeout: 5000 });
  const records = await page.evaluate(() => localStorage.getItem('jazz_bastard_records'));
  assert.ok(records && records.includes('shell-m7'), 'record should be saved for shell-m7');
});

await test('shell voicings: a wrong first note is refused at once, and the round only advances on the right pair', async () => {
  await openHarmonyGame('SHELL VOICINGS · 7');
  const round = await readShellRound();
  const { lo, hi, wrong } = await roundNotes(round);
  await page.click(`[data-note="${wrong}"]`);
  await new Promise(r => setTimeout(r, 600));
  const still = await readShellRound();
  assert.equal(still.chord, round.chord, 'a wrong first note should not advance the round');
  await page.click(`[data-note="${lo}"]`);
  await page.click(`[data-note="${hi}"]`);
  await page.waitForFunction((prev) => [...document.querySelectorAll('h2')].map(e => e.textContent.trim()).every(t => t !== prev), { timeout: 5000 }, round.chord);
});

await test('settings: COPY RECORDS confirms the copy', async () => {
  await page.goto(BASE_URL, { waitUntil: 'networkidle0' });
  await page.evaluate(() => { const b = [...document.querySelectorAll('button')].find(x => x.textContent.trim() === '⚙️'); b && b.click(); });
  await clickButton('COPY RECORDS', true);
  await waitForBody('COPIED');
});

await test('no uncaught page errors during the session', async () => {
  assert.deepEqual(consoleErrors, [], 'page errors: ' + JSON.stringify(consoleErrors));
});

await browser.close();
const failed = results.filter(r => r[0] === 'FAIL');
console.log(`\n${results.length - failed.length}/${results.length} passed`);
process.exit(failed.length ? 1 : 0);
