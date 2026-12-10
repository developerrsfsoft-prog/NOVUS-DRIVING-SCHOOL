import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { spawn } from 'node:child_process';
import { createApp } from '../backend/src/server.js';
import { PROJECT_ROOT } from '../backend/src/config/env.js';

const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const app = createApp();
const server = http.createServer(app);
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const { port } = server.address();
const baseUrl = `http://127.0.0.1:${port}`;

const debugPort = 9229;
const chrome = spawn(chromePath, [
  '--headless=new',
  '--disable-gpu',
  '--no-sandbox',
  `--remote-debugging-port=${debugPort}`,
  'about:blank',
]);

async function waitForCdp() {
  for (let i = 0; i < 40; i++) {
    try {
      const r = await fetch(`http://127.0.0.1:${debugPort}/json/list`);
      const list = await r.json();
      const page = list.find((t) => t.type === 'page');
      if (page?.webSocketDebuggerUrl) return page.webSocketDebuggerUrl;
    } catch {}
    await new Promise((r) => setTimeout(r, 200));
  }
  throw new Error('Chrome CDP did not start');
}

const wsUrl = await waitForCdp();
const ws = new WebSocket(wsUrl);
await new Promise((r) => ws.addEventListener('open', r));

let msgId = 1;
const pending = new Map();
ws.addEventListener('message', (ev) => {
  const data = JSON.parse(ev.data);
  if (data.id && pending.has(data.id)) {
    const { resolve, reject } = pending.get(data.id);
    pending.delete(data.id);
    if (data.error) reject(new Error(data.error.message));
    else resolve(data.result);
  }
});

const send = (method, params = {}) =>
  new Promise((resolve, reject) => {
    const id = msgId++;
    pending.set(id, { resolve, reject });
    ws.send(JSON.stringify({ id, method, params }));
  });

await send('Page.enable');
await send('Runtime.enable');

const viewports = [
  [360, 800, true],
  [390, 844, true],
  [430, 932, true],
  [768, 1024, false],
  [1366, 768, false],
  [1920, 1080, false],
];

const shotDir = path.join(PROJECT_ROOT, 'tests', 'screenshots');
fs.mkdirSync(shotDir, { recursive: true });
let allPass = true;

for (const [width, height, mobile] of viewports) {
  await send('Emulation.setDeviceMetricsOverride', {
    width,
    height,
    deviceScaleFactor: mobile ? 2 : 1,
    mobile,
  });
  await send('Page.navigate', { url: `${baseUrl}/` });
  await new Promise((r) => setTimeout(r, 1200));
  const evalRes = await send('Runtime.evaluate', {
    expression: `JSON.stringify({ innerWidth: window.innerWidth, scrollWidth: document.documentElement.scrollWidth, title: document.title })`,
    returnByValue: true,
  });
  const metrics = JSON.parse(evalRes.result.value);
  const noOverflow = metrics.scrollWidth <= metrics.innerWidth;
  if (!noOverflow) allPass = false;
  console.log(`${noOverflow ? 'PASS' : 'FAIL'} [CDP Responsive ${width}x${height}] scrollWidth=${metrics.scrollWidth}px <= innerWidth=${metrics.innerWidth}px`);

  if (width === 390 || width === 360 || width === 1366) {
    const shot = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(shotDir, `cdp-ui-${width}x${height}.png`), Buffer.from(shot.data, 'base64'));
  }
}

ws.close();
chrome.kill();
server.close();
if (!allPass) process.exit(1);
console.log('ALL 6 RESPONSIVE VIEWPORTS PASSED WITH ZERO HORIZONTAL OVERFLOW!');
