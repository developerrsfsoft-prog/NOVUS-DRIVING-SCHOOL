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
  '--remote-debugging-port=9232',
  'about:blank',
]);

let wsUrl = '';
for (let i = 0; i < 40; i++) {
  try {
    const list = await (await fetch('http://127.0.0.1:9232/json/list')).json();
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
await send('Emulation.setDeviceMetricsOverride', { width: 1366, height: 900, deviceScaleFactor: 1, mobile: false });

await send('Page.navigate', { url: `${baseUrl}/areas-we-cover` });
await new Promise((r) => setTimeout(r, 1500));

const shotDir = path.join(PROJECT_ROOT, 'tests', 'screenshots');
fs.mkdirSync(shotDir, { recursive: true });

const expectations = [
  ['All Areas', 76],
  ['Within 5 km', 13],
  ['Within 10 km', 33],
  ['Within 15 km', 54],
  ['Within 20 km', 76],
];

let allPass = true;
for (const [label, expected] of expectations) {
  await send('Runtime.evaluate', {
    expression: `(() => { const btn = Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('${label}')); if (btn) btn.click(); })()`,
  });
  await new Promise((r) => setTimeout(r, 250));
  const res = await send('Runtime.evaluate', {
    expression: `document.querySelectorAll('a[href^="/areas-we-cover/"]').length`,
    returnByValue: true,
  });
  const cardCount = Number(res.result.value);
  // Count area cards inside <section> directory (exclude header/footer links)
  const dirRes = await send('Runtime.evaluate', {
    expression: `document.querySelectorAll('main section:nth-of-type(2) a[href^="/areas-we-cover/"]').length`,
    returnByValue: true,
  });
  const dirCount = Number(dirRes.result.value);
  const ok = dirCount === expected;
  if (!ok) allPass = false;
  console.log(`${ok ? 'PASS' : 'FAIL'} Filter "${label}": rendered ${dirCount} area cards (expected ${expected})`);

  if (label === 'All Areas' || label === 'Within 10 km') {
    const shot = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(shotDir, `areas-${label.toLowerCase().replace(/\s+/g, '-')}.png`), Buffer.from(shot.data, 'base64'));
  }
}

// Capture scrolled desktop view showing full radar HUD + cards
await send('Runtime.evaluate', {
  expression: `(() => { const btn = Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('All Areas')); if (btn) btn.click(); window.scrollTo(0, 460); })()`,
});
await new Promise((r) => setTimeout(r, 350));
const scrolledShot = await send('Page.captureScreenshot', { format: 'png' });
fs.writeFileSync(path.join(shotDir, 'areas-radar-cards-desktop.png'), Buffer.from(scrolledShot.data, 'base64'));

// Verify zero horizontal overflow at 390px mobile
await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
await send('Runtime.evaluate', { expression: `window.scrollTo(0, 0)` });
await new Promise((r) => setTimeout(r, 350));
const ovRes = await send('Runtime.evaluate', {
  expression: `document.documentElement.scrollWidth - document.documentElement.clientWidth`,
  returnByValue: true,
});
const mobileOverflow = Number(ovRes.result.value);
if (mobileOverflow > 0) allPass = false;
console.log(`${mobileOverflow <= 0 ? 'PASS' : 'FAIL'} Mobile 390px horizontal overflow: ${mobileOverflow}px`);
await send('Emulation.setDeviceMetricsOverride', { width: 1366, height: 900, deviceScaleFactor: 1, mobile: false });

// Verify detail pages for inner, mid, and outer-ring areas + real HD hero image loading
for (const slug of ['harrogate', 'knaresborough', 'wetherby', 'ripon', 'ilkley']) {
  await send('Page.navigate', { url: `${baseUrl}/areas-we-cover/${slug}` });
  await new Promise((r) => setTimeout(r, 1100));
  const checkRes = await send('Runtime.evaluate', {
    expression: `(() => {
      const h1 = document.querySelector('h1')?.textContent || '';
      const img = document.querySelector('main section img');
      return { h1, src: img?.getAttribute('src') || '', w: img?.naturalWidth || 0, h: img?.naturalHeight || 0 };
    })()`,
    returnByValue: true,
  });
  const { h1, src, w, h } = checkRes.result.value;
  const ok = h1.toLowerCase().includes(slug.replace(/-/g, ' ')) && src.includes(`/images/locations/${slug}.jpg`) && w >= 1000;
  if (!ok) allPass = false;
  console.log(`${ok ? 'PASS' : 'FAIL'} Detail page /areas-we-cover/${slug} -> H1: "${h1}" | img: ${src} (${w}x${h})`);
  if (slug === 'wetherby' || slug === 'ripon') {
    const shot = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(shotDir, `location-detail-${slug}.png`), Buffer.from(shot.data, 'base64'));
  }
}

ws.close();
chrome.kill();
server.close();
if (!allPass) process.exit(1);
console.log('ALL 76 AREAS, ALL 5 RADIUS FILTERS, AND DETAIL PAGES VERIFIED!');
