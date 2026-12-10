import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROJECT_ROOT = path.resolve(__dirname, '..');

const BASE = 'https://novus-driving-school.vercel.app';
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@novusdrivingschool.co.uk';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'NovusAdmin2026!ChangeMe';

const shotDir = path.join(PROJECT_ROOT, 'tests', 'screenshots');
fs.mkdirSync(shotDir, { recursive: true });

const chrome = spawn('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', [
  '--headless=new',
  '--disable-gpu',
  '--no-sandbox',
  '--remote-debugging-port=9238',
  'about:blank',
]);

let wsUrl = '';
for (let i = 0; i < 40; i++) {
  try {
    const list = await (await fetch('http://127.0.0.1:9238/json/list')).json();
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
await send('Emulation.setDeviceMetricsOverride', { width: 1400, height: 960, deviceScaleFactor: 1, mobile: false });

// 1. Login at live /admin/login
await send('Page.navigate', { url: `${BASE}/admin/login` });
for (let i = 0; i < 20; i++) {
  await new Promise((r) => setTimeout(r, 300));
  const ok = await send('Runtime.evaluate', { expression: `Boolean(document.querySelector('input[type="email"]'))`, returnByValue: true });
  if (ok.result.value) break;
}

await send('Runtime.evaluate', {
  expression: `(() => {
    const email = document.querySelector('input[type="email"]');
    const pass = document.querySelector('input[type="password"]');
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
    setter.call(email, ${JSON.stringify(ADMIN_EMAIL)});
    email.dispatchEvent(new Event('input', { bubbles: true }));
    setter.call(pass, ${JSON.stringify(ADMIN_PASSWORD)});
    pass.dispatchEvent(new Event('input', { bubbles: true }));
    document.querySelector('button[type="submit"]').click();
  })()`,
});

// Wait for Overview graphs to load
for (let i = 0; i < 25; i++) {
  await new Promise((r) => setTimeout(r, 400));
  const ready = await send('Runtime.evaluate', {
    expression: `document.body.innerText.includes('20 km Catchment Analytics') && document.body.innerText.includes('7-Day Live Database Pulse')`,
    returnByValue: true,
  });
  if (ready.result.value) break;
}
await new Promise((r) => setTimeout(r, 900)); // let count-up + bar animations settle

const ovMetrics = await send('Runtime.evaluate', {
  expression: `({
    hasCharts: document.body.innerText.includes('20 km Catchment Analytics') && document.body.innerText.includes('Location Tiers Distribution') && document.body.innerText.includes('7-Day Live Database Pulse'),
    svgCount: document.querySelectorAll('main svg').length,
    detailButtons: Array.from(document.querySelectorAll('button')).filter(b => b.textContent.includes('Details')).length
  })`,
  returnByValue: true,
});
console.log('LIVE OVERVIEW CHECK:', JSON.stringify(ovMetrics.result.value));

const shot1 = await send('Page.captureScreenshot', { format: 'png' });
fs.writeFileSync(path.join(shotDir, 'live-admin-analytics.png'), Buffer.from(shot1.data, 'base64'));

// 2. Switch to "20 km Locations & SEO" tab and click "View Details" on first location
await send('Runtime.evaluate', {
  expression: `(() => {
    const btn = Array.from(document.querySelectorAll('aside button')).find(b => b.textContent.includes('20 km Locations'));
    if (btn) btn.click();
  })()`,
});
for (let i = 0; i < 20; i++) {
  await new Promise((r) => setTimeout(r, 350));
  const ready = await send('Runtime.evaluate', {
    expression: `Array.from(document.querySelectorAll('table button')).some(b => b.textContent.includes('View Details'))`,
    returnByValue: true,
  });
  if (ready.result.value) break;
}
await send('Runtime.evaluate', {
  expression: `(() => {
    const btn = Array.from(document.querySelectorAll('table button')).find(b => b.textContent.includes('View Details'));
    if (btn) btn.click();
  })()`,
});
for (let i = 0; i < 20; i++) {
  await new Promise((r) => setTimeout(r, 350));
  const open = await send('Runtime.evaluate', {
    expression: `Boolean(document.querySelector('[role="dialog"]')) && document.querySelector('[role="dialog"]')?.innerText.includes('Complete Record Details')`,
    returnByValue: true,
  });
  if (open.result.value) break;
}
await new Promise((r) => setTimeout(r, 600));

const drawerCheck = await send('Runtime.evaluate', {
  expression: `(() => {
    const dlg = document.querySelector('[role="dialog"]');
    const img = dlg?.querySelector('img');
    return {
      open: Boolean(dlg),
      title: dlg?.querySelector('h3')?.textContent || '',
      imgSrc: img?.getAttribute('src') || '',
      imgW: img?.naturalWidth || 0,
      hasSeoTitle: dlg?.innerText.includes('SEO Title Tag') || false
    };
  })()`,
  returnByValue: true,
});
console.log('LIVE DETAIL DRAWER CHECK:', JSON.stringify(drawerCheck.result.value));

const shot2 = await send('Page.captureScreenshot', { format: 'png' });
fs.writeFileSync(path.join(shotDir, 'live-admin-detail-drawer.png'), Buffer.from(shot2.data, 'base64'));

ws.close();
chrome.kill();
if (!ovMetrics.result.value.hasCharts || !drawerCheck.result.value.open || drawerCheck.result.value.imgW < 800) {
  process.exit(1);
}
console.log('LIVE ANIMATED ADMIN DASHBOARD + VIEW DETAILS VERIFIED!');
