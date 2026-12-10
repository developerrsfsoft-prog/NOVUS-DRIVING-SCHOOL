import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROJECT_ROOT = path.resolve(__dirname, '..');

const BASE = (process.argv[2] || 'https://novus-driving-school.vercel.app').replace(/\/+$/, '');
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@novusdrivingschool.co.uk';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'NovusAdmin2026!ChangeMe';

let passed = 0;
let failed = 0;
function check(ok, msg) {
  if (ok) {
    passed++;
    console.log(`PASS: ${msg}`);
  } else {
    failed++;
    console.error(`FAIL: ${msg}`);
  }
}

console.log(`=== LIVE VERCEL + TURSO VERIFICATION: ${BASE} ===\n`);

// 1. Health check
const healthRes = await fetch(`${BASE}/api/health`);
const health = await healthRes.json().catch(() => ({}));
check(healthRes.status === 200 && health.database === 'connected' && health.engine === 'turso-libsql',
  `/api/health -> ${healthRes.status} engine=${health.engine} db=${health.database}`);

// 2. Site config & logo
const siteRes = await fetch(`${BASE}/api/site`);
const site = await siteRes.json().catch(() => ({}));
check(siteRes.status === 200 && site.publishedLocationCount === 76 && site.settings?.logo_url === '/images/novus-logo.png',
  `/api/site -> locations=${site.publishedLocationCount}, services=${site.services?.length}, logo=${site.settings?.logo_url}`);

// 3. Locations API
const locRes = await fetch(`${BASE}/api/locations`);
const locData = await locRes.json().catch(() => ({}));
check(locRes.status === 200 && locData.count === 76 && locData.locations?.[0]?.image_url?.startsWith('/images/locations/'),
  `/api/locations -> ${locData.count} areas, sample img=${locData.locations?.[0]?.image_url}`);

// 4. Individual location API
const wethRes = await fetch(`${BASE}/api/locations/wetherby`);
const weth = await wethRes.json().catch(() => ({}));
check(wethRes.status === 200 && weth.content?.image_url === '/images/locations/wetherby.jpg',
  `/api/locations/wetherby -> H1="${weth.content?.h1_heading}", img=${weth.content?.image_url}`);

// 5. Static CDN assets (Logo, HD location images, MP4 hero video)
for (const asset of ['/images/novus-logo.png', '/images/locations/harrogate.jpg', '/images/locations/ripon.jpg', '/videos/novus-hero.mp4']) {
  const r = await fetch(`${BASE}${asset}`, { method: 'HEAD' });
  check(r.status === 200, `CDN Asset ${asset} -> HTTP ${r.status} (${r.headers.get('content-type')})`);
}

// 6. Sitemap & robots.txt
const smRes = await fetch(`${BASE}/sitemap.xml`);
const smText = await smRes.text();
check(smRes.status === 200 && smText.includes('/areas-we-cover/wetherby') && smText.includes('/areas-we-cover/harrogate'),
  `/sitemap.xml -> HTTP ${smRes.status}, length=${smText.length} bytes`);

const rbRes = await fetch(`${BASE}/robots.txt`);
const rbText = await rbRes.text();
check(rbRes.status === 200 && rbText.includes('Sitemap:'), `/robots.txt -> HTTP ${rbRes.status}`);

// 7. Live form submissions (Enquiry + Booking Request) persisted in Turso
const enqRes = await fetch(`${BASE}/api/enquiries`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    full_name: 'Vercel QA Verification',
    email: 'qa-verify@example.com',
    phone: '07700900123',
    interested_service: 'Manual Driving Lessons',
    location: 'Harrogate HG2',
    message: 'Automated deployment verification enquiry (will be cleaned up immediately).',
    source_page: '/contact',
  }),
});
const enqData = await enqRes.json().catch(() => ({}));
check(enqRes.status === 201 && enqData.id > 0, `POST /api/enquiries -> HTTP ${enqRes.status} id=${enqData.id}`);

