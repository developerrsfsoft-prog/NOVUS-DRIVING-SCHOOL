import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const ROOT = path.resolve('E:/NOVUS DRIVING SCHOOL');
const DOCS_DIR = path.join(ROOT, 'documentation');
const ASSETS_DIR = path.join(DOCS_DIR, 'mockup-assets');
const SEO_JSON = path.join(ROOT, 'seo', '20km-location-inventory.json');

fs.mkdirSync(DOCS_DIR, { recursive: true });

function imgToDataUri(filePath) {
  const buf = fs.readFileSync(filePath);
  const ext = path.extname(filePath).toLowerCase().replace('.', '');
  const mime = ext === 'jpg' || ext === 'jpeg' ? 'image/jpeg' : 'image/png';
  return `data:${mime};base64,${buf.toString('base64')}`;
}

const heroImg = imgToDataUri(path.join(ASSETS_DIR, 'hero-harrogate-driving.jpg'));
const manualImg = imgToDataUri(path.join(ASSETS_DIR, 'service-manual-yorkshire.jpg'));
const autoImg = imgToDataUri(path.join(ASSETS_DIR, 'service-automatic-roundabout.jpg'));
const inventory = JSON.parse(fs.readFileSync(SEO_JSON, 'utf8'));

// Faithful vector SVG recreation of the verified NOVUS DRIVING SCHOOL logo (#BB0F0D red N, #020A2E navy OVUS + subtitle)
function novusLogoSvg({ darkBg = false, width = 165 } = {}) {
  const primary = darkBg ? '#FFFFFF' : '#020A2E';
  const subColor = darkBg ? '#CBD5E1' : '#020A2E';
  const height = Math.round(width * 0.34);
  return `
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 108" width="${width}" height="${height}" aria-label="Novus Driving School">
    <g transform="skewX(-12) translate(16, 4)">
      <!-- Crimson Red N with stylized angled forward cut -->
      <path d="M6 66 L16 6 L32 6 L50 42 L56 6 L72 6 L62 66 L46 66 L28 30 L22 66 Z" fill="#BB0F0D"/>
      <polygon points="10,20 26,20 24,26 8,26" fill="${darkBg ? '#020A2E' : '#FFFFFF'}" opacity="0.22"/>
      <!-- Midnight Navy O V U S -->
      <text x="74" y="64" font-family="'Plus Jakarta Sans', 'Segoe UI', Arial, sans-serif" font-weight="900" font-size="72" letter-spacing="-1.5" fill="${primary}">OVUS</text>
    </g>
    <text x="160" y="96" text-anchor="middle" font-family="'Plus Jakarta Sans', 'Segoe UI', Arial, sans-serif" font-weight="700" font-size="16.5" letter-spacing="6.8" fill="${subColor}">DRIVING SCHOOL</text>
  </svg>`;
}

// Generate precision SVG 20 km radial map from verified coordinates
function buildRadialMapSvg() {
  const cLat = inventory.centre.lat;
  const cLng = inventory.centre.lng;
  const W = 440;
  const H = 370;
  const cx = W / 2 - 12;
  const cy = H / 2 + 4;
  const scaleKm = 7.8; // pixels per km -> 20 km = 156px radius

  const toXY = (lat, lng) => {
    const dyKm = (lat - cLat) * 111.32;
    const dxKm = (lng - cLng) * (111.32 * Math.cos((cLat * Math.PI) / 180));
    return {
      x: cx + dxKm * scaleKm,
      y: cy - dyKm * scaleKm,
    };
  };

  const featuredNames = [
    'Harrogate', 'Knaresborough', 'Starbeck', 'Bilton', 'Pannal', 'Killinghall',
    'Ripley', 'Spofforth', 'Wetherby', 'Boston Spa', 'Otley', 'Pool-in-Wharfedale',
    'Boroughbridge', 'Ripon', 'Pateley Bridge', 'Green Hammerton', 'Tockwith', 'Ilkley', 'Horsforth'
  ];

  const labelOffsets = {
    'Harrogate': [8, -8],
    'Knaresborough': [8, -4],
    'Starbeck': [7, 10],
    'Bilton': [-36, -6],
    'Pannal': [7, 11],
    'Killinghall': [-52, -4],
    'Ripley': [-38, -5],
    'Spofforth': [7, 4],
    'Wetherby': [7, 4],
    'Boston Spa': [7, 10],
    'Otley': [-34, 12],
    'Pool-in-Wharfedale': [-55, -7],
    'Boroughbridge': [7, 4],
    'Ripon': [8, 4],
    'Pateley Bridge': [-60, -7],
    'Green Hammerton': [7, -4],
    'Tockwith': [7, 11],
    'Ilkley': [-26, -7],
    'Horsforth': [-46, 12],
  };

  const dots = inventory.locations
    .filter((l) => l.eligible)
    .map((l) => {
      const p = toXY(l.lat, l.lng);
      const isTier1 = l.tier === 'primary';
      const isFeatured = featuredNames.includes(l.name);
      const r = isTier1 ? 4.2 : 2.3;
      const fill = isTier1 ? '#BB0F0D' : l.tier === 'secondary' ? '#020A2E' : '#94A3B8';
      let labelSvg = '';
      if (isFeatured) {
        const [ox, oy] = labelOffsets[l.name] || [6, 3];
        labelSvg = `<text x="${(p.x + ox).toFixed(1)}" y="${(p.y + oy).toFixed(1)}" font-size="${isTier1 ? '8.5' : '7.5'}" font-weight="${isTier1 ? '700' : '600'}" fill="${isTier1 ? '#020A2E' : '#475569'}" font-family="Inter, sans-serif">${l.name}</text>`;
      }
      return `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${r}" fill="${fill}" stroke="#FFFFFF" stroke-width="1"/>${labelSvg}`;
    })
    .join('\n');

  // Show direction arrow to York (29.91 km E - Outside 20 km)
  return `
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="100%" height="100%" style="background:#F8FAFC;border-radius:10px;border:1px solid #DCE1EB;">
    <defs>
      <radialGradient id="radFill" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#BB0F0D" stop-opacity="0.12"/>
        <stop offset="50%" stop-color="#020A2E" stop-opacity="0.06"/>
        <stop offset="100%" stop-color="#020A2E" stop-opacity="0.02"/>
      </radialGradient>
    </defs>
    <!-- Grid Crosshairs -->
    <line x1="${cx}" y1="14" x2="${cx}" y2="${H - 14}" stroke="#E2E8F0" stroke-dasharray="3,3"/>
    <line x1="14" y1="${cy}" x2="${W - 14}" y2="${cy}" stroke="#E2E8F0" stroke-dasharray="3,3"/>
    <!-- Concentric 20km / 15km / 10km / 5km rings -->
    <circle cx="${cx}" cy="${cy}" r="${20 * scaleKm}" fill="url(#radFill)" stroke="#BB0F0D" stroke-width="1.6" stroke-dasharray="5,3"/>
    <circle cx="${cx}" cy="${cy}" r="${15 * scaleKm}" fill="none" stroke="#94A3B8" stroke-width="0.9" stroke-dasharray="3,3"/>
    <circle cx="${cx}" cy="${cy}" r="${10 * scaleKm}" fill="none" stroke="#64748B" stroke-width="1" stroke-dasharray="3,3"/>
    <circle cx="${cx}" cy="${cy}" r="${5 * scaleKm}" fill="none" stroke="#020A2E" stroke-width="1.1" stroke-opacity="0.45"/>

    <!-- Ring Labels -->
    <text x="${cx + 4}" y="${cy - 5 * scaleKm + 10}" font-size="7.5" font-weight="700" fill="#020A2E" opacity="0.7" font-family="Inter">5 km</text>
    <text x="${cx + 4}" y="${cy - 10 * scaleKm + 10}" font-size="7.5" font-weight="700" fill="#475569" font-family="Inter">10 km</text>
    <text x="${cx + 4}" y="${cy - 15 * scaleKm + 10}" font-size="7.5" font-weight="700" fill="#64748B" font-family="Inter">15 km</text>
    <text x="${cx + 4}" y="${cy - 20 * scaleKm + 11}" font-size="8" font-weight="800" fill="#BB0F0D" font-family="Inter">20 km LIMIT</text>

    <!-- Compass letters -->
    <text x="${cx}" y="12" text-anchor="middle" font-size="8.5" font-weight="800" fill="#64748B">N</text>
    <text x="${cx}" y="${H - 4}" text-anchor="middle" font-size="8.5" font-weight="800" fill="#64748B">S</text>
    <text x="10" y="${cy + 3}" text-anchor="middle" font-size="8.5" font-weight="800" fill="#64748B">W</text>
    <text x="${W - 10}" y="${cy + 3}" text-anchor="middle" font-size="8.5" font-weight="800" fill="#64748B">E</text>

    <!-- Plotted Eligible Locations -->
    ${dots}

    <!-- HQ Pin -->
    <circle cx="${cx}" cy="${cy}" r="7" fill="#BB0F0D" opacity="0.22"/>
    <circle cx="${cx}" cy="${cy}" r="3.8" fill="#BB0F0D" stroke="#FFFFFF" stroke-width="1.5"/>

    <!-- York Out-of-Radius Indicator -->
    <g transform="translate(${W - 96}, ${cy + 22})">
      <rect x="0" y="0" width="90" height="34" rx="5" fill="#FEF2F2" stroke="#FCA5A5" stroke-width="1"/>
      <text x="6" y="13" font-size="7.5" font-weight="800" fill="#991B1B" font-family="Inter">York (29.9 km E) →</text>
      <text x="6" y="25" font-size="6.8" font-weight="600" fill="#B91C1C" font-family="Inter">Outside 20 km limit</text>
    </g>

    <!-- Legend -->
    <g transform="translate(12, ${H - 36})">
      <rect x="0" y="0" width="164" height="28" rx="5" fill="#FFFFFF" stroke="#DCE1EB"/>
      <circle cx="12" cy="14" r="3.8" fill="#BB0F0D"/><text x="20" y="17" font-size="7.3" font-weight="700" fill="#020A2E">Tier 1 (16)</text>
      <circle cx="72" cy="14" r="2.6" fill="#020A2E"/><text x="79" y="17" font-size="7.3" font-weight="600" fill="#334155">Tier 2 (29)</text>
      <circle cx="128" cy="14" r="2.5" fill="#94A3B8"/><text x="134" y="17" font-size="7.3" font-weight="600" fill="#64748B">T3 (31)</text>
    </g>
  </svg>`;
}

function slideHeader(slideNum, sectionTag, title, subtitle) {
  return `
  <div class="slide-header">
    <div class="sh-left">
      <div class="sh-tag">${sectionTag}</div>
      <div class="sh-title">${title}</div>
      ${subtitle ? `<div class="sh-sub">${subtitle}</div>` : ''}
    </div>
    <div class="sh-right">
      ${novusLogoSvg({ width: 108 })}
      <div class="sh-page">Slide ${String(slideNum).padStart(2, '0')} / 18</div>
    </div>
  </div>`;
}

function browserChrome(url, innerHtml, extraClass = '') {
  return `
  <div class="browser-frame ${extraClass}">
    <div class="browser-bar">
      <div class="b-dots"><span></span><span></span><span></span></div>
      <div class="b-url"><span class="b-lock">🔒</span> ${url}</div>
      <div class="b-tag">DESKTOP 1440px</div>
    </div>
    <div class="browser-body">
      ${innerHtml}
    </div>
  </div>`;
}

function siteNavbar(active = 'Home', compact = false) {
  const items = ['Home', 'About', 'Driving Lessons', 'Areas We Cover', 'Reviews', 'FAQs', 'Contact'];
  return `
  <div class="web-topstrip">
    <span>📍 Leeds Rd, Harrogate HG2 8AY</span>
    <span>⭐ 5.0 Google Rating (7 Verified Reviews)</span>
    <span>📞 07706 900297 &nbsp;·&nbsp; Mon–Sat Open</span>
  </div>
  <div class="web-nav ${compact ? 'compact' : ''}">
    <div class="web-nav-logo">${novusLogoSvg({ width: compact ? 82 : 98 })}</div>
    <div class="web-nav-links">
      ${items.map((it) => `<span class="${it === active ? 'active' : ''}">${it}</span>`).join('')}
    </div>
    <div class="web-nav-cta">
      <span class="btn-outline-sm">Call Now</span>
      <span class="btn-crimson-sm">Book Lessons</span>
    </div>
  </div>`;
}

function siteFooterMini() {
  return `
  <div class="web-footer">
    <div class="wf-col wf-brand">
      ${novusLogoSvg({ darkBg: true, width: 92 })}
      <p>Qualified &amp; experienced manual and automatic driving tuition serving Harrogate, Knaresborough &amp; surrounding Yorkshire communities.</p>
      <div class="wf-badges"><span>5.0★ Google</span><span>Manual &amp; Auto</span></div>
    </div>
    <div class="wf-col">
      <div class="wf-h">Driving Lessons</div>
      <div>Manual Driving Lessons</div>
      <div>Automatic Driving Lessons</div>
      <div>Beginner Driving Lessons</div>
      <div>Refresher Lessons</div>
      <div>Test Preparation (TBC)</div>
    </div>
    <div class="wf-col">
      <div class="wf-h">Popular Areas</div>
      <div>Harrogate (HG1/HG2)</div>
      <div>Knaresborough (HG5)</div>
      <div>Starbeck &amp; Bilton</div>
      <div>Wetherby &amp; Boston Spa</div>
      <div>Ripon, Otley &amp; Boroughbridge</div>
    </div>
    <div class="wf-col">
      <div class="wf-h">Contact &amp; Hours</div>
      <div>📍 Leeds Rd, Harrogate HG2 8AY</div>
      <div>📞 +44 7706 900297 (Call/WhatsApp)</div>
      <div>🕒 Mon–Wed 9:30–18:30 · Thu 9:30–19:00</div>
      <div>🕒 Fri 9:30–17:00 · Sat 9:00–12:30</div>
    </div>
  </div>
  <div class="web-footer-bottom">
    <span>© 2026 Novus Driving School · Harrogate, North Yorkshire</span>
    <span>Privacy Policy · Terms &amp; Conditions · Cookie Policy · Sitemap</span>
  </div>`;
}

const tier1Locs = inventory.locations.filter((l) => l.tier === 'primary');
const excludedLocs = inventory.locations.filter((l) => !l.eligible);

