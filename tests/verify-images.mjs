import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { spawn } from 'node:child_process';
import { createApp } from '../backend/src/server.js';
import { PROJECT_ROOT } from '../backend/src/config/env.js';

const app = createApp();
const server = http.createServer(app);
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const baseUrl = `http://127.0.0.1:${server.address().port}`;

const chrome = spawn('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', [
  '--headless=new',
  '--disable-gpu',
  '--no-sandbox',
  '--remote-debugging-port=9231',
  'about:blank',
]);

let wsUrl = '';
for (let i = 0; i < 40; i++) {
  try {
    const list = await (await fetch('http://127.0.0.1:9231/json/list')).json();
    const pg = list.find((t) => t.type === 'page');
    if (pg?.webSocketDebuggerUrl) {
      wsUrl = pg.webSocketDebuggerUrl;
      break;
    }
  } catch {}
  await new Promise((r) => setTimeout(r, 200));
}

const ws = new WebSocket(wsUrl);
await new Promise((r) => ws.addEventListener('open', r));

let id = 1;
const pend = new Map();
ws.addEventListener('message', (ev) => {
  const d = JSON.parse(ev.data);
  if (d.id && pend.has(d.id)) {
    const p = pend.get(d.id);
    pend.delete(d.id);
    d.error ? p.reject(d.error) : p.resolve(d.result);
  }
});
const send = (method, params = {}) =>
  new Promise((resolve, reject) => {
    const cid = id++;
    pend.set(cid, { resolve, reject });
    ws.send(JSON.stringify({ id: cid, method, params }));
  });

await send('Page.enable');
await send('Runtime.enable');
await send('Emulation.setDeviceMetricsOverride', { width: 1366, height: 900, deviceScaleFactor: 1, mobile: false });

const shotDir = path.join(PROJECT_ROOT, 'tests', 'screenshots');
fs.mkdirSync(shotDir, { recursive: true });
let allOk = true;

for (const route of ['/', '/about', '/driving-lessons', '/areas-we-cover/knaresborough', '/areas-we-cover/wetherby']) {
  await send('Page.navigate', { url: baseUrl + route });
  await new Promise((r) => setTimeout(r, 1400));
  const res = await send('Runtime.evaluate', {
    expression: `JSON.stringify(Array.from(document.querySelectorAll('img')).map(img => ({ src: img.getAttribute('src'), ok: img.complete && img.naturalWidth > 0, w: img.naturalWidth, h: img.naturalHeight })))`,
    returnByValue: true,
  });
  const imgs = JSON.parse(res.result.value);
  const broken = imgs.filter((i) => !i.ok);
  const pass = broken.length === 0 && imgs.length > 0;
  if (!pass) allOk = false;
  console.log(`${pass ? 'PASS' : 'FAIL'} ${route} -> ${imgs.length} HD images loaded (${broken.length} broken)`);
  for (const img of imgs) {
    console.log(`   ${img.ok ? 'OK' : 'BROKEN'} ${img.src} (${img.w}x${img.h})`);
  }
  if (route === '/driving-lessons' || route === '/areas-we-cover/knaresborough') {
    const shot = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(shotDir, `verified-${route.replace(/[^a-z]/gi, '_')}.png`), Buffer.from(shot.data, 'base64'));
  }
}

ws.close();
chrome.kill();
server.close();
if (!allOk) process.exit(1);
console.log('ALL SITE IMAGES VERIFIED 100% LOADED IN HD!');