const bookRes = await fetch(`${BASE}/api/booking-requests`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    full_name: 'Vercel QA Booking',
    phone: '07700900456',
    email: 'qa-booking@example.com',
    lesson_type: 'Automatic Driving Lessons',
    preferred_date: '2026-12-20',
    preferred_time: 'Morning (9:30 AM – 12:30 PM)',
    pickup_location: 'Knaresborough HG5',
    additional_info: 'Automated deployment verification booking (will be cleaned up immediately).',
    source_page: '/book-lessons',
  }),
});
const bookData = await bookRes.json().catch(() => ({}));
check(bookRes.status === 201 && Boolean(bookData.reference_code),
  `POST /api/booking-requests -> HTTP ${bookRes.status} ref=${bookData.reference_code}`);

// 8. Admin Auth Protection (unauthenticated must be 401)
const unauthRes = await fetch(`${BASE}/api/admin/overview`);
check(unauthRes.status === 401, `Unauthenticated GET /api/admin/overview blocked -> HTTP ${unauthRes.status}`);

// 9. Admin Login & Protected CMS Verification
const loginRes = await fetch(`${BASE}/api/auth/login`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ email: ADMIN_EMAIL, password: ADMIN_PASSWORD }),
});
const loginData = await loginRes.json().catch(() => ({}));
const setCookie = loginRes.headers.get('set-cookie') || '';
const cookiePair = setCookie.split(';')[0];
check(loginRes.status === 200 && cookiePair.startsWith('novus_admin_session='),
  `POST /api/auth/login -> HTTP ${loginRes.status}, admin=${loginData.admin?.email}, HttpOnly cookie issued`);

const authHeaders = { Cookie: cookiePair, 'Content-Type': 'application/json' };

const ovRes = await fetch(`${BASE}/api/admin/overview`, { headers: authHeaders });
const ov = await ovRes.json().catch(() => ({}));
check(
  ovRes.status === 200 && ov.stats?.publishedLocations === 76 && ov.stats?.publishedServices === 6 && ov.stats?.totalMedia >= 87,
  `GET /api/admin/overview -> locations=${ov.stats?.publishedLocations}, services=${ov.stats?.publishedServices}, reviews=${ov.stats?.publishedReviews}, media=${ov.stats?.totalMedia}, engine=${ov.system?.engine}`
);

// Verify test enquiry & booking appear in Admin + update status + clean up
const adminEnqRes = await fetch(`${BASE}/api/admin/enquiries`, { headers: authHeaders });
const adminEnqs = await adminEnqRes.json().catch(() => []);
const foundEnq = Array.isArray(adminEnqs) && adminEnqs.find((e) => e.id === enqData.id);
check(Boolean(foundEnq), `Admin Enquiries list contains new Turso submission #${enqData.id}`);

if (enqData.id) {
  const upd = await fetch(`${BASE}/api/admin/enquiries/${enqData.id}`, {
    method: 'PUT',
    headers: authHeaders,
    body: JSON.stringify({ status: 'contacted', internal_notes: 'Verified on Turso' }),
  });
  check(upd.status === 200, `PUT /api/admin/enquiries/${enqData.id} status update -> HTTP ${upd.status}`);
  const del = await fetch(`${BASE}/api/admin/enquiries/${enqData.id}`, { method: 'DELETE', headers: authHeaders });
  check(del.status === 200, `Cleanup test enquiry #${enqData.id} -> HTTP ${del.status}`);
}

const adminBookRes = await fetch(`${BASE}/api/admin/bookings`, { headers: authHeaders });
const adminBooks = await adminBookRes.json().catch(() => []);
const foundBook = Array.isArray(adminBooks) && adminBooks.find((b) => b.id === bookData.id);
check(Boolean(foundBook), `Admin Bookings list contains new Turso submission #${bookData.id} (${bookData.reference_code})`);

if (bookData.id) {
  const upd = await fetch(`${BASE}/api/admin/bookings/${bookData.id}`, {
    method: 'PUT',
    headers: authHeaders,
    body: JSON.stringify({ status: 'contacted', internal_notes: 'Verified on Turso' }),
  });
  check(upd.status === 200, `PUT /api/admin/bookings/${bookData.id} status update -> HTTP ${upd.status}`);
  const del = await fetch(`${BASE}/api/admin/bookings/${bookData.id}`, { method: 'DELETE', headers: authHeaders });
  check(del.status === 200, `Cleanup test booking #${bookData.id} -> HTTP ${del.status}`);
}

// 10. Real Headless Chrome E2E Verification on LIVE Vercel URL (Homepage + Areas + Admin Dashboard UI Login!)
const shotDir = path.join(PROJECT_ROOT, 'tests', 'screenshots');
fs.mkdirSync(shotDir, { recursive: true });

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

