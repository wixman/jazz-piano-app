// Shared helpers for the browser tests.
import { existsSync } from 'node:fs';

// Chrome location: CHROME_PATH if set, otherwise the usual install spot for this platform.
export function chromePath() {
  if (process.env.CHROME_PATH) return process.env.CHROME_PATH;
  const candidates = process.platform === 'win32'
    ? ['C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', 'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe']
    : ['/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'];
  const found = candidates.find(c => existsSync(c));
  if (!found) throw new Error('Chrome not found. Set CHROME_PATH to your chrome executable.');
  return found;
}

// A tiny silent WAV. Browsers sniff the format, so it decodes even though the request is for .mp3.
function silentWav() {
  const rate = 22050, samples = rate / 10; // 0.1s
  const buf = Buffer.alloc(44 + samples * 2);
  buf.write('RIFF', 0); buf.writeUInt32LE(36 + samples * 2, 4); buf.write('WAVE', 8);
  buf.write('fmt ', 12); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(1, 22);
  buf.writeUInt32LE(rate, 24); buf.writeUInt32LE(rate * 2, 28); buf.writeUInt16LE(2, 32); buf.writeUInt16LE(16, 34);
  buf.write('data', 36); buf.writeUInt32LE(samples * 2, 40);
  return buf;
}

// The piano samples live on tonejs.github.io. Answer those requests locally so the piano loads
// and the game screens run for real (the sound itself is silent in tests).
export async function stubPianoSamples(page) {
  const wav = silentWav();
  await page.setRequestInterception(true);
  page.on('request', req => {
    if (req.url().includes('tonejs.github.io')) {
      req.respond({ status: 200, contentType: 'audio/mpeg', headers: { 'Access-Control-Allow-Origin': '*' }, body: wav });
    } else {
      req.continue();
    }
  });
}
