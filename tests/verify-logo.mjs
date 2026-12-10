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
  '--remote-debugging-port=9233',
  'about:blank',
]);

let wsUrl = '';
for (let i = 0; i < 40; i++) {
  try {
    const list = await (await fetch('http://127.0.0.1:9233/json/list')).json();
    const pg = list.find((t) => t.type === 'page');
    if (pg?.webSocketDebuggerUrl) { wsUrl = pg.webSocketDebuggerUrl; break; }
  } catch {}
  await new Promise((r) => setTimeout(r, 200));
}

const ws = new WebSocket(wsUrl);
await new Promise((r) => ws.addEventListener('open', r));
let id = 1;
const pend = new Map();
ws.addEventListener('message', (ev) => {
  const d = JSON.parse(ev.data);
  if (d.id && pend.has(d.id)) { const p = pend.get(d.id); pend.delete(d.id); d.error ? p.reject(d.error) : p.resolve(d.result); }
});
const send = (method, params = {}) =>
  new Promise((resolve, reject) => {
    const cid = id++;
    pend.set(cid, { resolve, reject });
    ws.send(JSON.stringify({ id: cid, method, params }));
  });

await send('Page.enable');
await send('Runtime.enable');
await send('Emulation.setDeviceMetricsOverride', { width: 1366, height: 850, deviceScaleFactor: 1, mobile: false });

const shotDir = path.join(PROJECT_ROOT, 'tests', 'screenshots');
fs.mkdirSync(shotDir, { recursive: true });

// 1. Header on /contact (fast clean load) + Footer at bottom
await send('Page.navigate', { url: `${baseUrl}/contact` });
await new Promise((r) => setTimeout(r, 1200));

const headerInfo = await send('Runtime.evaluate', {
  expression: `(() => {
    const img = document.querySelector('header img');
    const footerImg = document.querySelector('footer img');
    return {
      headerSrc: img?.getAttribute('src') || '',
      headerW: img?.naturalWidth || 0,
      headerH: img?.naturalHeight || 0,
      footerSrc: footerImg?.getAttribute('src') || '',
      footerW: footerImg?.naturalWidth || 0,
    };
  })()`,
  returnByValue: true,
});
console.log('Logo check:', JSON.stringify(headerInfo.result.value));

const topShot = await send('Page.captureScreenshot', { format: 'png' });
fs.writeFileSync(path.join(shotDir, 'logo-header-desktop.png'), Buffer.from(topShot.data, 'base64'));

await send('Runtime.evaluate', { expression: `window.scrollTo(0, document.body.scrollHeight)` });
await new Promise((r) => setTimeout(r, 350));
const footShot = await send('Page.captureScreenshot', { format: 'png' });
fs.writeFileSync(path.join(shotDir, 'logo-footer-desktop.png'), Buffer.from(footShot.data, 'base64'));

// 2. Admin login logo
await send('Page.navigate', { url: `${baseUrl}/admin/login` });
await new Promise((r) => setTimeout(r, 1000));
const loginShot = await send('Page.captureScreenshot', { format: 'png' });
fs.writeFileSync(path.join(shotDir, 'logo-admin-login.png'), Buffer.from(loginShot.data, 'base64'));

ws.close();
chrome.kill();
server.close();
console.log('LOGO VERIFICATION COMPLETE');