const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<title>Novus Driving School — Website Design Proposal & Local SEO Blueprint</title>
<style>
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Plus+Jakarta+Sans:wght@600;700;800&display=swap');

  @page {
    size: A4 landscape;
    margin: 0;
  }

  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body {
    font-family: 'Inter', 'Segoe UI', system-ui, sans-serif;
    color: #0F172A;
    background: #FFFFFF;
    -webkit-print-color-adjust: exact !important;
    print-color-adjust: exact !important;
  }

  :root {
    --navy: #020A2E;
    --navy-mid: #0F1A47;
    --crimson: #BB0F0D;
    --crimson-dark: #960B0A;
    --amber: #D97706;
    --emerald: #0E7C5B;
    --stone: #F7F8FA;
    --tint: #EEF1F6;
    --border: #DCE1EB;
    --body: #334155;
    --muted: #64748B;
  }

  .slide {
    width: 297mm;
    height: 210mm;
    position: relative;
    overflow: hidden;
    page-break-after: always;
    break-after: page;
    background: #FFFFFF;
    padding: 9mm 11mm 8mm 11mm;
    display: flex;
    flex-direction: column;
  }
  .slide:last-child { page-break-after: auto; break-after: auto; }

  /* SLIDE HEADER */
  .slide-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    padding-bottom: 4.5mm;
    margin-bottom: 4.5mm;
    border-bottom: 1.5px solid var(--border);
    flex-shrink: 0;
  }
  .sh-tag {
    font-size: 7.5pt;
    font-weight: 800;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: var(--crimson);
    margin-bottom: 1.2mm;
  }
  .sh-title {
    font-family: 'Plus Jakarta Sans', sans-serif;
    font-size: 16.5pt;
    font-weight: 800;
    color: var(--navy);
    letter-spacing: -0.02em;
    line-height: 1.15;
  }
  .sh-sub {
    font-size: 8.5pt;
    color: var(--muted);
    margin-top: 1mm;
  }
  .sh-right {
    display: flex;
    align-items: center;
    gap: 10px;
  }
  .sh-page {
    font-size: 7.5pt;
    font-weight: 700;
    color: var(--navy);
    background: var(--tint);
    padding: 4px 9px;
    border-radius: 999px;
    border: 1px solid var(--border);
  }

  /* COVER SLIDE */
  .slide-cover {
    padding: 0;
    background: var(--navy);
    color: #FFFFFF;
    display: grid;
    grid-template-columns: 1.12fr 0.88fr;
  }
  .cover-left {
    padding: 16mm 12mm 14mm 16mm;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    position: relative;
  }
  .cover-logo-card {
    display: inline-flex;
    align-items: center;
    background: #FFFFFF;
    padding: 10px 18px 8px 18px;
    border-radius: 10px;
    box-shadow: 0 12px 30px rgba(0,0,0,0.3);
    width: fit-content;
  }
  .cover-kicker {
    display: inline-flex;
    align-items: center;
    gap: 7px;
    font-size: 8.5pt;
    font-weight: 700;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: #FCA5A5;
    margin-bottom: 10px;
  }
  .cover-kicker::before {
    content: '';
    width: 24px;
    height: 2px;
    background: var(--crimson);
  }
  .cover-h1 {
    font-family: 'Plus Jakarta Sans', sans-serif;
    font-size: 28pt;
    font-weight: 800;
    line-height: 1.09;
    letter-spacing: -0.025em;
    margin-bottom: 12px;
  }
  .cover-h1 span { color: #F87171; }
  .cover-desc {
    font-size: 10.5pt;
    line-height: 1.55;
    color: #CBD5E1;
    max-width: 92%;
    margin-bottom: 18px;
  }
  .cover-pills {
    display: flex;
    flex-wrap: wrap;
    gap: 7px;
    margin-bottom: 18px;
  }
  .cover-pill {
    font-size: 8pt;
    font-weight: 600;
    background: rgba(255,255,255,0.08);
    border: 1px solid rgba(255,255,255,0.18);
    color: #E2E8F0;
    padding: 5px 10px;
    border-radius: 6px;
  }
  .cover-meta {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 10px;
    border-top: 1px solid rgba(255,255,255,0.16);
    padding-top: 12px;
  }
  .cm-lbl { font-size: 7pt; text-transform: uppercase; letter-spacing: 0.1em; color: #94A3B8; margin-bottom: 2px; }
  .cm-val { font-size: 8.5pt; font-weight: 700; color: #FFFFFF; }

  .cover-right {
    position: relative;
    background: #0A133D;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    justify-content: flex-end;
    padding: 12mm;
  }
  .cover-bg-img {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: center;
    opacity: 0.85;
  }
  .cover-grad {
    position: absolute;
    inset: 0;
    background: linear-gradient(180deg, rgba(2,10,46,0.2) 0%, rgba(2,10,46,0.55) 55%, rgba(2,10,46,0.95) 100%);
  }
  .cover-right-stripe {
    position: absolute;
    left: 0;
    top: 0;
    bottom: 0;
    width: 5px;
    background: var(--crimson);
    z-index: 3;
  }
  .cover-card-stack {
    position: relative;
    z-index: 4;
    display: grid;
    gap: 9px;
  }
  .cover-stat-box {
    background: rgba(255,255,255,0.96);
    color: var(--navy);
    border-radius: 10px;
    padding: 11px 14px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    box-shadow: 0 10px 25px rgba(0,0,0,0.28);
  }
  .csb-big { font-family: 'Plus Jakarta Sans', sans-serif; font-size: 16pt; font-weight: 800; color: var(--navy); }
  .csb-sub { font-size: 7.5pt; color: var(--muted); font-weight: 600; }
  .csb-badge { background: #FEF3C7; color: #92400E; font-weight: 800; font-size: 8pt; padding: 4px 9px; border-radius: 999px; }

  /* COMMON GRIDS & CARDS */
  .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; flex: 1; min-height: 0; }
  .grid-2-uneven { display: grid; grid-template-columns: 1.15fr 0.85fr; gap: 14px; flex: 1; min-height: 0; }
  .grid-3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; }
  .grid-4 { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; }

  .card {
    background: #FFFFFF;
    border: 1px solid var(--border);
    border-radius: 9px;
    padding: 11px 13px;
  }
  .card-stone { background: var(--stone); border: 1px solid var(--border); border-radius: 9px; padding: 11px 13px; }
  .card-navy { background: var(--navy); color: #FFFFFF; border-radius: 9px; padding: 11px 13px; }
  .card-alert { background: #FEF2F2; border: 1.5px solid #FCA5A5; border-left: 4px solid var(--crimson); border-radius: 8px; padding: 10px 12px; }
  .card-ok { background: #ECFDF5; border: 1px solid #A7F3D0; border-left: 4px solid var(--emerald); border-radius: 8px; padding: 9px 12px; }

  .sec-h {
    font-family: 'Plus Jakarta Sans', sans-serif;
    font-size: 10pt;
    font-weight: 800;
    color: var(--navy);
    margin-bottom: 6px;
    display: flex;
    align-items: center;
    gap: 6px;
  }

  table.clean-tbl {
    width: 100%;
    border-collapse: collapse;
    font-size: 7.5pt;
  }
  table.clean-tbl th {
    background: var(--navy);
    color: #FFFFFF;
    text-align: left;
    padding: 4.5px 6px;
    font-weight: 700;
    font-size: 7pt;
    letter-spacing: 0.03em;
  }
  table.clean-tbl td {
    padding: 4px 6px;
    border-bottom: 1px solid var(--border);
    color: var(--body);
    vertical-align: top;
  }
  table.clean-tbl tr:nth-child(even) td { background: var(--stone); }

  .pill {
    display: inline-block;
    font-size: 6.5pt;
    font-weight: 700;
    padding: 2px 6px;
    border-radius: 999px;
    white-space: nowrap;
  }
  .pill-green { background: #DCFCE7; color: #166534; }
  .pill-amber { background: #FEF3C7; color: #92400E; }
  .pill-red { background: #FEE2E2; color: #991B1B; }
  .pill-navy { background: #E0E7FF; color: #1E3A8A; }
  .pill-gray { background: #F1F5F9; color: #475569; }

  /* BROWSER MOCKUP CHROME */
  .browser-frame {
    border: 1.5px solid #CBD5E1;
    border-radius: 10px;
    overflow: hidden;
    background: #FFFFFF;
    display: flex;
    flex-direction: column;
    box-shadow: 0 8px 24px rgba(2,10,46,0.08);
    flex: 1;
    min-height: 0;
  }
  .browser-bar {
    height: 22px;
    background: #F1F5F9;
    border-bottom: 1px solid #CBD5E1;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 10px;
    flex-shrink: 0;
  }
  .b-dots { display: flex; gap: 4.5px; }
  .b-dots span { width: 7px; height: 7px; border-radius: 50%; background: #CBD5E1; }
  .b-dots span:nth-child(1) { background: #F87171; }
  .b-dots span:nth-child(2) { background: #FBBF24; }
  .b-dots span:nth-child(3) { background: #34D399; }
  .b-url {
    background: #FFFFFF;
    border: 1px solid #DCE1EB;
    border-radius: 4px;
    padding: 1.5px 12px;
    font-size: 6.8pt;
    color: #475569;
    font-weight: 500;
  }
  .b-tag { font-size: 6pt; font-weight: 800; color: #64748B; letter-spacing: 0.06em; }
  .browser-body {
    flex: 1;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    background: #FFFFFF;
  }

  /* MINI WEB UI COMPONENTS INSIDE MOCKUPS */
  .web-topstrip {
    background: var(--navy);
    color: #E2E8F0;
    font-size: 6.2pt;
    font-weight: 600;
    padding: 3.5px 14px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    flex-shrink: 0;
  }
  .web-nav {
    background: #FFFFFF;
    border-bottom: 1px solid var(--border);
    padding: 6px 14px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    flex-shrink: 0;
  }
  .web-nav.compact { padding: 4px 10px; }
  .web-nav-links {
    display: flex;
    gap: 11px;
    font-size: 6.8pt;
    font-weight: 600;
    color: var(--body);
  }
  .web-nav.compact .web-nav-links { gap: 7px; font-size: 6pt; }
  .web-nav-links .active {
    color: var(--crimson);
    font-weight: 800;
    border-bottom: 1.5px solid var(--crimson);
    padding-bottom: 1px;
  }
  .web-nav-cta { display: flex; gap: 5px; align-items: center; }
  .btn-crimson-sm {
    background: var(--crimson);
    color: #FFFFFF;
    font-size: 6.5pt;
    font-weight: 700;
    padding: 4px 9px;
    border-radius: 5px;
  }
  .btn-outline-sm {
    border: 1px solid var(--navy);
    color: var(--navy);
    font-size: 6.5pt;
    font-weight: 700;
    padding: 3.5px 8px;
    border-radius: 5px;
  }
  .btn-navy-sm {
    background: var(--navy);
    color: #FFFFFF;
    font-size: 6.5pt;
    font-weight: 700;
    padding: 4px 9px;
    border-radius: 5px;
  }

  .web-footer {
    background: var(--navy);
    color: #CBD5E1;
    padding: 9px 14px;
    display: grid;
    grid-template-columns: 1.35fr 1fr 1fr 1.2fr;
    gap: 10px;
    font-size: 6.2pt;
    line-height: 1.55;
    flex-shrink: 0;
  }
  .wf-h { color: #FFFFFF; font-weight: 800; font-size: 6.8pt; margin-bottom: 3px; }
  .wf-brand p { margin-top: 3px; color: #94A3B8; font-size: 5.9pt; line-height: 1.4; }
  .wf-badges { display: flex; gap: 4px; margin-top: 4px; }
  .wf-badges span { background: rgba(255,255,255,0.1); color: #F8FAFC; padding: 1.5px 5px; border-radius: 3px; font-size: 5.6pt; font-weight: 700; }
  .web-footer-bottom {
    background: #01061E;
    color: #64748B;
    font-size: 5.7pt;
    padding: 4px 14px;
    display: flex;
    justify-content: space-between;
    flex-shrink: 0;
  }

  /* PHONE MOCKUP */
  .phone-wrap {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 18px;
    flex: 1;
    align-items: stretch;
    padding: 0 12px;
  }
  .phone-frame {
    border: 6px solid #0F172A;
    border-radius: 24px;
    background: #FFFFFF;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    box-shadow: 0 12px 26px rgba(2,10,46,0.14);
    position: relative;
  }
  .phone-notch {
    height: 14px;
    background: #0F172A;
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 0 12px;
    color: #FFFFFF;
    font-size: 5.8pt;
    font-weight: 700;
    flex-shrink: 0;
  }
  .phone-body { flex: 1; display: flex; flex-direction: column; overflow: hidden; }
  .phone-dock {
    background: var(--navy);
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 4px;
    padding: 5px 6px;
    flex-shrink: 0;
  }
  .phone-dock span {
    text-align: center;
    font-size: 6.2pt;
    font-weight: 700;
    padding: 4px 2px;
    border-radius: 5px;
    color: #FFFFFF;
    background: rgba(255,255,255,0.12);
  }
  .phone-dock span.dock-cta { background: var(--crimson); }

  /* SWATCHES */
  .swatch-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; }
  .swatch { border: 1px solid var(--border); border-radius: 7px; overflow: hidden; background: #FFFFFF; }
  .swatch-color { height: 34px; }
  .swatch-meta { padding: 5px 7px; }
  .swatch-name { font-size: 7.2pt; font-weight: 800; color: var(--navy); }
  .swatch-hex { font-size: 6.5pt; font-family: monospace; color: var(--muted); }

  /* FORM MOCKUP FIELDS */
  .mf-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; }
  .mf-field { display: flex; flex-direction: column; gap: 2px; }
  .mf-field.full { grid-column: 1 / -1; }
  .mf-lbl { font-size: 6pt; font-weight: 700; color: var(--navy); }
  .mf-inp {
    background: #F8FAFC;
    border: 1px solid #CBD5E1;
    border-radius: 4px;
    padding: 4.5px 7px;
    font-size: 6.4pt;
    color: #475569;
  }
  .mf-inp.filled { background: #FFFFFF; border-color: #94A3B8; color: var(--navy); font-weight: 600; }

  /* ADMIN DASHBOARD */
  .admin-shell {
    display: grid;
    grid-template-columns: 138px 1fr;
    flex: 1;
    min-height: 0;
    background: #F1F5F9;
  }
  .admin-side {
    background: var(--navy);
    color: #CBD5E1;
    padding: 8px;
    display: flex;
    flex-direction: column;
    gap: 2.5px;
    font-size: 6.2pt;
  }
  .as-item {
    padding: 3.2px 7px;
    border-radius: 4px;
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  .as-item.active { background: var(--crimson); color: #FFFFFF; font-weight: 700; }
  .as-badge { background: rgba(255,255,255,0.16); padding: 0.5px 4px; border-radius: 999px; font-size: 5.5pt; }
  .admin-main {
    padding: 9px 11px;
    display: flex;
    flex-direction: column;
    gap: 7px;
    overflow: hidden;
  }
  .kpi-row { display: grid; grid-template-columns: repeat(4, 1fr); gap: 7px; }
  .kpi-card {
    background: #FFFFFF;
    border: 1px solid var(--border);
    border-radius: 7px;
    padding: 7px 9px;
  }
  .kpi-lbl { font-size: 6pt; color: var(--muted); font-weight: 700; text-transform: uppercase; }
  .kpi-val { font-family: 'Plus Jakarta Sans', sans-serif; font-size: 13pt; font-weight: 800; color: var(--navy); margin: 1px 0; }
  .kpi-sub { font-size: 5.8pt; color: var(--emerald); font-weight: 700; }

  .anno-strip {
    margin-top: 5px;
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 8px;
    flex-shrink: 0;
  }
  .anno-pill {
    background: var(--stone);
    border: 1px solid var(--border);
    border-left: 3px solid var(--navy);
    border-radius: 5px;
    padding: 4.5px 7px;
    font-size: 6.5pt;
    color: var(--body);
    line-height: 1.3;
  }
  .anno-pill b { color: var(--navy); display: block; font-size: 6.7pt; }

  .review-card {
    background: #FFFFFF;
    border: 1px solid var(--border);
    border-radius: 7px;
    padding: 7px 9px;
  }
  .rc-stars { color: #D97706; font-size: 7.5pt; letter-spacing: 1px; }
  .rc-quote { font-size: 6.3pt; color: var(--body); line-height: 1.4; margin: 3px 0; }
  .rc-author { font-size: 6.4pt; font-weight: 800; color: var(--navy); }
  .rc-reply { margin-top: 4px; padding: 4px 6px; background: #F8FAFC; border-left: 2px solid var(--navy); font-size: 5.8pt; color: #475569; }
</style>
</head>
<body>

<!-- =========================================================
     SLIDE 01: EXECUTIVE COVER PAGE
     ========================================================= -->
<section class="slide slide-cover">
  <div class="cover-left">
    <div class="cover-logo-card">
      ${novusLogoSvg({ width: 175 })}
    </div>

    <div>
      <div class="cover-kicker">Phase 1 · Visual Website Design Proposal</div>
      <h1 class="cover-h1">A Modern, High-Trust Website for <span>Novus Driving School</span></h1>
      <p class="cover-desc">
        Complete visual UI/UX proposal, bespoke brand design system, verified 20 km Local SEO blueprint, and full-stack CMS architecture engineered specifically for Harrogate, Knaresborough &amp; surrounding Yorkshire learners.
      </p>
      <div class="cover-pills">
        <span class="cover-pill">React + TypeScript + Vite</span>
        <span class="cover-pill">Node.js + Express REST API</span>
        <span class="cover-pill">Persistent SQLite Database</span>
        <span class="cover-pill">19-Module Admin Dashboard</span>
        <span class="cover-pill">76 Verified Locations (&le; 20 km)</span>
      </div>
    </div>

    <div class="cover-meta">
      <div>
        <div class="cm-lbl">Verified Business Base</div>
        <div class="cm-val">Leeds Rd, Harrogate HG2 8AY</div>
      </div>
      <div>
        <div class="cm-lbl">Deliverable Scope</div>
        <div class="cm-val">13 Full UI Mockups + SEO Audit</div>
      </div>
      <div>
        <div class="cm-lbl">Project Status</div>
        <div class="cm-val" style="color:#FDE68A;">Awaiting Client Approval</div>
      </div>
    </div>
  </div>

  <div class="cover-right">
    <img src="${heroImg}" class="cover-bg-img" alt="Harrogate Driving Lesson" />
    <div class="cover-grad"></div>
    <div class="cover-right-stripe"></div>
    <div class="cover-card-stack">
      <div class="cover-stat-box">
        <div>
          <div class="csb-big">5.0 ★★★★★</div>
          <div class="csb-sub">Verified Google Maps Rating (7 Reviews)</div>
        </div>
        <span class="csb-badge">100% 5-Star</span>
      </div>
      <div class="cover-stat-box">
        <div>
          <div class="csb-big">Manual &amp; Automatic</div>
          <div class="csb-sub">Renault Captur (Manual) &amp; Vauxhall Corsa (Auto)</div>
        </div>
        <span class="pill pill-navy" style="font-size:7.5pt;padding:4px 9px;">Dual Fleet</span>
      </div>
      <div class="cover-stat-box">
        <div>
          <div class="csb-big">76 Communities &le; 20 km</div>
          <div class="csb-sub">Haversine-verified from 53.9820173, -1.5358488</div>
        </div>
        <span class="pill pill-green" style="font-size:7.5pt;padding:4px 9px;">Local SEO Ready</span>
      </div>
    </div>
  </div>
</section>

<!-- =========================================================
     SLIDE 02: EXECUTIVE SUMMARY & VERIFIED BUSINESS AUDIT
     ========================================================= -->
<section class="slide">
  ${slideHeader(2, 'Phase 1 & 2 · Business Research', 'Verified Business Audit & Key Findings', 'All facts extracted directly from official Google Maps and Facebook profiles — zero invented details.')}

  <div class="grid-2-uneven">
    <div style="display:flex;flex-direction:column;gap:9px;">
      <div class="card">
        <div class="sec-h">📋 Verified Business Profile (Google Maps &amp; Facebook)</div>
        <table class="clean-tbl">
          <thead><tr><th style="width:28%;">Attribute</th><th>Verified Published Data</th><th style="width:18%;">Source</th></tr></thead>
          <tbody>
            <tr><td><b>Business Name</b></td><td>Novus Driving School (<code>NOVUS DRIVING SCHOOL</code> logotype)</td><td>Maps &amp; FB</td></tr>
            <tr><td><b>Address</b></td><td>Leeds Rd, Harrogate HG2 8AY, United Kingdom (Plus Code: <code>XFJ7+RM</code>)</td><td>Google Maps</td></tr>
            <tr><td><b>Coordinates</b></td><td><code>53.9820173, -1.5358488</code> (South-Central Harrogate, A61 corridor)</td><td>Verified</td></tr>
            <tr><td><b>Phone / WhatsApp</b></td><td><b>+44 7706 900297</b> (07706 900297 — active on Phone &amp; WhatsApp)</td><td>Maps &amp; FB</td></tr>
            <tr><td><b>Email / Website</b></td><td><code>jek91272@gmail.com</code> (Facebook) · <b>No website currently listed</b></td><td>Maps &amp; FB</td></tr>
            <tr><td><b>Operating Hours</b></td><td>Mon–Wed 9:30–18:30 · Thu 9:30–19:00 · Fri 9:30–17:00 · Sat 9:00–12:30 · Sun Closed</td><td>Google Maps</td></tr>
            <tr><td><b>Instructor Mentioned</b></td><td><b>Johnny</b> (praised by name across all 5 visible Google reviews)</td><td>Google Reviews</td></tr>
            <tr><td><b>Tuition Vehicles</b></td><td>1) Metallic Orange 5-door <b>Renault Captur</b> (Manual, white roof)<br/>2) White 5-door <b>Vauxhall Corsa</b> (Automatic, black roof)</td><td>Maps &amp; FB Photos</td></tr>
            <tr><td><b>Primary Test Centre</b></td><td><b>Knaresborough Driving Test Centre</b> (St James Business Park, HG5 8QB)</td><td>FB Pass Photos</td></tr>
            <tr><td><b>Social Proof</b></td><td><b>5.0★ Google (7 reviews)</b> · <b>198 Facebook followers</b> · 4 FB reviews · Multiple zero-fault &amp; 1st-time passes</td><td>Maps &amp; FB</td></tr>
          </tbody>
        </table>
      </div>

      <div class="card-stone">
        <div class="sec-h">🎯 Confirmed vs. Proposed Services</div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;font-size:7.3pt;line-height:1.45;">
          <div>
            <b style="color:var(--emerald);">✓ Confirmed on Official Profiles (Publish Ready):</b>
            <ul style="margin-left:14px;margin-top:3px;color:var(--body);">
              <li><b>Manual Driving Lessons</b> (Orange Renault Captur)</li>
              <li><b>Automatic Driving Lessons</b> (White Vauxhall Corsa)</li>
              <li><b>Beginner / New Learner Lessons</b></li>
              <li><b>Refresher Lessons</b> (for experienced licence holders)</li>
            </ul>
          </div>
          <div>
            <b style="color:var(--amber);">? Evidence-Backed (Awaiting Client Confirmation):</b>
            <ul style="margin-left:14px;margin-top:3px;color:var(--body);">
              <li><b>Knaresborough Test Preparation</b> (supported by pass photos)</li>
              <li><b>Nervous Driver Support</b> (supported by Google reviews)</li>
              <li><i>Excluded until confirmed:</i> Intensive, Pass Plus, Motorway, Female Instructor, Advanced, Prices</li>
            </ul>
          </div>
        </div>
      </div>
    </div>

    <div style="display:flex;flex-direction:column;gap:9px;">
      <div class="card-alert">
        <div class="sec-h" style="color:#991B1B;margin-bottom:4px;">⚠️ Critical Geographic Discovery: Harrogate vs. York</div>
        <p style="font-size:7.6pt;color:#7F1D1D;line-height:1.48;">
          While the initial brief listed York-area communities as research examples, independent Haversine verification of the exact business coordinates (<code>53.9820173, -1.5358488</code>) and Google Maps listing proves Novus Driving School is based in <b>Harrogate (HG2 8AY)</b> — <b>29.91 km west of York city centre</b>.
        </p>
        <div style="margin-top:7px;background:#FFFFFF;border:1px solid #FECACA;border-radius:6px;padding:7px 9px;font-size:7.2pt;color:#334155;">
          <b>SEO Recommendation:</b> Anchor all Local SEO pages strictly within the verified <b>20 km radius of Harrogate HG2 8AY</b> (Harrogate, Knaresborough, Wetherby, Ripon, Otley, Boroughbridge, Boston Spa &amp; Nidderdale) to guarantee genuine local relevance and avoid Google doorway penalties.
        </div>
      </div>

      <div class="card">
        <div class="sec-h">💬 Official Facebook Positioning Statement</div>
        <blockquote style="font-size:7.7pt;font-style:italic;color:var(--navy);background:var(--stone);border-left:3px solid var(--crimson);padding:8px 10px;border-radius:0 6px 6px 0;line-height:1.45;">
          “Qualified and experienced Driving School in the Harrogate and Knaresborough area, for manual and automatic driving lessons. New learner drivers to Refresher lessons for experienced drivers.”
        </blockquote>
      </div>

      <div class="card-navy" style="flex:1;display:flex;flex-direction:column;justify-content:space-between;">
        <div>
          <div class="sec-h" style="color:#FFFFFF;">🚀 Commercial Opportunity</div>
          <p style="font-size:7.4pt;color:#CBD5E1;line-height:1.5;">
            Novus already commands a spotless <b>5.0★ Google reputation</b>, two distinctively branded modern vehicles, and strong first-time pass proof at Knaresborough Test Centre — yet currently has <b>no website linked on Google Maps or Facebook</b>. Launching a fast, conversion-focused site with 20 km location pages will capture high-intent local searches across HG1–HG5, LS21–LS23 &amp; YO26/YO51.
          </p>
        </div>
        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-top:8px;">
          <div style="background:rgba(255,255,255,0.09);padding:6px;border-radius:6px;text-align:center;">
            <div style="font-size:11pt;font-weight:800;color:#FFFFFF;">0 → 1</div>
            <div style="font-size:6pt;color:#94A3B8;">First Official Web Presence</div>
          </div>
          <div style="background:rgba(255,255,255,0.09);padding:6px;border-radius:6px;text-align:center;">
            <div style="font-size:11pt;font-weight:800;color:#FCA5A5;">20 km</div>
            <div style="font-size:6pt;color:#94A3B8;">Verified Local SEO Radius</div>
          </div>
          <div style="background:rgba(255,255,255,0.09);padding:6px;border-radius:6px;text-align:center;">
            <div style="font-size:11pt;font-weight:800;color:#6EE7B7;">100%</div>
            <div style="font-size:6pt;color:#94A3B8;">Admin-Editable CMS</div>
          </div>
        </div>
      </div>
    </div>
  </div>
</section>

<!-- =========================================================
     SLIDE 03: BRAND IDENTITY & DESIGN SYSTEM
     ========================================================= -->
<section class="slide">
  ${slideHeader(3, 'Visual Identity & UI Tokens', 'Brand Design System — Built Directly From Novus’s Real Logo', 'Exact hex values sampled from the verified Novus logo, paired with modern geometric typography and authentic Yorkshire photography.')}

  <div class="grid-2">
    <div style="display:flex;flex-direction:column;gap:10px;">
      <div class="card">
        <div class="sec-h">🏷️ Verified Logo Lockups (Light &amp; Dark Surfaces)</div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:4px;">
          <div style="background:#FFFFFF;border:1.5px solid var(--border);border-radius:8px;padding:14px;display:flex;flex-direction:column;align-items:center;gap:5px;">
            ${novusLogoSvg({ width: 155 })}
            <span style="font-size:6.5pt;color:var(--muted);font-weight:600;">Primary Lockup · Pure White Surface</span>
          </div>
          <div style="background:var(--navy);border-radius:8px;padding:14px;display:flex;flex-direction:column;align-items:center;gap:5px;">
            ${novusLogoSvg({ darkBg: true, width: 155 })}
            <span style="font-size:6.5pt;color:#94A3B8;font-weight:600;">Reversed Lockup · Midnight Navy Surface</span>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="sec-h">🎨 Brand Colour Palette (Sampled Exact Values)</div>
        <div class="swatch-grid">
          <div class="swatch"><div class="swatch-color" style="background:#020A2E;"></div><div class="swatch-meta"><div class="swatch-name">Midnight Navy</div><div class="swatch-hex">#020A2E · Logo</div></div></div>
          <div class="swatch"><div class="swatch-color" style="background:#BB0F0D;"></div><div class="swatch-meta"><div class="swatch-name">Novus Crimson</div><div class="swatch-hex">#BB0F0D · CTA / N</div></div></div>
          <div class="swatch"><div class="swatch-color" style="background:#0F1A47;"></div><div class="swatch-meta"><div class="swatch-name">Deep Slate Navy</div><div class="swatch-hex">#0F1A47 · Depth</div></div></div>
          <div class="swatch"><div class="swatch-color" style="background:#D97706;"></div><div class="swatch-meta"><div class="swatch-name">Yorkshire Amber</div><div class="swatch-hex">#D97706 · 5★ / Car</div></div></div>
          <div class="swatch"><div class="swatch-color" style="background:#0E7C5B;"></div><div class="swatch-meta"><div class="swatch-name">Pass Emerald</div><div class="swatch-hex">#0E7C5B · Verified</div></div></div>
          <div class="swatch"><div class="swatch-color" style="background:#F7F8FA;"></div><div class="swatch-meta"><div class="swatch-name">Stray Alabaster</div><div class="swatch-hex">#F7F8FA · Surface</div></div></div>
          <div class="swatch"><div class="swatch-color" style="background:#334155;"></div><div class="swatch-meta"><div class="swatch-name">Slate Charcoal</div><div class="swatch-hex">#334155 · Body</div></div></div>
          <div class="swatch"><div class="swatch-color" style="background:#DCE1EB;"></div><div class="swatch-meta"><div class="swatch-name">Hairline Border</div><div class="swatch-hex">#DCE1EB · UI Line</div></div></div>
        </div>
      </div>

      <div class="card-stone" style="flex:1;">
        <div class="sec-h">🧩 Core Interactive Component Tokens</div>
        <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:8px;">
          <span style="background:var(--crimson);color:#fff;padding:6px 13px;border-radius:6px;font-size:7.5pt;font-weight:700;">Book Driving Lessons →</span>
          <span style="background:var(--navy);color:#fff;padding:6px 13px;border-radius:6px;font-size:7.5pt;font-weight:700;">Explore Services</span>
          <span style="border:1.5px solid var(--navy);color:var(--navy);padding:5px 12px;border-radius:6px;font-size:7.5pt;font-weight:700;">📞 07706 900297</span>
          <span style="background:#DCFCE7;color:#166534;padding:4px 9px;border-radius:999px;font-size:7pt;font-weight:700;">✓ 5.0★ Google Verified</span>
          <span style="background:#FEF3C7;color:#92400E;padding:4px 9px;border-radius:999px;font-size:7pt;font-weight:700;">Knaresborough Test Ready</span>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
          <div class="mf-inp filled" style="font-size:7pt;">Enter Harrogate / HG postcode...</div>
          <div class="mf-inp" style="border-color:var(--emerald);background:#ECFDF5;color:#065F46;font-size:7pt;font-weight:700;">✓ HG5 Knaresborough — Covered (5.3 km)</div>
        </div>
      </div>
    </div>

    <div style="display:flex;flex-direction:column;gap:10px;">
      <div class="card">
        <div class="sec-h">🔤 Typography System (High-Trust Agency Hierarchy)</div>
        <div style="display:grid;gap:7px;">
          <div style="border-bottom:1px solid var(--border);padding-bottom:6px;">
            <span style="font-size:6.5pt;color:var(--crimson);font-weight:800;letter-spacing:0.08em;">DISPLAY H1 · PLUS JAKARTA SANS EXTRA BOLD (44–54px)</span>
            <div style="font-family:'Plus Jakarta Sans',sans-serif;font-size:17pt;font-weight:800;color:var(--navy);letter-spacing:-0.025em;line-height:1.15;">Learn to Drive with Confidence in Harrogate</div>
          </div>
          <div style="border-bottom:1px solid var(--border);padding-bottom:6px;">
            <span style="font-size:6.5pt;color:var(--muted);font-weight:700;">SECTION H2 · PLUS JAKARTA SANS BOLD (28–34px)</span>
            <div style="font-family:'Plus Jakarta Sans',sans-serif;font-size:12pt;font-weight:800;color:var(--navy);">Manual &amp; Automatic Tuition Tailored to Your Pace</div>
          </div>
          <div>
            <span style="font-size:6.5pt;color:var(--muted);font-weight:700;">BODY COPY · INTER REGULAR &amp; MEDIUM (15–17px · 1.65 LINE-HEIGHT)</span>
            <div style="font-size:8pt;color:var(--body);line-height:1.5;">Patient, structured driving tuition from Leeds Road, Harrogate (HG2 8AY) across Knaresborough and surrounding communities. Tabular numerals ensure crisp phone numbers (<code>07706 900297</code>) and distance indicators (<code>5.34 km</code>).</div>
          </div>
        </div>
      </div>

      <div class="card" style="flex:1;display:flex;flex-direction:column;justify-content:space-between;">
        <div class="sec-h">📸 Visual Photography &amp; Fleet Art Direction</div>
        <p style="font-size:7.3pt;color:var(--muted);margin-bottom:6px;">Authentic North Yorkshire daylight photography — replacing generic stock with local sandstone streets, right-hand-drive UK tuition vehicles, and calm learner-instructor trust. Original client car &amp; pass photos will be integrated upon approval.</p>
        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;flex:1;">
          <div style="display:flex;flex-direction:column;gap:4px;">
            <img src="${heroImg}" style="width:100%;height:78px;object-fit:cover;border-radius:6px;border:1px solid var(--border);"/>
            <div style="font-size:6.5pt;font-weight:700;color:var(--navy);">Hero Editorial</div>
            <div style="font-size:6pt;color:var(--muted);">Warm Harrogate avenue, confident RHD learner &amp; calm coaching.</div>
          </div>
          <div style="display:flex;flex-direction:column;gap:4px;">
            <img src="${manualImg}" style="width:100%;height:78px;object-fit:cover;border-radius:6px;border:1px solid var(--border);"/>
            <div style="font-size:6.5pt;font-weight:700;color:var(--navy);">Manual Fleet Theme</div>
            <div style="font-size:6pt;color:var(--muted);">Metallic orange crossover echoing Novus’s Renault Captur.</div>
          </div>
          <div style="display:flex;flex-direction:column;gap:4px;">
            <img src="${autoImg}" style="width:100%;height:78px;object-fit:cover;border-radius:6px;border:1px solid var(--border);"/>
            <div style="font-size:6.5pt;font-weight:700;color:var(--navy);">Automatic Fleet Theme</div>
            <div style="font-size:6pt;color:var(--muted);">White &amp; black-roof hatchback echoing Novus’s Vauxhall Corsa.</div>
          </div>
        </div>
      </div>
    </div>
  </div>
</section>

<!-- =========================================================
     SLIDE 04: SITEMAP & TECHNICAL ARCHITECTURE
     ========================================================= -->
<section class="slide">
  ${slideHeader(4, 'Information Architecture & Stack', 'Complete Sitemap & Full-Stack Technical Blueprint', 'Structured for maximum conversion, effortless admin editing, and strict compliance with the React + Node.js + SQLite stack.')}

  <div style="display:flex;flex-direction:column;gap:10px;flex:1;">
    <!-- Visual Sitemap Tree -->
    <div class="card-stone" style="padding:10px 12px;">
      <div class="sec-h" style="margin-bottom:7px;">🗺️ Proposed Website Sitemap &amp; URL Architecture</div>
      <div style="display:flex;flex-direction:column;align-items:center;gap:8px;">
        <div style="background:var(--navy);color:#FFFFFF;padding:5px 22px;border-radius:6px;font-size:8pt;font-weight:800;letter-spacing:0.02em;">
          🏠 Homepage (<code>/</code>) — Novus Driving School Harrogate &amp; Knaresborough
        </div>
        <div style="display:grid;grid-template-columns:repeat(5,1fr);gap:8px;width:100%;">
          <div class="card" style="padding:7px 9px;border-top:3px solid var(--navy);">
            <div style="font-size:7.5pt;font-weight:800;color:var(--navy);margin-bottom:4px;">Core Pages (6)</div>
            <div style="font-size:6.7pt;line-height:1.55;color:var(--body);">
              • <code>/about/</code><br/>
              • <code>/reviews/</code><br/>
              • <code>/faqs/</code><br/>
              • <code>/contact/</code><br/>
              • <code>/book-lessons/</code><br/>
              • <code>/get-a-quote/</code>
            </div>
          </div>
          <div class="card" style="padding:7px 9px;border-top:3px solid var(--crimson);">
            <div style="font-size:7.5pt;font-weight:800;color:var(--crimson);margin-bottom:4px;">Services Hub &amp; Pages</div>
            <div style="font-size:6.7pt;line-height:1.55;color:var(--body);">
              • <code>/driving-lessons/</code><br/>
              • <b>Manual Lessons</b> ✓<br/>
              • <b>Automatic Lessons</b> ✓<br/>
              • <b>Beginner Lessons</b> ✓<br/>
              • <b>Refresher Lessons</b> ✓<br/>
              • Nervous / Test Prep <i>(TBC)</i>
            </div>
          </div>
          <div class="card" style="padding:7px 9px;border-top:3px solid var(--emerald);">
            <div style="font-size:7.5pt;font-weight:800;color:var(--emerald);margin-bottom:4px;">20 km Location SEO</div>
            <div style="font-size:6.7pt;line-height:1.55;color:var(--body);">
              • <code>/areas-we-cover/</code><br/>
              • <b>16 Tier 1 Priority Pages</b><br/>
              • <b>29 Tier 2 Village Pages</b><br/>
              • 31 Tier 3 Draft Queue<br/>
              • Dynamic XML Sitemap<br/>
              • Proximity Cross-Linking
            </div>
          </div>
          <div class="card" style="padding:7px 9px;border-top:3px solid #64748B;">
            <div style="font-size:7.5pt;font-weight:800;color:#334155;margin-bottom:4px;">Trust &amp; Legal (4)</div>
            <div style="font-size:6.7pt;line-height:1.55;color:var(--body);">
              • <code>/privacy-policy/</code><br/>
              • <code>/terms-and-conditions/</code><br/>
              • <code>/cookie-policy/</code><br/>
              • Custom Branded <code>404</code><br/>
              • <code>/robots.txt</code> &amp; Redirects
            </div>
          </div>
          <div class="card" style="padding:7px 9px;border-top:3px solid var(--amber);background:#FFFBEB;">
            <div style="font-size:7.5pt;font-weight:800;color:#92400E;margin-bottom:4px;">Admin CMS (<code>/admin</code>)</div>
            <div style="font-size:6.7pt;line-height:1.55;color:#78350F;">
              • 19 Modular Panels<br/>
              • Services &amp; Locations CRUD<br/>
              • Enquiries &amp; Bookings<br/>
              • Reviews, FAQs &amp; Media<br/>
              • SEO, Redirects &amp; Backups
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Tech Architecture Row -->
    <div class="grid-3" style="flex:1;">
      <div class="card" style="display:flex;flex-direction:column;justify-content:space-between;">
        <div>
          <div class="sec-h">⚛️ Frontend Application</div>
          <div style="font-size:7.2pt;color:var(--body);line-height:1.5;">
            <b>React 19 + TypeScript + Vite + React Router</b><br/>
            • Responsive mobile-first CSS/Tailwind architecture<br/>
            • Route-level code splitting &amp; lazy-loaded WebP media<br/>
            • Dynamic per-route SEO head manager (Title, Meta, Canonical, Open Graph, JSON-LD)<br/>
            • Accessible WCAG AA forms with real-time client validation
          </div>
        </div>
        <div style="font-size:6.5pt;font-weight:700;color:var(--navy);background:var(--tint);padding:4px 8px;border-radius:4px;">Local Dev: <code>http://localhost:5173</code></div>
      </div>

      <div class="card" style="display:flex;flex-direction:column;justify-content:space-between;">
        <div>
          <div class="sec-h">🛡️ Node.js &amp; Express API</div>
          <div style="font-size:7.2pt;color:var(--body);line-height:1.5;">
            <b>Node.js + Express.js REST Architecture</b><br/>
            • Strict Zod/Joi server-side validation &amp; HTML sanitisation<br/>
            • Bcrypt/Argon2 admin password hashing + HTTP-only secure cookies<br/>
            • Helmet security headers, rate limiting, honeypot spam defence &amp; CSRF protection<br/>
            • Validated image uploads &amp; dynamic <code>/sitemap.xml</code> generation
          </div>
        </div>
        <div style="font-size:6.5pt;font-weight:700;color:var(--navy);background:var(--tint);padding:4px 8px;border-radius:4px;">Local API: <code>http://localhost:5000/api</code></div>
      </div>

      <div class="card" style="display:flex;flex-direction:column;justify-content:space-between;">
        <div>
          <div class="sec-h">🗄️ Relational SQLite Database</div>
          <div style="font-size:7.2pt;color:var(--body);line-height:1.5;">
            <b>Persistent <code>better-sqlite3</code> (WAL Mode)</b><br/>
            • 15 normalised tables: <code>admins</code>, <code>website_settings</code>, <code>pages</code>, <code>services</code>, <code>locations</code>, <code>location_pages</code>, <code>reviews</code>, <code>faqs</code>, <code>enquiries</code>, <code>booking_requests</code>, <code>media</code>, <code>seo_metadata</code>, <code>redirects</code>, <code>audit_logs</code><br/>
            • Foreign keys, unique slugs, prepared statements &amp; versioned migrations
          </div>
        </div>
        <div style="font-size:6.5pt;font-weight:700;color:var(--emerald);background:#ECFDF5;padding:4px 8px;border-radius:4px;">One-Click Backup &amp; Verified Restore Scripts</div>
      </div>
    </div>
  </div>
</section>

<!-- =========================================================
     SLIDE 05: 20 KM LOCAL SEO STRATEGY & HAVERSINE AUDIT
     ========================================================= -->
<section class="slide">
  ${slideHeader(5, 'Local SEO Strategy · 20 km Haversine Audit', 'Verified 20 km Geographic Radius from Leeds Rd, Harrogate', '90 Yorkshire settlements independently audited using IUGG Haversine straight-line distance from 53.9820173, -1.5358488.')}

  <div style="display:grid;grid-template-columns:1.05fr 1fr;gap:12px;flex:1;min-height:0;">
    <div style="display:flex;flex-direction:column;gap:7px;">
      <div style="flex:1;min-height:0;">
        ${buildRadialMapSvg()}
      </div>
      <div class="card-ok" style="padding:7px 10px;">
        <div style="font-size:7pt;font-weight:800;color:#065F46;">Anti-Doorway Unique Content Guarantee</div>
        <div style="font-size:6.6pt;color:#047857;line-height:1.38;margin-top:2px;">
          Every approved location page features unique local road guidance (e.g., Knaresborough’s St James Business Park &amp; Halfpenny Lane mini-roundabouts, Wetherby’s A1(M) slip roads, Harrogate’s Empress Roundabout), authentic Leeds Rd HG2 HQ disclosure (no fake local offices), local FAQs, and <code>DrivingSchool</code> JSON-LD schema.
        </div>
      </div>
    </div>

    <div style="display:flex;flex-direction:column;gap:8px;min-height:0;">
      <div class="card" style="padding:8px 10px;">
        <div class="sec-h" style="margin-bottom:4px;">✅ Tier 1 Priority Launch Locations (16 Verified &le; 20 km)</div>
        <table class="clean-tbl" style="font-size:6.6pt;">
          <thead><tr><th>Location</th><th>Type</th><th>Postcode</th><th>Dist (km)</th><th>Dir</th><th>Primary SEO Keyword</th></tr></thead>
          <tbody>
            ${tier1Locs.slice(0, 12).map((l) => `<tr><td><b>${l.name}</b></td><td>${l.type}</td><td>${l.postcode}</td><td><b>${l.distKm.toFixed(2)}</b></td><td>${l.direction}</td><td>${l.mainKeyword}</td></tr>`).join('')}
            <tr><td colspan="6" style="background:#EFF6FF;color:#1E3A8A;font-weight:700;">+ 4 more Tier 1 towns: Otley (13.40 km SW), Boston Spa (14.51 km SE), Boroughbridge (15.49 km NE), Ripon (17.11 km N) · + 29 Tier 2 &amp; 31 Tier 3 in <code>seo/20km-location-inventory.csv</code></td></tr>
          </tbody>
        </table>
      </div>

      <div class="card" style="padding:8px 10px;border-color:#FCA5A5;">
        <div class="sec-h" style="color:#991B1B;margin-bottom:4px;">🚫 Excluded Brief Examples (&gt; 20.0 km Straight-Line)</div>
        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:4px;font-size:6.4pt;">
          ${excludedLocs.slice(0, 9).map((l) => `<div style="background:#FEF2F2;padding:3px 5px;border-radius:4px;color:#991B1B;"><b>${l.name}</b>: ${l.distKm.toFixed(1)} km ${l.direction}</div>`).join('')}
        </div>
        <div style="font-size:6.3pt;color:#7F1D1D;margin-top:4px;">
          Also excluded: <b>Heworth</b> (31.4 km), <b>Huntington</b> (31.2 km), <b>Heslington</b> (32.3 km), <b>Osbaldwick</b> (33.0 km), <b>Strensall</b> (33.4 km). Full 90-row CSV saved in <code>E:\NOVUS DRIVING SCHOOL\seo\</code>.
        </div>
      </div>
    </div>
  </div>
</section>

<!-- =========================================================
     SLIDE 06: MOCKUP 1 — HOMEPAGE FULL DESKTOP (TOP HALF)
     ========================================================= -->
<section class="slide">
  ${slideHeader(6, 'Visual Mockup 01 of 13 · Desktop Homepage (Above-the-Fold & Core Services)', 'Homepage — Desktop Hero, Dual Fleet & Core Services', 'Designed for immediate Harrogate/Knaresborough trust, high-contrast calls to action, and zero generic template clutter.')}

  ${browserChrome('https://novusdrivingschool.co.uk/', `
    ${siteNavbar('Home')}
    <!-- Hero Section -->
    <div style="display:grid;grid-template-columns:1.08fr 0.92fr;background:linear-gradient(135deg,#020A2E 0%,#0E1A4A 100%);color:#FFFFFF;padding:15px 18px;gap:16px;align-items:center;">
      <div>
        <div style="display:inline-flex;align-items:center;gap:6px;background:rgba(255,255,255,0.1);border:1px solid rgba(255,255,255,0.2);padding:3px 9px;border-radius:999px;font-size:6.3pt;font-weight:700;color:#FDE68A;margin-bottom:7px;">
          ★★★★★ 5.0 Rated Driving School · Harrogate &amp; Knaresborough
        </div>
        <h2 style="font-family:'Plus Jakarta Sans',sans-serif;font-size:18pt;font-weight:800;line-height:1.12;letter-spacing:-0.02em;margin-bottom:7px;">
          Learn to Drive with Calm, Confident <span style="color:#FCA5A5;">Manual &amp; Automatic</span> Tuition
        </h2>
        <p style="font-size:7.4pt;color:#CBD5E1;line-height:1.5;margin-bottom:10px;">
          Qualified, patient driving lessons based on Leeds Road, Harrogate (HG2 8AY). Helping new learners and returning drivers master Harrogate &amp; Knaresborough roads safely — at your pace.
        </p>
        <div style="display:flex;gap:8px;align-items:center;margin-bottom:10px;">
          <span style="background:var(--crimson);color:#fff;padding:6.5px 14px;border-radius:6px;font-size:7.3pt;font-weight:800;">Book Your First Lesson →</span>
          <span style="background:rgba(255,255,255,0.12);border:1px solid rgba(255,255,255,0.28);color:#fff;padding:6px 12px;border-radius:6px;font-size:7.2pt;font-weight:700;">📞 Call / WhatsApp 07706 900297</span>
        </div>
        <div style="display:flex;gap:14px;font-size:6.3pt;color:#E2E8F0;font-weight:600;">
          <span>✓ Manual &amp; Automatic Cars</span>
          <span>✓ Knaresborough Test Prep</span>
          <span>✓ Patient, Adaptive Coaching</span>
        </div>
      </div>

      <div style="position:relative;">
        <img src="${heroImg}" style="width:100%;height:142px;object-fit:cover;border-radius:10px;border:2px solid rgba(255,255,255,0.18);"/>
        <div style="position:absolute;bottom:8px;left:8px;background:rgba(255,255,255,0.96);color:var(--navy);padding:5px 9px;border-radius:7px;box-shadow:0 6px 16px rgba(0,0,0,0.25);display:flex;align-items:center;gap:7px;">
          <div style="font-size:10pt;font-weight:800;color:var(--amber);">5.0★</div>
          <div style="line-height:1.2;"><div style="font-size:6.5pt;font-weight:800;">Verified Google Reviews</div><div style="font-size:5.7pt;color:var(--muted);">7 five-star passes in Harrogate</div></div>
        </div>
      </div>
    </div>

    <!-- Trust Metrics Bar -->
    <div style="background:#F8FAFC;border-bottom:1px solid var(--border);padding:6px 18px;display:grid;grid-template-columns:repeat(4,1fr);gap:10px;text-align:center;">
      <div><b style="font-size:8pt;color:var(--navy);">Dual-Control Fleet</b><div style="font-size:6pt;color:var(--muted);">Renault Captur (Manual) &amp; Corsa (Auto)</div></div>
      <div><b style="font-size:8pt;color:var(--navy);">Local Test Expertise</b><div style="font-size:6pt;color:var(--muted);">Knaresborough Driving Test Centre</div></div>
      <div><b style="font-size:8pt;color:var(--navy);">Zero-Fault Passes</b><div style="font-size:6pt;color:var(--muted);">Proven first-time pass results</div></div>
      <div><b style="font-size:8pt;color:var(--navy);">Mon–Sat Flexible Hours</b><div style="font-size:6pt;color:var(--muted);">Early mornings &amp; Thu evenings to 7 PM</div></div>
    </div>

    <!-- Services & Fleet Strip -->
    <div style="padding:11px 18px;flex:1;display:flex;flex-direction:column;justify-content:space-between;">
      <div style="display:flex;justify-content:space-between;align-items:flex-end;margin-bottom:7px;">
        <div>
          <div style="font-size:6pt;font-weight:800;color:var(--crimson);letter-spacing:0.1em;text-transform:uppercase;">DRIVING TUITION IN HARROGATE &amp; KNARESBOROUGH</div>
          <div style="font-family:'Plus Jakarta Sans',sans-serif;font-size:11.5pt;font-weight:800;color:var(--navy);">Choose the Right Driving Lesson Pathway</div>
        </div>
        <span style="font-size:6.6pt;font-weight:700;color:var(--crimson);">View All Lessons →</span>
      </div>
      <div class="grid-4">
        <div class="card" style="padding:7px;border-top:2.5px solid #EA580C;">
          <img src="${manualImg}" style="width:100%;height:54px;object-fit:cover;border-radius:5px;margin-bottom:5px;"/>
          <div style="font-size:7.4pt;font-weight:800;color:var(--navy);">Manual Driving Lessons</div>
          <p style="font-size:6pt;color:var(--muted);line-height:1.35;margin:3px 0 5px;">Learn full gear &amp; clutch control in our modern orange Renault Captur manual.</p>
          <span style="font-size:6.2pt;font-weight:800;color:var(--crimson);">Explore Manual →</span>
        </div>
        <div class="card" style="padding:7px;border-top:2.5px solid var(--navy);">
          <img src="${autoImg}" style="width:100%;height:54px;object-fit:cover;border-radius:5px;margin-bottom:5px;"/>
          <div style="font-size:7.4pt;font-weight:800;color:var(--navy);">Automatic Lessons</div>
          <p style="font-size:6pt;color:var(--muted);line-height:1.35;margin:3px 0 5px;">Smooth, stress-free tuition in our modern white/black Vauxhall Corsa automatic.</p>
          <span style="font-size:6.2pt;font-weight:800;color:var(--crimson);">Explore Automatic →</span>
        </div>
        <div class="card" style="padding:7px;border-top:2.5px solid var(--emerald);">
          <div style="height:54px;background:linear-gradient(135deg,#ECFDF5,#D1FAE5);border-radius:5px;margin-bottom:5px;display:flex;align-items:center;justify-content:center;font-size:16pt;">🚦</div>
          <div style="font-size:7.4pt;font-weight:800;color:var(--navy);">New Learner Drivers</div>
          <p style="font-size:6pt;color:var(--muted);line-height:1.35;margin:3px 0 5px;">Step-by-step beginner foundation starting on quiet Harrogate residential streets.</p>
          <span style="font-size:6.2pt;font-weight:800;color:var(--crimson);">Start Learning →</span>
        </div>
        <div class="card" style="padding:7px;border-top:2.5px solid var(--amber);">
          <div style="height:54px;background:linear-gradient(135deg,#FFFBEB,#FEF3C7);border-radius:5px;margin-bottom:5px;display:flex;align-items:center;justify-content:center;font-size:16pt;">🛣️</div>
          <div style="font-size:7.4pt;font-weight:800;color:var(--navy);">Refresher Lessons</div>
          <p style="font-size:6pt;color:var(--muted);line-height:1.35;margin:3px 0 5px;">Rebuild motorway, roundabout, and parking confidence for full licence holders.</p>
          <span style="font-size:6.2pt;font-weight:800;color:var(--crimson);">Book Refresher →</span>
        </div>
      </div>
    </div>
  `)}

  <div class="anno-strip">
    <div class="anno-pill"><b>1. Immediate Brand Authority</b>Exact Novus logo, #020A2E navy &amp; #BB0F0D crimson CTA hierarchy.</div>
    <div class="anno-pill"><b>2. Dual Conversion Actions</b>Book Online + Tap-to-Call/WhatsApp visible without scrolling.</div>
    <div class="anno-pill"><b>3. Verified Fleet Visuals</b>Highlights real Manual Captur &amp; Automatic Corsa options.</div>
    <div class="anno-pill"><b>4. Verified Proof First</b>Real 5.0★ Google rating anchors trust above the fold.</div>
  </div>
</section>

<!-- =========================================================
     SLIDE 07: MOCKUP 1 (CONT.) — HOMEPAGE LOWER DESKTOP
     ========================================================= -->
<section class="slide">
  ${slideHeader(7, 'Visual Mockup 01 (Continued) · Desktop Homepage Lower Sections', 'Homepage — Knaresborough Test Focus, 20 km Area Finder, Reviews & Footer', 'Lower page architecture converts local search visitors with hyper-local proof, verified reviews, and clean SEO internal linking.')}

  ${browserChrome('https://novusdrivingschool.co.uk/ (Lower Sections)', `
    <!-- Knaresborough Test Centre + 20km Areas Banner -->
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;padding:11px 16px;background:var(--stone);border-bottom:1px solid var(--border);">
      <div style="background:var(--navy);color:#FFFFFF;border-radius:9px;padding:11px 13px;display:flex;flex-direction:column;justify-content:space-between;">
        <div>
          <span style="font-size:6pt;font-weight:800;color:#FCA5A5;letter-spacing:0.1em;">LOCAL TEST CENTRE MASTERY</span>
          <div style="font-family:'Plus Jakarta Sans',sans-serif;font-size:10.5pt;font-weight:800;margin:3px 0;">Preparing for Knaresborough Driving Test Centre</div>
          <p style="font-size:6.5pt;color:#CBD5E1;line-height:1.45;">
            Practise the exact road challenges tested from St James Business Park (HG5 8QB) — including Halfpenny Lane mini-roundabouts, A658 bypass junctions, and rural speed transitions.
          </p>
        </div>
        <div style="display:flex;gap:8px;margin-top:8px;align-items:center;">
          <span class="btn-crimson-sm">Explore Test Prep →</span>
          <span style="font-size:6pt;color:#6EE7B7;font-weight:700;">✓ Proven Zero-Fault Passes</span>
        </div>
      </div>

      <div style="background:#FFFFFF;border:1px solid var(--border);border-radius:9px;padding:11px 13px;display:flex;flex-direction:column;justify-content:space-between;">
        <div>
          <span style="font-size:6pt;font-weight:800;color:var(--crimson);letter-spacing:0.1em;">20 KM LOCAL COVERAGE FROM LEEDS RD HG2</span>
          <div style="font-family:'Plus Jakarta Sans',sans-serif;font-size:10.5pt;font-weight:800;color:var(--navy);margin:3px 0;">Check If We Cover Your Postcode</div>
          <div style="display:flex;gap:5px;margin:6px 0;">
            <div class="mf-inp filled" style="flex:1;font-size:6.5pt;">e.g. HG1, HG2, HG3, HG5, LS22...</div>
            <span class="btn-navy-sm">Check Area</span>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:4px;">
            ${['Harrogate', 'Knaresborough', 'Starbeck', 'Bilton', 'Pannal', 'Killinghall', 'Wetherby', 'Ripon', 'Otley', 'Boroughbridge'].map((c) => `<span style="background:var(--tint);color:var(--navy);font-size:6pt;font-weight:700;padding:2.5px 6px;border-radius:4px;">${c}</span>`).join('')}
          </div>
        </div>
      </div>
    </div>

    <!-- Verified Reviews Section -->
    <div style="padding:10px 16px;flex:1;">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:7px;">
        <div>
          <span style="font-size:6pt;font-weight:800;color:var(--crimson);letter-spacing:0.1em;">GENUINE STUDENT FEEDBACK</span>
          <div style="font-family:'Plus Jakarta Sans',sans-serif;font-size:10.5pt;font-weight:800;color:var(--navy);">Rated 5.0 / 5.0 on Google Maps</div>
        </div>
        <span class="btn-outline-sm">Read All Verified Reviews →</span>
      </div>
      <div class="grid-3">
        <div class="review-card">
          <div class="rc-stars">★★★★★ <span style="color:var(--muted);font-size:5.8pt;">Google · Recent</span></div>
          <p class="rc-quote">“Really patient and a great teacher. Johnny gave me clear feedback after each lesson and helped me feel more confident driving. I’d highly recommend him!”</p>
          <div class="rc-author">Harry Young</div>
        </div>
        <div class="review-card">
          <div class="rc-stars">★★★★★ <span style="color:var(--muted);font-size:5.8pt;">Google · Verified</span></div>
          <p class="rc-quote">“The best driving instructor!! Passed first time theory &amp; practical, very patient and a great teacher, highly recommend!”</p>
          <div class="rc-author">Neve Reah</div>
        </div>
        <div class="review-card">
          <div class="rc-stars">★★★★★ <span style="color:var(--muted);font-size:5.8pt;">Google · Verified</span></div>
          <p class="rc-quote">“After over 10 years of doubt, stress and anxiety, I had convinced myself I would never be able to drive. Johnny changed all of that…”</p>
          <div class="rc-author">Jak Katterfield</div>
        </div>
      </div>
    </div>

    <!-- Pre-Footer CTA Band -->
    <div style="background:var(--crimson);color:#FFFFFF;padding:8px 16px;display:flex;justify-content:space-between;align-items:center;flex-shrink:0;">
      <div>
        <div style="font-family:'Plus Jakarta Sans',sans-serif;font-size:9.5pt;font-weight:800;">Ready to Start Driving in Harrogate or Knaresborough?</div>
        <div style="font-size:6.4pt;color:#FEE2E2;">Request your manual or automatic driving lesson slot online or message us on WhatsApp.</div>
      </div>
      <div style="display:flex;gap:7px;">
        <span style="background:#FFFFFF;color:var(--crimson);font-size:6.8pt;font-weight:800;padding:5px 11px;border-radius:5px;">Request a Booking →</span>
        <span style="border:1px solid rgba(255,255,255,0.6);color:#FFFFFF;font-size:6.8pt;font-weight:700;padding:4.5px 10px;border-radius:5px;">WhatsApp 07706 900297</span>
      </div>
    </div>

    ${siteFooterMini()}
  `)}
</section>

<!-- =========================================================
     SLIDE 08: MOCKUP 2 — HOMEPAGE MOBILE DESIGN (390px)
     ========================================================= -->
<section class="slide">
  ${slideHeader(8, 'Visual Mockup 02 of 13 · Mobile-First Experience (390px Viewport)', 'Homepage — Responsive Mobile Design & Sticky Conversion Dock', 'Engineered specifically for thumb-friendly mobile booking (360px / 390px / 430px) — never a cramped desktop shrink.')}

  <div class="phone-wrap">
    <!-- PHONE 1: Hero & Above the Fold -->
    <div class="phone-frame">
      <div class="phone-notch"><span>9:41</span><span>390px · Hero</span><span>5G ▮▮▮</span></div>
      <div class="phone-body">
        <div style="padding:6px 10px;display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid var(--border);">
          ${novusLogoSvg({ width: 78 })}
          <div style="display:flex;gap:5px;align-items:center;">
            <span style="background:#FEE2E2;color:var(--crimson);font-size:6.5pt;font-weight:800;padding:3px 7px;border-radius:4px;">📞 Call</span>
            <span style="border:1px solid var(--border);padding:2.5px 6px;border-radius:4px;font-size:8pt;color:var(--navy);">☰</span>
          </div>
        </div>
        <div style="background:var(--navy);color:#fff;padding:10px 11px;">
          <div style="font-size:5.8pt;color:#FDE68A;font-weight:800;margin-bottom:4px;">★★★★★ 5.0 GOOGLE · HARROGATE HG2</div>
          <div style="font-family:'Plus Jakarta Sans',sans-serif;font-size:11.5pt;font-weight:800;line-height:1.15;margin-bottom:5px;">Manual &amp; Automatic Driving Lessons</div>
          <p style="font-size:6.3pt;color:#CBD5E1;line-height:1.4;margin-bottom:8px;">Patient, structured driving tuition across Harrogate &amp; Knaresborough.</p>
          <div style="display:grid;gap:5px;">
            <div style="background:var(--crimson);text-align:center;padding:6px;border-radius:5px;font-size:7pt;font-weight:800;">Book Driving Lessons →</div>
            <div style="background:rgba(255,255,255,0.12);text-align:center;padding:5px;border-radius:5px;font-size:6.7pt;font-weight:700;">Check Your Postcode</div>
          </div>
        </div>
        <div style="padding:8px 10px;flex:1;background:var(--stone);">
          <img src="${heroImg}" style="width:100%;height:86px;object-fit:cover;border-radius:7px;margin-bottom:7px;"/>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;">
            <div style="background:#fff;border:1px solid var(--border);border-radius:6px;padding:6px;text-align:center;">
              <div style="font-size:8.5pt;font-weight:800;color:var(--navy);">Manual</div>
              <div style="font-size:5.6pt;color:var(--muted);">Renault Captur</div>
            </div>
            <div style="background:#fff;border:1px solid var(--border);border-radius:6px;padding:6px;text-align:center;">
              <div style="font-size:8.5pt;font-weight:800;color:var(--navy);">Automatic</div>
              <div style="font-size:5.6pt;color:var(--muted);">Vauxhall Corsa</div>
            </div>
          </div>
        </div>
      </div>
      <div class="phone-dock">
        <span>📞 Call</span>
        <span>💬 WhatsApp</span>
        <span class="dock-cta">📅 Book</span>
      </div>
    </div>

    <!-- PHONE 2: Services & Areas -->
    <div class="phone-frame">
      <div class="phone-notch"><span>9:41</span><span>390px · Services</span><span>5G ▮▮▮</span></div>
      <div class="phone-body" style="padding:9px 10px;gap:7px;background:var(--stone);">
        <div style="font-family:'Plus Jakarta Sans',sans-serif;font-size:9.5pt;font-weight:800;color:var(--navy);">Our Lesson Options</div>
        <div style="background:#fff;border:1px solid var(--border);border-radius:7px;padding:7px;display:flex;gap:8px;align-items:center;">
          <img src="${manualImg}" style="width:58px;height:44px;object-fit:cover;border-radius:5px;flex-shrink:0;"/>
          <div>
            <div style="font-size:7.2pt;font-weight:800;color:var(--navy);">Manual Lessons</div>
            <div style="font-size:5.8pt;color:var(--muted);line-height:1.3;">Full licence freedom in our orange Renault Captur.</div>
          </div>
        </div>
        <div style="background:#fff;border:1px solid var(--border);border-radius:7px;padding:7px;display:flex;gap:8px;align-items:center;">
          <img src="${autoImg}" style="width:58px;height:44px;object-fit:cover;border-radius:5px;flex-shrink:0;"/>
          <div>
            <div style="font-size:7.2pt;font-weight:800;color:var(--navy);">Automatic Lessons</div>
            <div style="font-size:5.8pt;color:var(--muted);line-height:1.3;">Stress-free driving in our white Vauxhall Corsa.</div>
          </div>
        </div>
        <div style="background:#fff;border:1px solid var(--border);border-radius:7px;padding:7px;">
          <div style="font-size:7.2pt;font-weight:800;color:var(--navy);margin-bottom:4px;">Areas Within 20 km of HG2</div>
          <div style="display:flex;gap:4px;margin-bottom:5px;">
            <div class="mf-inp filled" style="flex:1;font-size:6pt;">Enter postcode...</div>
            <span class="btn-crimson-sm" style="font-size:5.8pt;">Go</span>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:3.5px;">
            ${['Harrogate', 'Knaresborough', 'Starbeck', 'Bilton', 'Pannal', 'Wetherby', 'Ripon', 'Otley'].map((x) => `<span style="background:var(--tint);color:var(--navy);font-size:5.6pt;font-weight:700;padding:2px 5px;border-radius:3px;">${x}</span>`).join('')}
          </div>
        </div>
        <div class="review-card" style="padding:6px 8px;">
          <div class="rc-stars" style="font-size:6.5pt;">★★★★★ Google Verified</div>
          <div class="rc-quote" style="font-size:5.8pt;">“Passed first time theory &amp; practical, very patient and a great teacher!” — <b>Neve Reah</b></div>
        </div>
      </div>
      <div class="phone-dock">
        <span>📞 Call</span>
        <span>💬 WhatsApp</span>
        <span class="dock-cta">📅 Book</span>
      </div>
    </div>

    <!-- PHONE 3: Mobile Navigation Drawer -->
    <div class="phone-frame">
      <div class="phone-notch"><span>9:41</span><span>390px · Menu Drawer</span><span>5G ▮▮▮</span></div>
      <div class="phone-body" style="background:var(--navy);color:#fff;padding:10px 12px;justify-content:space-between;">
        <div>
          <div style="display:flex;justify-content:space-between;align-items:center;padding-bottom:8px;border-bottom:1px solid rgba(255,255,255,0.14);">
            ${novusLogoSvg({ darkBg: true, width: 88 })}
            <span style="font-size:10pt;color:#94A3B8;font-weight:700;">✕</span>
          </div>
          <div style="display:flex;flex-direction:column;gap:6px;margin-top:9px;font-size:8pt;font-weight:700;">
            <div style="color:#FCA5A5;">Home</div>
            <div>About Novus</div>
            <div style="display:flex;justify-content:space-between;"><span>Driving Lessons</span><span style="color:#94A3B8;">▾</span></div>
            <div style="padding-left:10px;font-size:6.8pt;color:#CBD5E1;font-weight:500;line-height:1.6;">
              Manual · Automatic · Beginner · Refresher
            </div>
            <div>Areas We Cover (20 km)</div>
            <div>Student Reviews (5.0★)</div>
            <div>FAQs</div>
            <div>Contact Us</div>
          </div>
        </div>
        <div style="border-top:1px solid rgba(255,255,255,0.14);padding-top:9px;">
          <div style="background:var(--crimson);text-align:center;padding:7px;border-radius:6px;font-size:7.3pt;font-weight:800;margin-bottom:7px;">Book Driving Lessons →</div>
          <div style="font-size:6.2pt;color:#94A3B8;line-height:1.5;">
            📍 Leeds Rd, Harrogate HG2 8AY<br/>
            📞 +44 7706 900297<br/>
            🕒 Mon–Sat Open (Sun Closed)
          </div>
        </div>
      </div>
    </div>
  </div>
</section>

<!-- =========================================================
     SLIDE 09: MOCKUP 3 — ABOUT US PAGE
     ========================================================= -->
<section class="slide">
  ${slideHeader(9, 'Visual Mockup 03 of 13 · About Us Page', 'About Novus Driving School (/about/)', 'Builds personal trust around Harrogate roots, Johnny’s verified coaching reputation, and Novus’s real dual-control vehicles.')}

  ${browserChrome('https://novusdrivingschool.co.uk/about/', `
    ${siteNavbar('About')}
    <div style="background:linear-gradient(120deg,#020A2E,#13215A);color:#fff;padding:12px 18px;display:flex;justify-content:space-between;align-items:center;">
      <div>
        <div style="font-size:6pt;color:#FCA5A5;font-weight:800;letter-spacing:0.1em;">ABOUT NOVUS DRIVING SCHOOL · LEEDS RD, HARROGATE</div>
        <div style="font-family:'Plus Jakarta Sans',sans-serif;font-size:15pt;font-weight:800;margin-top:2px;">Calm, Modern Driving Instruction Built Around You</div>
      </div>
      <span class="pill pill-amber" style="font-size:7pt;padding:4px 9px;">★ 5.0 Google Rating</span>
    </div>

    <div style="padding:12px 18px;display:grid;grid-template-columns:1.05fr 0.95fr;gap:14px;flex:1;">
      <div style="display:flex;flex-direction:column;gap:9px;">
        <div class="card-stone">
          <div class="sec-h">👨‍🏫 Meet Your Instructor — Johnny</div>
          <div style="display:flex;gap:10px;align-items:flex-start;">
            <div style="width:66px;height:66px;border-radius:9px;background:#E2E8F0;border:1.5px dashed #94A3B8;display:flex;align-items:center;justify-content:center;text-align:center;font-size:5.6pt;color:#475569;font-weight:700;flex-shrink:0;padding:4px;">Client Photo Placeholder</div>
            <div>
              <p style="font-size:6.8pt;color:var(--body);line-height:1.48;">
                Consistently praised across verified Google reviews for patience, clear post-lesson feedback, and helping even anxious learners build genuine road confidence across Harrogate &amp; Knaresborough.
              </p>
              <div style="margin-top:5px;display:flex;gap:5px;flex-wrap:wrap;">
                <span class="pill pill-amber">Client Confirm: Full Name &amp; ADI Badge #</span>
                <span class="pill pill-navy">Client Confirm: 2nd Instructor Details</span>
              </div>
            </div>
          </div>
        </div>

        <div class="card" style="flex:1;">
          <div class="sec-h">🧭 Our Four Teaching Standards</div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:7px;font-size:6.6pt;line-height:1.4;">
            <div style="background:var(--stone);padding:6px 8px;border-radius:6px;"><b style="color:var(--navy);">1. Adaptive Pace</b><br/>Every lesson adapts to how you learn best — zero shouting, zero rushing.</div>
            <div style="background:var(--stone);padding:6px 8px;border-radius:6px;"><b style="color:var(--navy);">2. Clear Feedback</b><br/>Structured end-of-lesson debriefs so you always know what improves next.</div>
            <div style="background:var(--stone);padding:6px 8px;border-radius:6px;"><b style="color:var(--navy);">3. Dual-Control Safety</b><br/>Modern, clean, regularly serviced vehicles fitted with dual controls.</div>
            <div style="background:var(--stone);padding:6px 8px;border-radius:6px;"><b style="color:var(--navy);">4. Safe Driver for Life</b><br/>We teach real Yorkshire driving independence, not just passing a test.</div>
          </div>
        </div>
      </div>

      <div style="display:flex;flex-direction:column;gap:9px;">
        <div class="card" style="flex:1;">
          <div class="sec-h">🚗 Our Dual Tuition Fleet (Verified Vehicles)</div>
          <div style="display:grid;gap:8px;margin-top:4px;">
            <div style="display:grid;grid-template-columns:105px 1fr;gap:9px;background:var(--stone);padding:7px;border-radius:7px;border:1px solid var(--border);align-items:center;">
              <img src="${manualImg}" style="width:105px;height:66px;object-fit:cover;border-radius:5px;"/>
              <div>
                <span class="pill pill-amber" style="margin-bottom:3px;">MANUAL CAR</span>
                <div style="font-size:8pt;font-weight:800;color:var(--navy);">Renault Captur (Metallic Orange)</div>
                <p style="font-size:6.4pt;color:var(--muted);line-height:1.38;">Elevated driving position for excellent road visibility around Harrogate junctions, smooth gearbox, and full dual controls.</p>
              </div>
            </div>
            <div style="display:grid;grid-template-columns:105px 1fr;gap:9px;background:var(--stone);padding:7px;border-radius:7px;border:1px solid var(--border);align-items:center;">
              <img src="${autoImg}" style="width:105px;height:66px;object-fit:cover;border-radius:5px;"/>
              <div>
                <span class="pill pill-navy" style="margin-bottom:3px;">AUTOMATIC CAR</span>
                <div style="font-size:8pt;font-weight:800;color:var(--navy);">Vauxhall Corsa (White / Black Roof)</div>
                <p style="font-size:6.4pt;color:var(--muted);line-height:1.38;">Responsive modern automatic hatchback — ideal for stress-free hill starts, town roundabouts, and focused hazard anticipation.</p>
              </div>
            </div>
          </div>
        </div>

        <div style="background:var(--navy);color:#fff;border-radius:8px;padding:9px 12px;display:flex;justify-content:space-between;align-items:center;">
          <div>
            <div style="font-size:8pt;font-weight:800;">Based on Leeds Road, Harrogate (HG2 8AY)</div>
            <div style="font-size:6.3pt;color:#CBD5E1;">Serving learners across Harrogate, Knaresborough &amp; nearby communities.</div>
          </div>
          <span class="btn-crimson-sm">Book a Lesson →</span>
        </div>
      </div>
    </div>
  `)}
</section>

<!-- =========================================================
     SLIDE 10: MOCKUP 4 — DRIVING LESSONS MAIN PAGE
     ========================================================= -->
<section class="slide">
  ${slideHeader(10, 'Visual Mockup 04 of 13 · Driving Lessons Hub', 'Driving Lessons Main Page (/driving-lessons/)', 'Clear pathway selector comparing Manual vs. Automatic tuition, structured progression stages, and transparent pricing placeholders.')}

  ${browserChrome('https://novusdrivingschool.co.uk/driving-lessons/', `
    ${siteNavbar('Driving Lessons')}
    <div style="padding:11px 16px;display:flex;flex-direction:column;gap:9px;flex:1;">
      <div style="display:flex;justify-content:space-between;align-items:center;">
        <div>
          <div style="font-size:6pt;font-weight:800;color:var(--crimson);letter-spacing:0.1em;">HARROGATE &amp; KNARESBOROUGH TUITION HUB</div>
          <div style="font-family:'Plus Jakarta Sans',sans-serif;font-size:13pt;font-weight:800;color:var(--navy);">Driving Lessons Tailored to Your Experience Level</div>
        </div>
        <span class="btn-crimson-sm">Get a Quote / Book →</span>
      </div>

      <!-- 6 Service Cards (4 Confirmed + 2 Client Confirm) -->
      <div class="grid-3" style="gap:8px;">
        <div class="card" style="padding:8px 10px;border-left:3px solid #EA580C;">
          <div style="display:flex;justify-content:space-between;"><b style="font-size:7.6pt;color:var(--navy);">Manual Driving Lessons</b><span class="pill pill-green">Confirmed</span></div>
          <p style="font-size:6.3pt;color:var(--muted);margin:3px 0 5px;">Full UK manual licence training in our metallic orange Renault Captur.</p>
          <span style="font-size:6.2pt;font-weight:800;color:var(--crimson);">View Manual Page →</span>
        </div>
        <div class="card" style="padding:8px 10px;border-left:3px solid var(--navy);">
          <div style="display:flex;justify-content:space-between;"><b style="font-size:7.6pt;color:var(--navy);">Automatic Driving Lessons</b><span class="pill pill-green">Confirmed</span></div>
          <p style="font-size:6.3pt;color:var(--muted);margin:3px 0 5px;">Focus 100% on road awareness in our smooth white Vauxhall Corsa automatic.</p>
          <span style="font-size:6.2pt;font-weight:800;color:var(--crimson);">View Automatic Page →</span>
        </div>
        <div class="card" style="padding:8px 10px;border-left:3px solid var(--emerald);">
          <div style="display:flex;justify-content:space-between;"><b style="font-size:7.6pt;color:var(--navy);">Beginner Driving Lessons</b><span class="pill pill-green">Confirmed</span></div>
          <p style="font-size:6.3pt;color:var(--muted);margin:3px 0 5px;">Friendly first-time lessons starting on calm residential streets in HG2/HG1.</p>
          <span style="font-size:6.2pt;font-weight:800;color:var(--crimson);">View Beginner Page →</span>
        </div>
        <div class="card" style="padding:8px 10px;border-left:3px solid var(--amber);">
          <div style="display:flex;justify-content:space-between;"><b style="font-size:7.6pt;color:var(--navy);">Refresher Driving Lessons</b><span class="pill pill-green">Confirmed</span></div>
          <p style="font-size:6.3pt;color:var(--muted);margin:3px 0 5px;">Ideal for full licence holders returning after a break or building A1(M)/parking skill.</p>
          <span style="font-size:6.2pt;font-weight:800;color:var(--crimson);">View Refresher Page →</span>
        </div>
        <div class="card" style="padding:8px 10px;border-left:3px solid #7C3AED;background:#FAF5FF;">
          <div style="display:flex;justify-content:space-between;"><b style="font-size:7.6pt;color:var(--navy);">Nervous Driver Support</b><span class="pill pill-amber">Client Confirm</span></div>
          <p style="font-size:6.3pt;color:var(--muted);margin:3px 0 5px;">Calm, zero-pressure progression backed by verified anxious-learner reviews.</p>
          <span style="font-size:6.2pt;font-weight:800;color:#6D28D9;">Proposed Service →</span>
        </div>
        <div class="card" style="padding:8px 10px;border-left:3px solid var(--crimson);background:#FFF1F2;">
          <div style="display:flex;justify-content:space-between;"><b style="font-size:7.6pt;color:var(--navy);">Knaresborough Test Prep</b><span class="pill pill-amber">Client Confirm</span></div>
          <p style="font-size:6.3pt;color:var(--muted);margin:3px 0 5px;">Mock tests, independent sat-nav driving &amp; local HG5 8QB junction mastery.</p>
          <span style="font-size:6.2pt;font-weight:800;color:var(--crimson);">Proposed Service →</span>
        </div>
      </div>

      <!-- Manual vs Auto + Pricing Placeholder -->
      <div style="display:grid;grid-template-columns:1.15fr 0.85fr;gap:10px;flex:1;">
        <div class="card-stone" style="padding:8px 10px;">
          <div class="sec-h" style="font-size:8.5pt;">⚖️ Manual vs. Automatic — Quick Comparison</div>
          <table class="clean-tbl" style="font-size:6.6pt;">
            <thead><tr><th>Feature</th><th>Manual (Renault Captur)</th><th>Automatic (Vauxhall Corsa)</th></tr></thead>
            <tbody>
              <tr><td><b>Licence Type</b></td><td>Drive both Manual &amp; Automatic cars</td><td>Automatic &amp; Electric (EV) vehicles</td></tr>
              <tr><td><b>Learning Curve</b></td><td>Includes clutch &amp; gear coordination</td><td>Faster road confidence, no stalling</td></tr>
              <tr><td><b>Harrogate Hills</b></td><td>Structured hill-start &amp; bite-point mastery</td><td>Effortless starts on steep junctions</td></tr>
              <tr><td><b>Future Ready</b></td><td>Great for traditional &amp; budget first cars</td><td>Ideal for modern hybrids &amp; EVs</td></tr>
            </tbody>
          </table>
        </div>

        <div class="card" style="padding:8px 10px;border:1.5px dashed #F59E0B;background:#FFFBEB;display:flex;flex-direction:column;justify-content:space-between;">
          <div>
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
              <b style="font-size:8.2pt;color:#92400E;">💷 Lesson Pricing &amp; Packages</b>
              <span class="pill pill-amber">CLIENT TO CONFIRM</span>
            </div>
            <p style="font-size:6.5pt;color:#78350F;line-height:1.45;">
              No prices are published on Google Maps or Facebook. In compliance with our verified-data rule, we have not invented rates. Once confirmed, this panel will show:
            </p>
            <ul style="font-size:6.4pt;color:#78350F;margin-left:14px;margin-top:4px;line-height:1.5;">
              <li><b>Standard Lesson Rate</b> (1 hr / 1.5 hr / 2 hr — <code>£[TBC]</code>)</li>
              <li><b>Block Booking Discount</b> (10 / 20 hours — <code>£[TBC]</code>)</li>
              <li><b>Test Day Car Hire</b> (Knaresborough Centre — <code>£[TBC]</code>)</li>
            </ul>
          </div>
          <span class="btn-navy-sm" style="text-align:center;">Enquire for Current Availability &amp; Rates →</span>
        </div>
      </div>
    </div>
  `)}
</section>

<!-- =========================================================
     SLIDE 11: MOCKUP 5 — INDIVIDUAL SERVICE PAGE
     ========================================================= -->
<section class="slide">
  ${slideHeader(11, 'Visual Mockup 05 of 13 · Individual Service Page', 'Service Page Showcase — Automatic Driving Lessons', 'Every confirmed service receives a dedicated, high-converting SEO landing page editable via the Admin Service Manager.')}

  ${browserChrome('https://novusdrivingschool.co.uk/driving-lessons/automatic-driving-lessons/', `
    ${siteNavbar('Driving Lessons')}
    <div style="background:var(--stone);border-bottom:1px solid var(--border);padding:4px 16px;font-size:6pt;color:var(--muted);">
      Home &nbsp;›&nbsp; Driving Lessons &nbsp;›&nbsp; <b style="color:var(--navy);">Automatic Driving Lessons in Harrogate &amp; Knaresborough</b>
    </div>

    <div style="padding:11px 16px;display:grid;grid-template-columns:1.35fr 0.65fr;gap:14px;flex:1;">
      <!-- Main Article Column -->
      <div style="display:flex;flex-direction:column;gap:8px;">
        <div style="display:grid;grid-template-columns:1.1fr 0.9fr;gap:10px;align-items:center;">
          <div>
            <span class="pill pill-navy" style="margin-bottom:4px;">AUTOMATIC TUITION · VAUXHALL CORSA</span>
            <h2 style="font-family:'Plus Jakarta Sans',sans-serif;font-size:13pt;font-weight:800;color:var(--navy);line-height:1.15;margin-bottom:5px;">Automatic Driving Lessons in Harrogate &amp; Knaresborough</h2>
            <p style="font-size:6.8pt;color:var(--body);line-height:1.45;">
              Learn in a sleek, dual-control white Vauxhall Corsa automatic. Without gears or clutch stress, you can concentrate on hazard perception, busy Harrogate roundabouts, and confident independent driving.
            </p>
          </div>
          <img src="${autoImg}" style="width:100%;height:94px;object-fit:cover;border-radius:8px;border:1px solid var(--border);"/>
        </div>

        <div class="card-stone" style="padding:8px 10px;">
          <div class="sec-h" style="font-size:8.2pt;margin-bottom:4px;">What You’ll Master in Automatic Lessons</div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;font-size:6.4pt;color:var(--body);line-height:1.4;">
            <div>✓ Smooth braking, steering &amp; road positioning</div>
            <div>✓ Harrogate multi-lane &amp; Empress Roundabout discipline</div>
            <div>✓ Knaresborough St James &amp; Halfpenny Lane prep</div>
            <div>✓ Reverse bay, parallel &amp; pull-up-on-right manoeuvres</div>
            <div>✓ Rural 60 mph country roads &amp; speed transitions</div>
            <div>✓ Sat-nav independent driving &amp; full mock tests</div>
          </div>
        </div>

        <div class="card" style="padding:8px 10px;">
          <div class="sec-h" style="font-size:8pt;margin-bottom:4px;">Service-Specific FAQs (Schema-Enabled)</div>
          <div style="font-size:6.4pt;line-height:1.45;color:var(--body);">
            <div style="padding-bottom:4px;border-bottom:1px solid var(--border);margin-bottom:4px;"><b>Q: Do learners pass faster in an automatic car?</b><br/>Removing clutch and gear changes allows many learners — especially nervous drivers — to focus earlier on road planning and junctions.</div>
            <div><b>Q: Can I drive electric cars (EVs) on an automatic UK licence?</b><br/>Yes! Nearly all modern electric and hybrid vehicles in the UK use automatic transmissions.</div>
          </div>
        </div>

        <div style="display:flex;gap:6px;align-items:center;font-size:6.2pt;">
          <b style="color:var(--navy);">Related Services:</b>
          <span class="pill pill-gray">Manual Lessons</span>
          <span class="pill pill-gray">Beginner Lessons</span>
          <span class="pill pill-gray">Refresher Lessons</span>
          <span class="pill pill-gray">Areas We Cover</span>
        </div>
      </div>

      <!-- Sticky Right Enquiry Sidebar -->
      <div style="display:flex;flex-direction:column;gap:8px;">
        <div class="card-navy" style="padding:10px 11px;">
          <div style="font-size:8.5pt;font-weight:800;margin-bottom:2px;">Book Automatic Lessons</div>
          <div style="font-size:6pt;color:#CBD5E1;margin-bottom:7px;">Request availability in Harrogate &amp; Knaresborough.</div>
          <div style="display:grid;gap:5px;">
            <div class="mf-inp filled" style="font-size:6pt;">Full Name</div>
            <div class="mf-inp filled" style="font-size:6pt;">Mobile / WhatsApp Number</div>
            <div class="mf-inp filled" style="font-size:6pt;">Pickup Postcode (e.g. HG2 8AY)</div>
            <div class="mf-inp filled" style="font-size:6pt;">Preferred Days / Times</div>
            <div style="background:var(--crimson);color:#fff;text-align:center;padding:6px;border-radius:5px;font-size:6.8pt;font-weight:800;margin-top:2px;">Request Automatic Slot →</div>
          </div>
          <div style="font-size:5.6pt;color:#94A3B8;margin-top:5px;text-align:center;">Enquiry only — instructor confirms slot directly.</div>
        </div>

        <div class="card" style="padding:8px 10px;">
          <div style="font-size:6.8pt;font-weight:800;color:var(--navy);margin-bottom:3px;">💬 Verified Auto Pass Proof</div>
          <p style="font-size:6pt;color:var(--muted);line-height:1.4;">Recent students passing at Knaresborough Driving Test Centre in our white Vauxhall Corsa automatic — including first-time &amp; zero-fault passes.</p>
          <div style="margin-top:5px;font-size:6.3pt;font-weight:700;color:var(--navy);">📞 07706 900297</div>
        </div>
      </div>
    </div>
  `)}
</section>

<!-- =========================================================
     SLIDE 12: MOCKUP 6 — AREAS WE COVER PAGE
     ========================================================= -->
<section class="slide">
  ${slideHeader(12, 'Visual Mockup 06 of 13 · Local SEO Hub Page', 'Areas We Cover (/areas-we-cover/)', 'Interactive 20 km coverage directory anchored to Leeds Rd, Harrogate HG2 8AY with postcode lookup and distance-ring filtering.')}

  ${browserChrome('https://novusdrivingschool.co.uk/areas-we-cover/', `
    ${siteNavbar('Areas We Cover')}
    <div style="background:var(--navy);color:#fff;padding:10px 16px;display:flex;justify-content:space-between;align-items:center;">
      <div>
        <div style="font-size:6pt;color:#FCA5A5;font-weight:800;letter-spacing:0.1em;">20 KM STRAIGHT-LINE RADIUS FROM HARROGATE HG2 8AY</div>
        <div style="font-family:'Plus Jakarta Sans',sans-serif;font-size:13pt;font-weight:800;">Driving Lessons Across Harrogate, Knaresborough &amp; North Yorkshire</div>
      </div>
      <div style="display:flex;gap:5px;width:230px;">
        <div class="mf-inp filled" style="flex:1;font-size:6.3pt;">Search town or postcode...</div>
        <span class="btn-crimson-sm">Find</span>
      </div>
    </div>

    <div style="padding:10px 16px;display:grid;grid-template-columns:0.88fr 1.12fr;gap:12px;flex:1;min-height:0;">
      <!-- Left: Coverage Ring Visual + Notice -->
      <div style="display:flex;flex-direction:column;gap:7px;">
        <div style="flex:1;min-height:0;">
          ${buildRadialMapSvg()}
        </div>
        <div style="font-size:6pt;color:var(--muted);background:var(--stone);border:1px solid var(--border);border-radius:6px;padding:5px 8px;">
          <b>Transparent Coverage Policy:</b> All lessons operate from our base on Leeds Rd, Harrogate (HG2 8AY). Exact pickup availability in outer-ring towns is confirmed upon enquiry.
        </div>
      </div>

      <!-- Right: Filterable Community Directory -->
      <div style="display:flex;flex-direction:column;gap:7px;">
        <div style="display:flex;gap:5px;flex-wrap:wrap;">
          <span class="btn-navy-sm" style="font-size:6pt;">All Approved Areas</span>
          <span class="pill pill-gray" style="padding:3.5px 8px;">0–5 km · Harrogate Core (13)</span>
          <span class="pill pill-gray" style="padding:3.5px 8px;">5–10 km · Knaresborough Ring (19)</span>
          <span class="pill pill-gray" style="padding:3.5px 8px;">10–20 km · Market Towns (44)</span>
        </div>

        <div class="card-stone" style="padding:7px 9px;">
          <div style="font-size:7.2pt;font-weight:800;color:var(--navy);margin-bottom:5px;">📍 Harrogate &amp; Immediate Suburbs (0 – 5 km)</div>
          <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:5px;font-size:6.3pt;">
            ${[
              ['Harrogate', '1.2 km · HG1/HG2'], ['Oatlands', '0.9 km · HG2'], ['Hookstone', '1.5 km · HG2'],
              ['Rossett', '1.6 km · HG2'], ['Harlow Hill', '1.8 km · HG2'], ['Pannal', '2.7 km · HG3'],
              ['Starbeck', '3.0 km · HG1/HG2'], ['Jennyfield', '3.1 km · HG3'], ['Bilton', '3.2 km · HG1'],
            ].map(([n, m]) => `<div style="background:#fff;border:1px solid var(--border);border-radius:5px;padding:4px 6px;"><b style="color:var(--navy);">${n}</b><div style="font-size:5.6pt;color:var(--muted);">${m}</div></div>`).join('')}
          </div>
        </div>

        <div class="card-stone" style="padding:7px 9px;">
          <div style="font-size:7.2pt;font-weight:800;color:var(--navy);margin-bottom:5px;">🏛️ Knaresborough &amp; Surrounding Towns (5 – 20 km)</div>
          <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:5px;font-size:6.3pt;">
            ${[
              ['Knaresborough ★', '5.3 km ENE · HG5'], ['Killinghall', '4.9 km NNW · HG3'], ['Ripley', '6.8 km NNW · HG3'],
              ['Spofforth', '6.6 km ESE · HG3'], ['Wetherby', '11.5 km SE · LS22'], ['Otley', '13.4 km SW · LS21'],
              ['Boston Spa', '14.5 km SE · LS23'], ['Boroughbridge', '15.5 km NE · YO51'], ['Ripon', '17.1 km N · HG4'],
            ].map(([n, m]) => `<div style="background:#fff;border:1px solid var(--border);border-radius:5px;padding:4px 6px;"><b style="color:${n.includes('★') ? 'var(--crimson)' : 'var(--navy)'};">${n}</b><div style="font-size:5.6pt;color:var(--muted);">${m}</div></div>`).join('')}
          </div>
        </div>

        <div style="font-size:6.2pt;color:var(--emerald);font-weight:700;">
          ✓ Each location links to a dedicated, uniquely written SEO page managed directly in the Admin Location Manager.
        </div>
      </div>
    </div>
  `)}
</section>

<!-- =========================================================
     SLIDE 13: MOCKUP 7 — INDIVIDUAL LOCATION LANDING PAGE
     ========================================================= -->
<section class="slide">
  ${slideHeader(13, 'Visual Mockup 07 of 13 · Local SEO Landing Page Anatomy', 'Individual Location Page — Knaresborough (/areas-we-cover/knaresborough/)', 'Demonstrates all 19 Local SEO elements: unique local road copy, real Test Centre detail, nearby links, local FAQs & DrivingSchool Schema.')}

  ${browserChrome('https://novusdrivingschool.co.uk/areas-we-cover/knaresborough/', `
    ${siteNavbar('Areas We Cover')}
    <div style="background:var(--stone);border-bottom:1px solid var(--border);padding:4px 16px;display:flex;justify-content:space-between;font-size:6pt;color:var(--muted);">
      <span>Home &nbsp;›&nbsp; Areas We Cover &nbsp;›&nbsp; <b style="color:var(--navy);">Knaresborough (HG5)</b></span>
      <span style="color:var(--emerald);font-weight:700;">✓ Canonical · DrivingSchool + BreadcrumbList + FAQPage Schema</span>
    </div>

    <div style="padding:10px 16px;display:grid;grid-template-columns:1.35fr 0.65fr;gap:12px;flex:1;">
      <div style="display:flex;flex-direction:column;gap:7px;">
        <div style="background:linear-gradient(120deg,#020A2E,#13215A);color:#fff;border-radius:8px;padding:10px 12px;display:flex;justify-content:space-between;align-items:center;">
          <div style="max-width:74%;">
            <span style="font-size:5.8pt;color:#FDE68A;font-weight:800;">5.34 KM ENE OF HARROGATE HQ · POSTCODE HG5</span>
            <h1 style="font-family:'Plus Jakarta Sans',sans-serif;font-size:12.5pt;font-weight:800;margin:2px 0;">Driving Lessons in Knaresborough (HG5)</h1>
            <p style="font-size:6.3pt;color:#CBD5E1;line-height:1.4;">Manual &amp; automatic driving tuition covering Knaresborough, Scriven, Aspin &amp; direct preparation for Knaresborough Driving Test Centre.</p>
          </div>
          <span class="btn-crimson-sm">Book in HG5 →</span>
        </div>

        <div class="grid-2" style="gap:8px;">
          <div class="card" style="padding:7px 9px;">
            <div style="font-size:7.3pt;font-weight:800;color:var(--navy);margin-bottom:3px;">🛣️ Learning on Local Knaresborough Roads</div>
            <p style="font-size:6.2pt;color:var(--body);line-height:1.42;">
              Knaresborough offers a rich mix of test-relevant roads: quiet starter loops near Aspin Park, narrow historic Market Place streets near Knaresborough Castle, tight mini-roundabouts on <b>Halfpenny Lane</b>, and faster national-limit links along the <b>A658 bypass</b> and <b>A59 York Road</b>.
            </p>
          </div>
          <div class="card-stone" style="padding:7px 9px;">
            <div style="font-size:7.3pt;font-weight:800;color:var(--navy);margin-bottom:3px;">🏛️ Knaresborough Driving Test Centre</div>
            <p style="font-size:6.2pt;color:var(--body);line-height:1.42;">
              <b>Unit 9, Grimbald Crag Court, St James Business Park, HG5 8QB.</b><br/>
              Novus students regularly pass first time here — including recent zero-fault passes! Lessons build familiarity with business park exits and multi-lane approaches.
            </p>
          </div>
        </div>

        <div class="card" style="padding:7px 9px;">
          <div style="font-size:7.2pt;font-weight:800;color:var(--navy);margin-bottom:3px;">❓ Knaresborough Driving Lesson FAQs</div>
          <div style="font-size:6.2pt;color:var(--body);line-height:1.42;">
            <b>Do you pick up from Knaresborough homes, schools or the train station?</b> Yes — from our Leeds Rd, Harrogate base we cover Knaresborough (HG5) with pickup details confirmed at booking.<br/>
            <b>Can I take both manual and automatic lessons in Knaresborough?</b> Yes — choose our orange Renault Captur (Manual) or white Vauxhall Corsa (Automatic).
          </div>
        </div>

        <div style="display:flex;justify-content:space-between;align-items:center;font-size:6pt;background:var(--stone);padding:5px 8px;border-radius:5px;border:1px solid var(--border);">
          <div><b style="color:var(--navy);">Nearby Areas:</b> <span style="color:var(--crimson);font-weight:700;">Starbeck</span> · <span style="color:var(--crimson);font-weight:700;">Scotton</span> · <span style="color:var(--crimson);font-weight:700;">Scriven</span> · <span style="color:var(--crimson);font-weight:700;">Goldsborough</span> · <span style="color:var(--crimson);font-weight:700;">Harrogate</span></div>
          <div><b style="color:var(--navy);">Services:</b> Manual · Auto · Beginner · Refresher</div>
        </div>
      </div>

      <!-- Right Sidebar -->
      <div style="display:flex;flex-direction:column;gap:7px;">
        <img src="${manualImg}" style="width:100%;height:72px;object-fit:cover;border-radius:7px;border:1px solid var(--border);"/>
        <div class="card" style="padding:8px 9px;flex:1;display:flex;flex-direction:column;justify-content:space-between;">
          <div>
            <div style="font-size:7.6pt;font-weight:800;color:var(--navy);margin-bottom:4px;">Enquire for Knaresborough</div>
            <div style="display:grid;gap:4.5px;">
              <div class="mf-inp filled" style="font-size:5.9pt;">Your Full Name</div>
              <div class="mf-inp filled" style="font-size:5.9pt;">Phone / WhatsApp</div>
              <div class="mf-inp filled" style="font-size:5.9pt;">Knaresborough (HG5)</div>
              <div class="mf-inp filled" style="font-size:5.9pt;">Manual or Automatic?</div>
            </div>
          </div>
          <div style="background:var(--crimson);color:#fff;text-align:center;padding:5.5px;border-radius:5px;font-size:6.5pt;font-weight:800;margin-top:6px;">Request HG5 Availability →</div>
        </div>
        <div style="font-size:5.7pt;color:var(--muted);padding:0 2px;">
          <b>Verified HQ Notice:</b> Operated from Leeds Rd, Harrogate HG2 8AY (no fake Knaresborough branch address).
        </div>
      </div>
    </div>
  `)}
</section>

<!-- =========================================================
     SLIDE 14: MOCKUP 8 & 9 — REVIEWS PAGE & FAQS PAGE
     ========================================================= -->
<section class="slide">
  ${slideHeader(14, 'Visual Mockups 08 & 09 of 13 · Trust & Objection Handling', 'Reviews Page (/reviews/) & Categorised FAQs Page (/faqs/)', '100% genuine student testimonials (zero invented reviews) paired with a searchable FAQ hub reducing repetitive enquiries.')}

  <div class="grid-2">
    <!-- REVIEWS PAGE -->
    ${browserChrome('https://novusdrivingschool.co.uk/reviews/', `
      ${siteNavbar('Reviews', true)}
      <div style="padding:9px 11px;display:flex;flex-direction:column;gap:7px;flex:1;">
        <div style="background:var(--navy);color:#fff;border-radius:8px;padding:9px 11px;display:flex;justify-content:space-between;align-items:center;">
          <div>
            <div style="font-size:15pt;font-weight:800;color:#FDE68A;line-height:1;">5.0 ★★★★★</div>
            <div style="font-size:6.4pt;color:#CBD5E1;margin-top:2px;">Based on 7 verified Google Maps reviews + Facebook recommendations</div>
          </div>
          <span class="btn-crimson-sm" style="font-size:6pt;">Leave a Google Review</span>
        </div>

        <div style="display:flex;gap:5px;">
          <span class="btn-navy-sm" style="font-size:5.8pt;">All Verified (6)</span>
          <span class="pill pill-gray">Google Maps (5)</span>
          <span class="pill pill-gray">Facebook (1)</span>
          <span class="pill pill-amber">Client Confirm: Full Uncut Texts</span>
        </div>

        <div style="display:grid;gap:6px;flex:1;">
          <div class="review-card">
            <div style="display:flex;justify-content:space-between;"><span class="rc-author">Harry Young</span><span class="rc-stars">★★★★★</span></div>
            <p class="rc-quote">“Really patient and a great teacher. Johnny gave me clear feedback after each lesson and helped me feel more confident driving. I’d highly recommend him to anyone learning to drive!”</p>
            <div class="rc-reply"><b>Novus Reply:</b> “Many thanks Harry, it’s been a pleasure getting to know you and teach you. Enjoy your independence on the roads.”</div>
          </div>
          <div class="review-card">
            <div style="display:flex;justify-content:space-between;"><span class="rc-author">Anika Patel</span><span class="rc-stars">★★★★★</span></div>
            <p class="rc-quote">“Absolutely brilliant and the reason I passed my test with such confidence!! Johnny has taught me the skills to be a safe, confident and efficient driver in a manual car…”</p>
          </div>
          <div class="review-card">
            <div style="display:flex;justify-content:space-between;"><span class="rc-author">Rashmi Divyanjalee (Facebook)</span><span class="pill pill-green" style="font-size:5.6pt;">Recommends</span></div>
            <p class="rc-quote">“Both my husband and I passed our driving tests with this driving school! We are so grateful for the excellent guidance, support, and encouragement throughout our lessons…”</p>
          </div>
        </div>
      </div>
    `)}

    <!-- FAQS PAGE -->
    ${browserChrome('https://novusdrivingschool.co.uk/faqs/', `
      ${siteNavbar('FAQs', true)}
      <div style="padding:9px 11px;display:flex;flex-direction:column;gap:7px;flex:1;">
        <div>
          <div style="font-size:6pt;font-weight:800;color:var(--crimson);">HELP &amp; LEARNER GUIDANCE</div>
          <div style="font-family:'Plus Jakarta Sans',sans-serif;font-size:11pt;font-weight:800;color:var(--navy);">Frequently Asked Questions</div>
          <div class="mf-inp filled" style="margin-top:5px;font-size:6.2pt;">🔍 Search questions (e.g. automatic, Knaresborough, provisional licence)...</div>
        </div>

        <div style="display:flex;gap:4px;flex-wrap:wrap;">
          <span class="btn-navy-sm" style="font-size:5.8pt;">All</span>
          <span class="pill pill-gray">Getting Started</span>
          <span class="pill pill-gray">Manual vs Auto</span>
          <span class="pill pill-gray">Areas &amp; Pickup</span>
          <span class="pill pill-gray">Test Centre</span>
        </div>

        <div style="display:grid;gap:5.5px;flex:1;">
          <div class="card" style="padding:7px 9px;border-left:3px solid var(--crimson);">
            <div style="display:flex;justify-content:space-between;font-size:7pt;font-weight:800;color:var(--navy);"><span>Do you offer both manual and automatic driving lessons?</span><span>−</span></div>
            <p style="font-size:6.2pt;color:var(--body);line-height:1.4;margin-top:3px;">Yes. Novus Driving School runs a modern orange Renault Captur for manual tuition and a white Vauxhall Corsa for automatic tuition across Harrogate and Knaresborough.</p>
          </div>
          <div class="card-stone" style="padding:6px 9px;display:flex;justify-content:space-between;font-size:6.8pt;font-weight:700;color:var(--navy);"><span>Which driving test centre will I take my test at?</span><span>+</span></div>
          <div class="card-stone" style="padding:6px 9px;display:flex;justify-content:space-between;font-size:6.8pt;font-weight:700;color:var(--navy);"><span>What areas around Harrogate do you cover?</span><span>+</span></div>
          <div class="card-stone" style="padding:6px 9px;display:flex;justify-content:space-between;font-size:6.8pt;font-weight:700;color:var(--navy);"><span>I’m a nervous learner — are lessons suitable for me?</span><span>+</span></div>
          <div class="card-stone" style="padding:6px 9px;display:flex;justify-content:space-between;font-size:6.8pt;font-weight:700;color:var(--navy);"><span>How much do lessons cost and what is the cancellation notice? (TBC)</span><span>+</span></div>
        </div>

        <div style="background:var(--navy);color:#fff;border-radius:7px;padding:7px 10px;display:flex;justify-content:space-between;align-items:center;">
          <div style="font-size:6.4pt;"><b>Still have a question?</b> Call or WhatsApp 07706 900297.</div>
          <span class="btn-crimson-sm" style="font-size:5.9pt;">Contact Us →</span>
        </div>
      </div>
    `)}
  </div>
</section>

<!-- =========================================================
     SLIDE 15: MOCKUP 10 & 11 — CONTACT & BOOKING / QUOTE
     ========================================================= -->
<section class="slide">
  ${slideHeader(15, 'Visual Mockups 10 & 11 of 13 · Lead Capture & Booking Flows', 'Contact Page (/contact/) & Book Driving Lessons (/book-lessons/)', 'Both forms submit directly to the Node.js REST API, persist to SQLite, include spam protection, and trigger admin dashboard workflows.')}

  <div class="grid-2">
    <!-- CONTACT PAGE -->
    ${browserChrome('https://novusdrivingschool.co.uk/contact/', `
      ${siteNavbar('Contact', true)}
      <div style="padding:9px 11px;display:grid;grid-template-columns:0.86fr 1.14fr;gap:10px;flex:1;">
        <div style="display:flex;flex-direction:column;gap:6px;">
          <div class="card-navy" style="padding:8px 9px;">
            <div style="font-size:8pt;font-weight:800;margin-bottom:4px;">Direct Contact Details</div>
            <div style="font-size:6.2pt;color:#E2E8F0;line-height:1.6;">
              📍 <b>Leeds Rd, Harrogate HG2 8AY</b><br/>
              📞 <b>+44 7706 900297</b><br/>
              💬 WhatsApp Active<br/>
              ✉️ <i>Email TBC (Domain / Gmail)</i>
            </div>
          </div>
          <div class="card-stone" style="padding:7px 9px;font-size:6pt;line-height:1.5;">
            <b style="color:var(--navy);font-size:6.6pt;display:block;margin-bottom:2px;">🕒 Verified Operating Hours</b>
            Mon–Wed: <b>9:30 AM – 6:30 PM</b><br/>
            Thursday: <b>9:30 AM – 7:00 PM</b><br/>
            Friday: <b>9:30 AM – 5:00 PM</b><br/>
            Saturday: <b>9:00 AM – 12:30 PM</b><br/>
            Sunday: <b>Closed</b>
          </div>
          <div style="flex:1;background:#E2E8F0;border:1px solid var(--border);border-radius:7px;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:6px;text-align:center;">
            <div style="font-size:11pt;">📍</div>
            <div style="font-size:6.3pt;font-weight:800;color:var(--navy);">Leeds Rd, Harrogate HG2 8AY</div>
            <div style="font-size:5.6pt;color:var(--muted);">Interactive Google Map Embed (53.9820, -1.5358)</div>
          </div>
        </div>

        <div class="card" style="padding:9px 10px;display:flex;flex-direction:column;justify-content:space-between;">
          <div>
            <div style="font-size:8.5pt;font-weight:800;color:var(--navy);margin-bottom:2px;">Send Us a Message</div>
            <div style="font-size:6pt;color:var(--muted);margin-bottom:7px;">All 6 required fields validated client &amp; server side.</div>
            <div class="mf-grid">
              <div class="mf-field full"><span class="mf-lbl">Full Name *</span><div class="mf-inp filled">Sarah Mitchell</div></div>
              <div class="mf-field"><span class="mf-lbl">Email Address *</span><div class="mf-inp filled">sarah@example.co.uk</div></div>
              <div class="mf-field"><span class="mf-lbl">Phone Number *</span><div class="mf-inp filled">07700 900123</div></div>
              <div class="mf-field"><span class="mf-lbl">Interested Service *</span><div class="mf-inp filled">Automatic Lessons ▾</div></div>
              <div class="mf-field"><span class="mf-lbl">Location / Town *</span><div class="mf-inp filled">Knaresborough (HG5)</div></div>
              <div class="mf-field full"><span class="mf-lbl">Message *</span><div class="mf-inp filled" style="height:42px;">Hi, I’m a beginner looking for weekday evening automatic lessons near Knaresborough...</div></div>
            </div>
          </div>
          <div>
            <div style="background:var(--crimson);color:#fff;text-align:center;padding:6.5px;border-radius:5px;font-size:7pt;font-weight:800;">Send Enquiry →</div>
            <div style="font-size:5.5pt;color:var(--emerald);text-align:center;margin-top:4px;font-weight:700;">🔒 Protected by Honeypot &amp; Rate-Limit · Saved directly to SQLite</div>
          </div>
        </div>
      </div>
    `)}

    <!-- BOOKING / GET A QUOTE PAGE -->
    ${browserChrome('https://novusdrivingschool.co.uk/book-lessons/', `
      ${siteNavbar('Home', true)}
      <div style="padding:9px 11px;display:flex;flex-direction:column;gap:7px;flex:1;">
        <div style="background:#EFF6FF;border:1px solid #BFDBFE;border-radius:6px;padding:6px 9px;display:flex;justify-content:space-between;align-items:center;">
          <div>
            <div style="font-size:8.2pt;font-weight:800;color:var(--navy);">Request Driving Lessons / Get a Quote</div>
            <div style="font-size:5.9pt;color:#1E40AF;">Submit your preferred slot — your instructor will confirm availability directly.</div>
          </div>
          <span class="pill pill-navy">8-Field Verified Form</span>
        </div>

        <div class="card" style="padding:8px 10px;flex:1;display:flex;flex-direction:column;justify-content:space-between;">
          <div class="mf-grid">
            <div class="mf-field"><span class="mf-lbl">Full Name *</span><div class="mf-inp filled">Daniel Brooks</div></div>
            <div class="mf-field"><span class="mf-lbl">Phone / WhatsApp *</span><div class="mf-inp filled">07700 900456</div></div>
            <div class="mf-field"><span class="mf-lbl">Email Address *</span><div class="mf-inp filled">daniel.b@example.co.uk</div></div>
            <div class="mf-field"><span class="mf-lbl">Preferred Lesson Type *</span><div class="mf-inp filled">Manual Driving Lessons ▾</div></div>
            <div class="mf-field"><span class="mf-lbl">Preferred Start Date *</span><div class="mf-inp filled">2027-01-12</div></div>
            <div class="mf-field"><span class="mf-lbl">Preferred Time Slot *</span><div class="mf-inp filled">Afternoon (1:00–5:00 PM) ▾</div></div>
            <div class="mf-field full"><span class="mf-lbl">Pickup Location &amp; Postcode *</span><div class="mf-inp filled">Starbeck, Harrogate — HG2 7AB</div></div>
            <div class="mf-field full"><span class="mf-lbl">Additional Information (Experience / Provisional Licence)</span><div class="mf-inp filled" style="height:28px;">Hold provisional licence, 5 hours previous experience...</div></div>
          </div>
          <div>
            <div style="background:var(--crimson);color:#fff;text-align:center;padding:6.5px;border-radius:5px;font-size:7pt;font-weight:800;margin-top:5px;">Submit Booking Request →</div>
            <div style="margin-top:5px;display:grid;grid-template-columns:repeat(3,1fr);gap:4px;font-size:5.6pt;text-align:center;color:var(--body);">
              <div style="background:var(--stone);padding:3.5px;border-radius:4px;"><b>1. Request Sent</b><br/>Instant confirmation ID</div>
              <div style="background:var(--stone);padding:3.5px;border-radius:4px;"><b>2. Diary Check</b><br/>Johnny reviews slot</div>
              <div style="background:var(--stone);padding:3.5px;border-radius:4px;"><b>3. Confirmed</b><br/>SMS / WhatsApp reply</div>
            </div>
          </div>
        </div>
      </div>
    `)}
  </div>
</section>

<!-- =========================================================
     SLIDE 16: MOCKUP 12 — NAVIGATION & FOOTER ARCHITECTURE
     ========================================================= -->
<section class="slide">
  ${slideHeader(16, 'Visual Mockup 12 of 13 · Global Navigation & Footer System', 'Website Navigation, Mega-Menu Dropdowns & Structured SEO Footer', 'Engineered for fast discovery of services & 20 km location pages, consistent NAP signals, and seamless mobile ergonomics.')}

  <div style="display:flex;flex-direction:column;gap:10px;flex:1;">
    <!-- Desktop Header + Open Mega Dropdown -->
    <div class="card" style="padding:0;overflow:hidden;">
      ${siteNavbar('Driving Lessons')}
      <div style="background:#F8FAFC;border-top:1px solid var(--border);padding:10px 16px;display:grid;grid-template-columns:1.2fr 1.1fr 0.7fr;gap:12px;">
        <div>
          <div style="font-size:6.3pt;font-weight:800;color:var(--crimson);letter-spacing:0.08em;margin-bottom:4px;">MEGA-MENU: DRIVING LESSONS</div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:5px;font-size:6.5pt;">
            <div style="background:#fff;border:1px solid var(--border);border-radius:5px;padding:5px 7px;"><b style="color:var(--navy);">Manual Lessons</b><div style="font-size:5.7pt;color:var(--muted);">Orange Renault Captur</div></div>
            <div style="background:#fff;border:1px solid var(--border);border-radius:5px;padding:5px 7px;"><b style="color:var(--navy);">Automatic Lessons</b><div style="font-size:5.7pt;color:var(--muted);">White Vauxhall Corsa</div></div>
            <div style="background:#fff;border:1px solid var(--border);border-radius:5px;padding:5px 7px;"><b style="color:var(--navy);">Beginner Lessons</b><div style="font-size:5.7pt;color:var(--muted);">First-time learners</div></div>
            <div style="background:#fff;border:1px solid var(--border);border-radius:5px;padding:5px 7px;"><b style="color:var(--navy);">Refresher Lessons</b><div style="font-size:5.7pt;color:var(--muted);">Experienced drivers</div></div>
          </div>
        </div>
        <div>
          <div style="font-size:6.3pt;font-weight:800;color:var(--navy);letter-spacing:0.08em;margin-bottom:4px;">QUICK-JUMP: POPULAR AREAS (&le; 20 KM)</div>
          <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:4px;font-size:6.3pt;color:var(--body);">
            <span>• Harrogate</span><span>• Knaresborough</span><span>• Starbeck</span>
            <span>• Bilton</span><span>• Pannal</span><span>• Killinghall</span>
            <span>• Wetherby</span><span>• Ripon</span><span>• Otley</span>
          </div>
          <div style="margin-top:5px;font-size:6.2pt;font-weight:800;color:var(--crimson);">View All 20 km Areas We Cover →</div>
        </div>
        <div style="background:var(--navy);color:#fff;border-radius:7px;padding:8px 10px;display:flex;flex-direction:column;justify-content:space-between;">
          <div style="font-size:7pt;font-weight:800;">Need Help Choosing?</div>
          <div style="font-size:5.9pt;color:#CBD5E1;">Unsure between Manual or Automatic? Call or WhatsApp us today.</div>
          <span class="btn-crimson-sm" style="text-align:center;">07706 900297</span>
        </div>
      </div>
    </div>

    <!-- Mobile Sticky Bar Spec -->
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">
      <div class="card-stone" style="padding:8px 11px;">
        <div style="font-size:7.3pt;font-weight:800;color:var(--navy);margin-bottom:5px;">📱 Mobile Header + Sticky Action Bar (360–430px)</div>
        <div style="background:#fff;border:1px solid var(--border);border-radius:7px;padding:6px 10px;display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
          ${novusLogoSvg({ width: 78 })}
          <div style="display:flex;gap:6px;"><span class="btn-crimson-sm">Book</span><span style="border:1px solid var(--border);padding:3px 7px;border-radius:4px;font-size:7.5pt;">☰ Menu</span></div>
        </div>
        <div class="phone-dock" style="border-radius:7px;">
          <span>📞 Tap to Call</span>
          <span>💬 WhatsApp</span>
          <span class="dock-cta">📅 Book Lessons</span>
        </div>
      </div>

      <div class="card-stone" style="padding:8px 11px;">
        <div style="font-size:7.3pt;font-weight:800;color:var(--navy);margin-bottom:4px;">🔍 Navigation SEO &amp; Accessibility Standards</div>
        <ul style="font-size:6.5pt;color:var(--body);margin-left:14px;line-height:1.55;">
          <li>Semantic <code>&lt;header&gt;</code>, <code>&lt;nav aria-label&gt;</code>, keyboard focus rings &amp; skip-to-content link.</li>
          <li>Exact NAP consistency across top bar, Contact page, Footer &amp; JSON-LD Schema.</li>
          <li>Dynamic menu items pulled from SQLite so published services/locations stay in sync.</li>
        </ul>
      </div>
    </div>

    <!-- Full Desktop Footer Showcase -->
    <div style="border-radius:9px;overflow:hidden;border:1px solid var(--navy);">
      ${siteFooterMini()}
    </div>
  </div>
</section>

<!-- =========================================================
     SLIDE 17: MOCKUP 13 — COMPLETE ADMIN DASHBOARD CONCEPT
     ========================================================= -->
<section class="slide">
  ${slideHeader(17, 'Visual Mockup 13 of 13 · Full-Stack CMS & Operations Portal', 'Protected Admin Dashboard Concept (/admin/)', 'Manage all 19 modules — Services, 20 km Locations, Reviews, FAQs, Enquiries, Bookings, Media, SEO & SQLite Backups — with zero code edits.')}

  ${browserChrome('https://novusdrivingschool.co.uk/admin/dashboard', `
    <div class="admin-shell">
      <!-- Dark Sidebar (All 19 Modules) -->
      <div class="admin-side">
        <div style="background:#fff;border-radius:6px;padding:5px 7px;margin-bottom:5px;text-align:center;">
          ${novusLogoSvg({ width: 96 })}
        </div>
        <div class="as-item active"><span>📊 Dashboard Overview</span></div>
        <div class="as-item"><span>📅 Booking Requests</span><span class="as-badge">4</span></div>
        <div class="as-item"><span>✉️ Enquiries</span><span class="as-badge">6</span></div>
        <div class="as-item"><span>🚗 Services Manager</span><span class="as-badge">6</span></div>
        <div class="as-item"><span>📍 20 km Locations</span><span class="as-badge">76</span></div>
        <div class="as-item"><span>📝 Location Content</span></div>
        <div class="as-item"><span>🏠 Homepage &amp; About</span></div>
        <div class="as-item"><span>⭐ Reviews Manager</span><span class="as-badge">7</span></div>
        <div class="as-item"><span>❓ FAQ Manager</span></div>
        <div class="as-item"><span>🖼️ Image Library</span></div>
        <div class="as-item"><span>🔍 SEO &amp; Sitemap</span></div>
        <div class="as-item"><span>🎨 Logo &amp; Branding</span></div>
        <div class="as-item"><span>⚙️ Settings &amp; Users</span></div>
        <div class="as-item"><span>💾 SQLite Backups</span><span style="color:#6EE7B7;">●</span></div>
      </div>

      <!-- Main Admin Workspace -->
      <div class="admin-main">
        <div style="display:flex;justify-content:space-between;align-items:center;background:#fff;border:1px solid var(--border);border-radius:7px;padding:6px 10px;">
          <div>
            <b style="font-size:8.5pt;color:var(--navy);">Welcome back, Admin (Novus CMS)</b>
            <span style="font-size:6.2pt;color:var(--muted);margin-left:8px;">SQLite DB Healthy · WAL Active · Last Backup: Today 09:00</span>
          </div>
          <div style="display:flex;gap:6px;align-items:center;">
            <span class="btn-outline-sm" style="font-size:6pt;">⬇ Backup SQLite</span>
            <span class="btn-crimson-sm" style="font-size:6pt;">+ Add Location Page</span>
          </div>
        </div>

        <div class="kpi-row">
          <div class="kpi-card"><div class="kpi-lbl">New Booking Requests</div><div class="kpi-val">4</div><div class="kpi-sub">2 Manual · 2 Automatic</div></div>
          <div class="kpi-card"><div class="kpi-lbl">Open Enquiries</div><div class="kpi-val">6</div><div class="kpi-sub">Export CSV Ready</div></div>
          <div class="kpi-card"><div class="kpi-lbl">Published SEO Pages</div><div class="kpi-val">22</div><div class="kpi-sub">6 Services · 16 Tier-1 Areas</div></div>
          <div class="kpi-card"><div class="kpi-lbl">Verified Reviews</div><div class="kpi-val">5.0 ★</div><div class="kpi-sub">100% Approved · 0 Pending</div></div>
        </div>

        <div style="display:grid;grid-template-columns:1.1fr 0.9fr;gap:8px;flex:1;">
          <!-- Location Manager Preview -->
          <div class="card" style="padding:7px 9px;">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:5px;">
              <b style="font-size:7.6pt;color:var(--navy);">📍 Location Manager (20 km Haversine Linked)</b>
              <span class="pill pill-green">76 Verified &le; 20 km</span>
            </div>
            <table class="clean-tbl" style="font-size:6.3pt;">
              <thead><tr><th>Location</th><th>Dist</th><th>Slug</th><th>Status</th><th>Action</th></tr></thead>
              <tbody>
                <tr><td><b>Harrogate</b></td><td>1.19 km</td><td><code>/areas-we-cover/harrogate/</code></td><td><span class="pill pill-green">Published</span></td><td>Edit</td></tr>
                <tr><td><b>Knaresborough</b></td><td>5.34 km</td><td><code>/areas-we-cover/knaresborough/</code></td><td><span class="pill pill-green">Published</span></td><td>Edit</td></tr>
                <tr><td><b>Starbeck</b></td><td>3.01 km</td><td><code>/areas-we-cover/starbeck/</code></td><td><span class="pill pill-green">Published</span></td><td>Edit</td></tr>
                <tr><td><b>Wetherby</b></td><td>11.47 km</td><td><code>/areas-we-cover/wetherby/</code></td><td><span class="pill pill-green">Published</span></td><td>Edit</td></tr>
                <tr><td><b>Ripon</b></td><td>17.11 km</td><td><code>/areas-we-cover/ripon/</code></td><td><span class="pill pill-amber">Draft</span></td><td>Review</td></tr>
                <tr><td><b>Pateley Bridge</b></td><td>18.66 km</td><td><code>/areas-we-cover/pateley-bridge/</code></td><td><span class="pill pill-amber">Draft</span></td><td>Review</td></tr>
              </tbody>
            </table>
          </div>

          <!-- Recent Booking Requests + System Health -->
          <div style="display:flex;flex-direction:column;gap:7px;">
            <div class="card" style="padding:7px 9px;flex:1;">
              <div style="display:flex;justify-content:space-between;margin-bottom:4px;">
                <b style="font-size:7.6pt;color:var(--navy);">📅 Latest Booking Requests</b>
                <span style="font-size:6pt;color:var(--crimson);font-weight:700;">Export CSV</span>
              </div>
              <table class="clean-tbl" style="font-size:6.1pt;">
                <thead><tr><th>Learner</th><th>Lesson</th><th>Area</th><th>Status</th></tr></thead>
                <tbody>
                  <tr><td><b>D. Brooks</b></td><td>Manual</td><td>Starbeck HG2</td><td><span class="pill pill-amber">New</span></td></tr>
                  <tr><td><b>S. Mitchell</b></td><td>Automatic</td><td>Knaresborough</td><td><span class="pill pill-navy">Contacted</span></td></tr>
                  <tr><td><b>L. Taylor</b></td><td>Refresher</td><td>Pannal HG3</td><td><span class="pill pill-green">Confirmed</span></td></tr>
                </tbody>
              </table>
            </div>

            <div class="card-stone" style="padding:6.5px 9px;font-size:6.1pt;display:flex;justify-content:space-between;align-items:center;">
              <div>
                <b style="color:var(--navy);">🛡️ Security &amp; SEO Health</b><br/>
                <span style="color:var(--emerald);font-weight:700;">✓ XML Sitemap Live · ✓ Redirects Active · ✓ HTTP-Only Auth</span>
              </div>
              <span class="btn-navy-sm" style="font-size:5.8pt;">Run Audit</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  `)}
</section>

<!-- =========================================================
     SLIDE 18: MISSING INFO & CLIENT APPROVAL SIGN-OFF
     ========================================================= -->
<section class="slide">
  ${slideHeader(18, 'Phase 6 · Client Review & Sign-Off', 'Items Requiring Client Confirmation Before Production Build', 'Production development (React + Node.js + SQLite) starts immediately upon written approval of this proposal and confirmation of items below.')}

  <div style="display:grid;grid-template-columns:1.35fr 0.65fr;gap:14px;flex:1;">
    <div class="card" style="padding:9px 11px;">
      <div class="sec-h" style="margin-bottom:5px;">📝 Client Confirmation Checklist (Zero Assumptions Made)</div>
      <table class="clean-tbl" style="font-size:6.8pt;">
        <thead><tr><th style="width:4%;">#</th><th style="width:24%;">Item</th><th style="width:32%;">Current Verified Status</th><th>Client Confirmation Required</th></tr></thead>
        <tbody>
          <tr><td>1</td><td><b>Domain Name</b></td><td>None listed on Maps / FB</td><td>Confirm primary domain (e.g. <code>novusdrivingschool.co.uk</code>).</td></tr>
          <tr><td>2</td><td><b>Public Email</b></td><td><code>jek91272@gmail.com</code> (FB)</td><td>Publish Gmail or switch to branded <code>info@...</code>?</td></tr>
          <tr><td>3</td><td><b>Instructor Info</b></td><td>“Johnny” verified in reviews</td><td>Confirm full name, ADI badge #, bio, photo &amp; 2nd instructor?</td></tr>
          <tr><td>4</td><td><b>Lesson Pricing</b></td><td>Not publicly listed</td><td>Provide 1hr/2hr/block rates or display “Enquire for Rates”?</td></tr>
          <tr><td>5</td><td><b>Service List</b></td><td>4 Confirmed + 2 Proposed</td><td>Approve Nervous Driver &amp; Test Prep; confirm Intensive / Pass Plus / Female Instructor?</td></tr>
          <tr><td>6</td><td><b>20 km Coverage</b></td><td>76 areas &le; 20 km; York excluded</td><td>Confirm Harrogate/Knaresborough pickup boundary (Ripon, Otley, LS16–LS20) &amp; confirm excluding York (&gt; 20 km).</td></tr>
          <tr><td>7</td><td><b>Brand Assets</b></td><td>High-res vector recreation</td><td>Supply original logo vector, car photos &amp; consented pass photos.</td></tr>
          <tr><td>8</td><td><b>Full Reviews</b></td><td>5 Google + 1 FB visible</td><td>Share full text of all 7 Google &amp; 4 Facebook reviews.</td></tr>
          <tr><td>9</td><td><b>Policies</b></td><td>Standard UK placeholders</td><td>Confirm cancellation notice (e.g. 48 hrs) &amp; payment methods.</td></tr>
          <tr><td>10</td><td><b>Design Sign-Off</b></td><td>Phase 1 Proposal Complete</td><td>Approve visual layout, brand colours &amp; Admin CMS scope.</td></tr>
        </tbody>
      </table>
    </div>

    <div style="display:flex;flex-direction:column;gap:9px;">
      <div class="card-navy" style="padding:10px 12px;">
        <div class="sec-h" style="color:#FFFFFF;font-size:9pt;">🚀 Post-Approval Build Phases (7–12)</div>
        <div style="font-size:6.8pt;color:#CBD5E1;line-height:1.65;">
          <b style="color:#FCA5A5;">Phase 7:</b> React + TypeScript + Node.js + SQLite Core App<br/>
          <b style="color:#FCA5A5;">Phase 8:</b> Complete 19-Module Protected Admin Dashboard<br/>
          <b style="color:#FCA5A5;">Phase 9:</b> All Approved Service &amp; 20 km Location Pages<br/>
          <b style="color:#FCA5A5;">Phase 10:</b> Technical SEO, Schema, Sitemap &amp; Robots.txt<br/>
          <b style="color:#FCA5A5;">Phase 11:</b> 360px–1920px Responsive, API &amp; DB QA Testing<br/>
          <b style="color:#FCA5A5;">Phase 12:</b> Final Tested Delivery, Backups &amp; Documentation
        </div>
      </div>

      <div class="card-stone" style="padding:10px 12px;flex:1;display:flex;flex-direction:column;justify-content:space-between;border:1.5px solid var(--navy);">
        <div>
          <div class="sec-h" style="font-size:9pt;">✍️ Client Design Approval</div>
          <p style="font-size:6.6pt;color:var(--body);line-height:1.45;margin-bottom:8px;">
            Please review this proposal and confirm any visual adjustments or checklist answers before production coding begins.
          </p>
          <div style="display:grid;gap:7px;font-size:6.7pt;color:var(--navy);">
            <div style="border-bottom:1px solid #94A3B8;padding-bottom:6px;"><b>Client Name:</b></div>
            <div style="border-bottom:1px solid #94A3B8;padding-bottom:6px;"><b>Approval Status:</b> &nbsp; ☐ Approved &nbsp; ☐ Approved w/ Notes</div>
            <div style="border-bottom:1px solid #94A3B8;padding-bottom:6px;"><b>Date:</b></div>
          </div>
        </div>
        <div style="font-size:6pt;color:var(--muted);text-align:center;margin-top:6px;">
          Deliverable saved in <code>E:\NOVUS DRIVING SCHOOL\documentation\</code>
        </div>
      </div>
    </div>
  </div>
</section>

</body>
</html>`;

const htmlPath = path.join(DOCS_DIR, 'Novus-Driving-School-Website-Design-Proposal.html');
const pdfPath = path.join(DOCS_DIR, 'Novus-Driving-School-Website-Design-Proposal.pdf');

fs.writeFileSync(htmlPath, html, 'utf8');
console.log(`Wrote HTML source: ${htmlPath}`);

const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const fileUrl = 'file:///' + htmlPath.replace(/\\/g, '/').replace(/ /g, '%20');

execFileSync(
  chromePath,
  [
    '--headless=new',
    '--disable-gpu',
    '--no-sandbox',
    '--run-all-compositor-stages-before-draw',
    '--virtual-time-budget=6000',
    '--print-to-pdf-no-header',
    `--print-to-pdf=${pdfPath}`,
    fileUrl,
  ],
  { stdio: 'inherit' }
);

const stat = fs.statSync(pdfPath);
console.log(`SUCCESS! Generated PDF: ${pdfPath} (${(stat.size / 1024 / 1024).toFixed(2)} MB)`);
