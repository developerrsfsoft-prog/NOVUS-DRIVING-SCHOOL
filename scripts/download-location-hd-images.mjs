import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROJECT_ROOT = path.resolve(__dirname, '..');

const INVENTORY_PATH = path.join(PROJECT_ROOT, 'seo', '20km-location-inventory.json');
const FRONTEND_LOC_DIR = path.join(PROJECT_ROOT, 'frontend', 'public', 'images', 'locations');
const UPLOADS_LOC_DIR = path.join(PROJECT_ROOT, 'uploads', 'locations');
const MANIFEST_PATH = path.join(PROJECT_ROOT, 'seo', 'location-images-manifest.json');

fs.mkdirSync(FRONTEND_LOC_DIR, { recursive: true });
fs.mkdirSync(UPLOADS_LOC_DIR, { recursive: true });

const USER_AGENT =
  'NovusDrivingSchoolLocationBot/1.0 (https://novusdrivingschool.co.uk; local-seo-assets) Node.js';

const BAD_TITLE_RE =
  /\b(map|locator|location|coat of arms|arms of|crest|flag|logo|badge|seal|plaque|signpost|street sign|road sign|milestone|postbox|post box|pillar box|letterbox|phone box|telephone box|gravestone|grave|tombstone|headstone|cemetery|memorial inscription|war memorial|interior|inside|nave|chancel|altar|pulpit|font|organ|stained glass|window|ceiling|pews|portrait|person|people|wedding|funeral|football|rugby|cricket|team|band|choir|timetable|diagram|chart|graph|os map|ordnance|survey|census|plan|drawing|sketch|engraving|painting|etching|postcard|old photo|190\d|191\d|192\d|193\d|194\d|195\d|196\d|18\d\d|black and white|b&w|monochrome|manhole|sewer|drain|bin|rubbish|skip|pylon|mast|trig point|bench|gate|stile|flower|mushroom|fungus|bird|sheep|cow|horse|dog|cat|butterfly|insect|tree trunk|bark|leaf|leaves|lichen|moss|stone wall detail|pub sign|inn sign|noticeboard|notice board|menu|leaflet|ticket|stamp|coin|clock face|sundial|weathervane|gargoyle|carving|statue|bust|shield|heraldry|census|parish boundary|ward|constituency|outline|icon|symbol)\b/i;

const GOOD_TITLE_RE =
  /\b(high street|street|road|lane|village|green|bridge|viaduct|market|square|centre|center|view|panorama|town|stray|valley|hills|bridge|houses|cottages|terrace|crossroads|junction|roundabout|station|hall|castle|abbey|cathedral|church|river|wharfe|nidd|ure|beck|harrogate|knaresborough|wetherby|ripon|otley|ilkley|yorkshire|dales|avenue|drive|crescent|parade|park|gardens|common|moor)\b/i;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function fetchJson(url, retries = 3) {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const res = await fetch(url, { headers: { 'User-Agent': USER_AGENT } });
      if (res.status === 429 || res.status >= 500) {
        await sleep(800 * attempt);
        continue;
      }
      if (!res.ok) return null;
      return await res.json();
    } catch {
      await sleep(500 * attempt);
    }
  }
  return null;
}

function scoreCandidate(title, width, height, locName, sourceBoost = 0) {
  if (!title || !width || !height) return -9999;
  const lower = title.toLowerCase();
  if (!/\.(jpe?g|webp|png)$/i.test(lower)) return -9999;
  if (BAD_TITLE_RE.test(lower)) return -9999;

  const aspect = width / height;
  if (aspect < 1.18 || aspect > 2.35) return -9999;
  if (width < 800 || height < 500) return -9999;

  let score = sourceBoost;

  // Strongly prefer true HD (>= 1200px wide)
  if (width >= 1600) score += 35;
  else if (width >= 1200) score += 28;
  else if (width >= 1000) score += 18;
  else score -= 35; // 800-999px only as fallback

  // Ideal 16:9 / 3:2 landscape ratio
  if (aspect >= 1.3 && aspect <= 1.85) score += 15;

  // Name match boost
  const cleanName = locName.toLowerCase().replace(/[^a-z0-9 ]/g, '');
  if (lower.includes(cleanName)) score += 45;
  else {
    const words = cleanName.split(' ').filter((w) => w.length > 3);
    if (words.some((w) => lower.includes(w))) score += 20;
  }

  // Scenic / street / townscape keywords
  const goodMatches = lower.match(new RegExp(GOOD_TITLE_RE.source, 'gi'));
  if (goodMatches) score += Math.min(30, goodMatches.length * 10);

  // Slightly penalize geograph only if a non-geograph iconic Commons photo exists with high res
  if (!lower.includes('geograph')) score += 6;

  return score;
}

