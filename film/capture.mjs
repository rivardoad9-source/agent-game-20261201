// Frame capture for film/timeline.html through the Chrome DevTools Protocol (Node 22+, no packages).
// Starts its own headless Edge with a throwaway profile, loads the timeline once, then for every frame
// calls window.render(t) and saves a JPEG screenshot of the 1080x1920 viewport.
//   node film/capture.mjs <outDir> <fps> <seconds> [onlyTimes,comma,separated]
import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync, mkdtempSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { pathToFileURL } from 'node:url';

const [outDir, fpsArg = '30', secArg = '25.4', only] = process.argv.slice(2);
const fps = Number(fpsArg), seconds = Number(secArg);
const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const page = pathToFileURL(join(import.meta.dirname, 'timeline.html')).href;
mkdirSync(outDir, { recursive: true });

const sleep = ms => new Promise(r => setTimeout(r, ms));
const port = 9300 + Math.floor(Math.random() * 400);
const profile = mkdtempSync(join(tmpdir(), 'game-edge-'));
const edge = spawn(EDGE, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--mute-audio',
  '--force-device-scale-factor=1', '--window-size=1080,1920', '--allow-file-access-from-files',
  `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, 'about:blank'], { stdio: 'ignore' });

let target;
for (let i = 0; i < 80 && !target; i++) {
  try { target = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(t => t.type === 'page'); } catch {}
  if (!target) await sleep(250);
}
const ws = new WebSocket(target.webSocketDebuggerUrl);
await new Promise(r => ws.addEventListener('open', r, { once: true }));
let seq = 0;
const waiting = new Map();
ws.addEventListener('message', ev => {
  const m = JSON.parse(ev.data);
  if (m.id && waiting.has(m.id)) { waiting.get(m.id)(m); waiting.delete(m.id); }
});
const send = (method, params = {}) => new Promise(res => {
  const id = ++seq;
  waiting.set(id, res);
  ws.send(JSON.stringify({ id, method, params }));
});
const run = async expression => {
  const m = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
  if (m.result?.exceptionDetails) throw new Error(m.result.exceptionDetails.exception?.description ?? 'page error');
  return m.result?.result?.value;
};

await send('Emulation.setDeviceMetricsOverride', { width: 1080, height: 1920, deviceScaleFactor: 1, mobile: false });
await send('Page.enable');
await send('Page.navigate', { url: page });
await sleep(2000);
await run('document.fonts.ready.then(() => true)');

const times = only ? only.split(',').map(Number) : Array.from({ length: Math.round(fps * seconds) }, (_, i) => i / fps);
for (let i = 0; i < times.length; i++) {
  await run(`render(${times[i]})`);
  const shot = await send('Page.captureScreenshot', { format: 'jpeg', quality: 93, clip: { x: 0, y: 0, width: 1080, height: 1920, scale: 1 } });
  const name = only ? `p${times[i]}.jpg` : `f${String(i).padStart(5, '0')}.jpg`;
  writeFileSync(join(outDir, name), Buffer.from(shot.result.data, 'base64'));
  if (i % 90 === 0) console.log(`frame ${i}/${times.length}`);
}
console.log('done', times.length);
ws.close();
edge.kill();
process.exit(0);
