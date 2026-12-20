// Builds the app, serves it, runs the browser tests, then stops the server.
// Usage: npm run test:e2e
import { spawn, spawnSync } from 'node:child_process';

const PORT = 4173;
const env = {
  ...process.env,
  // Placeholder Firebase values so the app starts in tests. Real keys are not needed.
  VITE_FIREBASE_API_KEY: 'AIzaTestKeyForLocalTesting000000000',
  VITE_FIREBASE_AUTH_DOMAIN: 'test.firebaseapp.com',
  VITE_FIREBASE_PROJECT_ID: 'test',
  VITE_FIREBASE_STORAGE_BUCKET: 'test.appspot.com',
  VITE_FIREBASE_MESSAGING_SENDER_ID: '1',
  VITE_FIREBASE_APP_ID: '1:1:web:1',
  BASE_URL: `http://localhost:${PORT}/`,
};

// Build into dist-test so the placeholder-key build never touches dist (the real deploy folder).
const build = spawnSync('npx vite build --outDir dist-test', { shell: true, env, stdio: 'inherit' });
if (build.status !== 0) process.exit(build.status ?? 1);

const server = spawn(`npx vite preview --outDir dist-test --port ${PORT} --strictPort`, { shell: true, env, stdio: 'ignore' });
const stop = () => { try { server.kill(); } catch {} };
process.on('exit', stop);

async function waitForServer() {
  for (let i = 0; i < 60; i++) {
    try { if ((await fetch(env.BASE_URL)).ok) return; } catch {}
    await new Promise(r => setTimeout(r, 500));
  }
  throw new Error('preview server did not start');
}

try {
  await waitForServer();
  let status = 0;
  for (const file of ['tests/e2e/harmony.e2e.mjs', 'tests/e2e/all-levels.e2e.mjs']) {
    const run = spawnSync(process.execPath, [file], { env, stdio: 'inherit' });
    if (run.status !== 0) status = run.status ?? 1;
  }
  process.exitCode = status;
} finally {
  stop();
}