function extractCandidates(pages, locName, sourceBoost, usedTitles) {
  const out = [];
  for (const p of Object.values(pages || {})) {
    if (!p?.title || usedTitles.has(p.title)) continue;
    const ii = p.imageinfo?.[0];
    if (!ii) continue;
    const mime = ii.mime || '';
    if (!['image/jpeg', 'image/webp', 'image/png'].includes(mime)) continue;
    const w = ii.width || 0;
    const h = ii.height || 0;
    const score = scoreCandidate(p.title, w, h, locName, sourceBoost);
    if (score <= -1000) continue;

    // Pick a crisp HD download URL (cap huge 6000px files at 1400px via thumburl, or use original if <= 1800px)
    const downloadUrl = w > 1800 && ii.thumburl ? ii.thumburl : ii.url;
    const meta = ii.extmetadata || {};
    out.push({
      title: p.title,
      width: w,
      height: h,
      downloadUrl,
      originalUrl: ii.url,
      descriptionUrl: ii.descriptionurl || '',
      license: meta.LicenseShortName?.value || 'Wikimedia Commons',
      artist: (meta.Artist?.value || '').replace(/<[^>]+>/g, '').trim().slice(0, 120),
      score,
    });
  }
  return out;
}

async function queryWikipediaLeadImage(loc, usedTitles) {
  const titles = [
    `${loc.name}, ${loc.county}`,
    `${loc.name}, Yorkshire`,
    `${loc.name}, Harrogate`,
    loc.name,
  ].join('|');

  const url = `https://en.wikipedia.org/w/api.php?action=query&titles=${encodeURIComponent(
    titles
  )}&prop=pageimages&piprop=name&redirects=1&format=json`;
  const data = await fetchJson(url);
  const fileNames = [];
  for (const p of Object.values(data?.query?.pages || {})) {
    if (p?.pageimage) fileNames.push(`File:${p.pageimage}`);
  }
  if (fileNames.length === 0) return [];

  const uniqueFiles = [...new Set(fileNames)].slice(0, 4).join('|');
  const infoUrl = `https://commons.wikimedia.org/w/api.php?action=query&titles=${encodeURIComponent(
    uniqueFiles
  )}&prop=imageinfo&iiprop=url|size|mime|extmetadata&iiurlwidth=1400&format=json`;
  const infoData = await fetchJson(infoUrl);
  return extractCandidates(infoData?.query?.pages, loc.name, 40, usedTitles);
}

async function queryCommonsSearch(query, locName, sourceBoost, usedTitles) {
  const url = `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrnamespace=6&gsrsearch=${encodeURIComponent(
    query
  )}&gsrlimit=25&prop=imageinfo&iiprop=url|size|mime|extmetadata&iiurlwidth=1400&format=json`;
  const data = await fetchJson(url);
  return extractCandidates(data?.query?.pages, locName, sourceBoost, usedTitles);
}

async function queryCommonsGeo(lat, lng, radius, locName, sourceBoost, usedTitles) {
  const url = `https://commons.wikimedia.org/w/api.php?action=query&generator=geosearch&ggsnamespace=6&ggscoord=${lat}|${lng}&ggsradius=${radius}&ggslimit=50&prop=imageinfo&iiprop=url|size|mime|extmetadata&iiurlwidth=1400&format=json`;
  const data = await fetchJson(url);
  return extractCandidates(data?.query?.pages, locName, sourceBoost, usedTitles);
}

async function downloadImageFile(url, destPath, retries = 3) {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const res = await fetch(url, {
        headers: { 'User-Agent': USER_AGENT, Accept: 'image/jpeg,image/webp,image/*;q=0.8' },
      });
      if (res.status === 429 || res.status >= 500) {
        await sleep(1200 * attempt);
        continue;
      }
      if (!res.ok) return false;
      const buf = Buffer.from(await res.arrayBuffer());
      // Validate real JPEG/PNG/WebP header and sensible file size (> 25 KB)
      if (buf.length < 25000) return false;
      const isJpg = buf[0] === 0xff && buf[1] === 0xd8;
      const isPng = buf[0] === 0x89 && buf[1] === 0x50;
      const isWebp = buf.slice(0, 4).toString('ascii') === 'RIFF';
      if (!isJpg && !isPng && !isWebp) return false;
      fs.writeFileSync(destPath, buf);
      return buf.length;
    } catch {
      await sleep(800 * attempt);
    }
  }
  return false;
}