// Live Homepage
await send('Page.navigate', { url: `${BASE}/` });
await new Promise((r) => setTimeout(r, 2200));
const homeCheck = await send('Runtime.evaluate', {
  expression: `({
    title: document.title,
    logoW: document.querySelector('header img')?.naturalWidth || 0,
    videoSrc: document.querySelector('video')?.getAttribute('src') || document.querySelector('video source')?.getAttribute('src') || '',
    videoPoster: document.querySelector('video')?.getAttribute('poster') || '',
    h1: document.querySelector('h1')?.textContent?.trim() || ''
  })`,
  returnByValue: true,
});
check(homeCheck.result.value.logoW === 1024 && homeCheck.result.value.videoSrc.includes('novus-hero.mp4'),
  `Live Homepage UI -> logo=${homeCheck.result.value.logoW}px, video=${homeCheck.result.value.videoSrc}`);
const homeShot = await send('Page.captureScreenshot', { format: 'png' });
fs.writeFileSync(path.join(shotDir, 'live-vercel-home.png'), Buffer.from(homeShot.data, 'base64'));
// Release active video stream before navigating same tab
await send('Runtime.evaluate', { expression: `document.querySelectorAll('video').forEach(v => { v.pause(); v.removeAttribute('src'); v.load(); });` });

// Live Areas We Cover (wait cleanly for lazy chunk + /api/locations)
await send('Page.navigate', { url: `${BASE}/areas-we-cover` });
let areasCount = 0;
for (let i = 0; i < 20; i++) {
  await new Promise((r) => setTimeout(r, 400));
  const r = await send('Runtime.evaluate', {
    expression: `document.querySelectorAll('main section:nth-of-type(2) a[href^="/areas-we-cover/"]').length`,
    returnByValue: true,
  });
  areasCount = Number(r.result.value || 0);
  if (areasCount === 76) break;
}
check(areasCount === 76, `Live /areas-we-cover UI -> ${areasCount} area cards rendered`);
const areasShot = await send('Page.captureScreenshot', { format: 'png' });
fs.writeFileSync(path.join(shotDir, 'live-vercel-areas.png'), Buffer.from(areasShot.data, 'base64'));

// Live Admin Dashboard Login UI Flow
await send('Page.navigate', { url: `${BASE}/admin/login` });
for (let i = 0; i < 15; i++) {
  await new Promise((r) => setTimeout(r, 300));
  const hasInput = await send('Runtime.evaluate', {
    expression: `Boolean(document.querySelector('input[type="email"]'))`,
    returnByValue: true,
  });
  if (hasInput.result.value) break;
}
await send('Runtime.evaluate', {
  expression: `(() => {
    const email = document.querySelector('input[type="email"]');
    const pass = document.querySelector('input[type="password"]');
    const setVal = (el, val) => {
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
      setter.call(el, val);
      el.dispatchEvent(new Event('input', { bubbles: true }));
    };
    setVal(email, ${JSON.stringify(ADMIN_EMAIL)});
    setVal(pass, ${JSON.stringify(ADMIN_PASSWORD)});
    document.querySelector('button[type="submit"]').click();
  })()`,
});
let dashCheck = { url: '', text: '' };
for (let i = 0; i < 25; i++) {
  await new Promise((r) => setTimeout(r, 400));
  const r = await send('Runtime.evaluate', {
    expression: `({ url: location.pathname, text: document.body.innerText.slice(0, 1200) })`,
    returnByValue: true,
  });
  dashCheck = r.result.value;
  if (dashCheck.url === '/admin' && dashCheck.text.includes('76')) break;
}
check(dashCheck.url === '/admin' && dashCheck.text.includes('76'),
  `Live Admin Dashboard UI Login -> path=${dashCheck.url} (authenticated & loaded Turso stats!)`);

const dashShot = await send('Page.captureScreenshot', { format: 'png' });
fs.writeFileSync(path.join(shotDir, 'live-vercel-admin-dashboard.png'), Buffer.from(dashShot.data, 'base64'));

ws.close();
chrome.kill();

console.log(`\n=== SUMMARY: ${passed} PASSED, ${failed} FAILED ===`);
if (failed > 0) process.exit(1);
