import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { spawn } from 'node:child_process';
import { createApp } from '../backend/src/server.js';
import { env, PROJECT_ROOT } from '../backend/src/config/env.js';

const app = createApp();
const server = http.createServer(app);
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const baseUrl = `http://127.0.0.1:${server.address().port}`;

let allOk = true;
function check(label, ok, detail = '') {
  console.log(`${ok ? 'PASS' : 'FAIL'} ${label}${detail ? ` — ${detail}` : ''}`);
  if (!ok) allOk = false;
}

// 1. Verify Backend APIs & SQLite persistence
const health = await (await fetch(`${baseUrl}/api/health`)).json();
check('API /api/health', health.database === 'connected', health.database);

const site = await (await fetch(`${baseUrl}/api/site`)).json();
check('API /api/site', site.services.length === 6 && site.publishedLocationCount === 76, `${site.services.length} services, ${site.publishedLocationCount} locations`);

const heroBookRes = await fetch(`${baseUrl}/api/booking-requests`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    full_name: 'Redesign QA Check',
    phone: '07700 900111',
    email: 'redesign.qa@example.co.uk',
    lesson_type: 'Automatic Driving Lessons',
    pickup_location: 'Harrogate HG2',
    source_page: '/ (Hero Quick Form)',
  }),
});
const heroBook = await heroBookRes.json();
check('Hero Quick Booking API -> SQLite', heroBookRes.status === 201 && String(heroBook.reference_code).startsWith('NOV-'), heroBook.reference_code);

// Clean up QA booking row via authenticated admin
const loginRes = await fetch(`${baseUrl}/api/auth/login`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ email: env.adminEmail, password: env.adminPassword }),
});
const cookie = (loginRes.headers.get('set-cookie') || '').split(';')[0];
check('Admin Login Auth', loginRes.status === 200 && cookie.startsWith('novus_admin_session='));
if (heroBook.id) {
  await fetch(`${baseUrl}/api/admin/bookings/${heroBook.id}`, { method: 'DELETE', headers: { Cookie: cookie } });
}

// 2. Headless Chrome CDP visual + overflow verification
const chrome = spawn('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', [
  '--headless=new',
  '--disable-gpu',
  '--no-sandbox',
  '--remote-debugging-port=9235',
  'about:blank',
]);

let wsUrl = '';
for (let i = 0; i < 40; i++) {
  try {
    const list = await (await fetch('http://127.0.0.1:9235/json/list')).json();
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

const shotDir = path.join(PROJECT_ROOT, 'tests', 'screenshots');
fs.mkdirSync(shotDir, { recursive: true });

// Responsive overflow checks on redesigned Homepage
for (const [w, h, mobile] of [
  [360, 800, true],
  [390, 844, true],
  [430, 932, true],
  [768, 1024, false],
  [1366, 900, false],
  [1920, 1080, false],
]) {
  await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: mobile ? 2 : 1, mobile });
  await send('Page.navigate', { url: `${baseUrl}/` });
  await new Promise((r) => setTimeout(r, 1100));
  const ev = await send('Runtime.evaluate', {
    expression: `JSON.stringify({ iw: window.innerWidth, sw: document.documentElement.scrollWidth })`,
    returnByValue: true,
  });
  const m = JSON.parse(ev.result.value);
  check(`Homepage overflow ${w}x${h}`, m.sw <= m.iw, `scrollWidth=${m.sw}px <= innerWidth=${m.iw}px`);
  if (w === 1366 || w === 390) {
    const shot = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(shotDir, `redesign-home-${w}x${h}.png`), Buffer.from(shot.data, 'base64'));
  }
}

// Inner pages visual + H1 checks at desktop 1366x900
await send('Emulation.setDeviceMetricsOverride', { width: 1366, height: 900, deviceScaleFactor: 1, mobile: false });
for (const [route, file] of [
  ['/about', 'redesign-about.png'],
  ['/driving-lessons', 'redesign-lessons.png'],
  ['/areas-we-cover', 'redesign-areas.png'],
  ['/areas-we-cover/knaresborough', 'redesign-knaresborough.png'],
  ['/reviews', 'redesign-reviews.png'],
  ['/contact', 'redesign-contact.png'],
]) {
  await send('Page.navigate', { url: `${baseUrl}${route}` });
  await new Promise((r) => setTimeout(r, 1000));
  const ev = await send('Runtime.evaluate', {
    expression: `JSON.stringify({ h1: document.querySelector('h1')?.textContent || '', sw: document.documentElement.scrollWidth, iw: window.innerWidth })`,
    returnByValue: true,
  });
  const info = JSON.parse(ev.result.value);
  check(`Page ${route}`, Boolean(info.h1) && info.sw <= info.iw, `H1="${info.h1.slice(0, 48)}"`);
  const shot = await send('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync(path.join(shotDir, file), Buffer.from(shot.data, 'base64'));
}

ws.close();
chrome.kill();
server.close();
if (!allOk) process.exit(1);
console.log('ALL REDESIGN VERIFICATIONS PASSED!');