async function main() {
  const inv = JSON.parse(fs.readFileSync(INVENTORY_PATH, 'utf-8'));
  const eligible = inv.locations.filter((l) => l.eligible && l.distKm <= 20.0);
  console.log(`Downloading real HD photographs for ${eligible.length} verified locations...`);

  // Load existing manifest if resuming
  let manifest = {};
  if (fs.existsSync(MANIFEST_PATH)) {
    try {
      manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf-8'));
    } catch {
      manifest = {};
    }
  }

  const usedTitles = new Set(
    Object.values(manifest)
      .map((m) => m.commonsTitle)
      .filter(Boolean)
  );

  let okCount = 0;
  let hdCount = 0;
  const failed = [];

  for (let i = 0; i < eligible.length; i++) {
    const loc = eligible[i];
    const slug = loc.urlSlug.replace(/^\/areas-we-cover\/|\/$/g, '');
    const destFront = path.join(FRONTEND_LOC_DIR, `${slug}.jpg`);
    const destUpload = path.join(UPLOADS_LOC_DIR, `${slug}.jpg`);

    // Skip if already downloaded validly & recorded in manifest with >= 1000px
    if (
      manifest[slug] &&
      manifest[slug].width >= 1000 &&
      fs.existsSync(destFront) &&
      fs.statSync(destFront).size > 30000
    ) {
      if (!fs.existsSync(destUpload)) fs.copyFileSync(destFront, destUpload);
      okCount++;
      hdCount++;
      console.log(`[${i + 1}/${eligible.length}] SKIP (already HD) ${slug}: ${manifest[slug].width}x${manifest[slug].height}`);
      continue;
    }

    const candidates = [];

    // 1. Wikipedia lead image for iconic towns/villages
    const wikiCands = await queryWikipediaLeadImage(loc, usedTitles);
    candidates.push(...wikiCands);

    // 2. Commons search by exact place + Yorkshire / Harrogate
    const searchQuery =
      loc.type === 'Suburb'
        ? `"${loc.name}" Harrogate`
        : `"${loc.name}" "${loc.county}"`;
    const s1 = await queryCommonsSearch(searchQuery, loc.name, 25, usedTitles);
    candidates.push(...s1);

    if (candidates.filter((c) => c.width >= 1000).length < 2) {
      const s2 = await queryCommonsSearch(`"${loc.name}" Yorkshire`, loc.name, 18, usedTitles);
      candidates.push(...s2);
    }

    // 3. Geotagged Commons photos right at exact lat/lng
    if (candidates.filter((c) => c.width >= 1000).length < 3) {
      const g1 = await queryCommonsGeo(loc.lat, loc.lng, 1500, loc.name, 15, usedTitles);
      candidates.push(...g1);
    }
    if (candidates.filter((c) => c.width >= 1000).length < 1) {
      const g2 = await queryCommonsGeo(loc.lat, loc.lng, 3000, loc.name, 5, usedTitles);
      candidates.push(...g2);
    }
    if (candidates.filter((c) => c.width >= 1000).length < 1) {
      const g3 = await queryCommonsGeo(loc.lat, loc.lng, 5000, loc.name, 0, usedTitles);
      candidates.push(...g3);
    }

    // Deduplicate by title and sort highest score first
    const byTitle = new Map();
    for (const c of candidates) {
      const prev = byTitle.get(c.title);
      if (!prev || c.score > prev.score) byTitle.set(c.title, c);
    }
    const ranked = [...byTitle.values()].sort((a, b) => b.score - a.score);

    let saved = null;
    for (const cand of ranked.slice(0, 6)) {
      const bytes = await downloadImageFile(cand.downloadUrl, destFront);
      if (bytes) {
        fs.copyFileSync(destFront, destUpload);
        usedTitles.add(cand.title);
        saved = { ...cand, bytes };
        break;
      }
      await sleep(250);
    }

    if (saved) {
      okCount++;
      if (saved.width >= 1000) hdCount++;
      manifest[slug] = {
        slug,
        name: loc.name,
        county: loc.county,
        postcode: loc.postcode,
        localPath: `/images/locations/${slug}.jpg`,
        uploadsPath: `/uploads/locations/${slug}.jpg`,
        commonsTitle: saved.title,
        width: saved.width,
        height: saved.height,
        bytes: saved.bytes,
        license: saved.license,
        artist: saved.artist,
        sourceUrl: saved.descriptionUrl || saved.originalUrl,
      };
      fs.writeFileSync(MANIFEST_PATH, JSON.stringify(manifest, null, 2));
      console.log(
        `[${i + 1}/${eligible.length}] OK ${slug} (${saved.width}x${saved.height}, ${Math.round(
          saved.bytes / 1024
        )} KB) <- ${saved.title}`
      );
    } else {
      failed.push(slug);
      console.log(`[${i + 1}/${eligible.length}] FAIL ${slug} (${ranked.length} candidates)`);
    }

    // Polite throttle to avoid Wikimedia rate limits
    await sleep(220);
  }

  console.log(`\nDONE: ${okCount}/${eligible.length} downloaded (${hdCount} >= 1000px HD). Failed: ${failed.length}`);
  if (failed.length) console.log('Failed slugs:', failed.join(', '));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
