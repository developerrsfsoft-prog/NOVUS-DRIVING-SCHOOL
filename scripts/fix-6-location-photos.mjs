import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROJECT_ROOT = path.resolve(__dirname, '..');

const INVENTORY_PATH = path.join(PROJECT_ROOT, 'seo', '20km-location-inventory.json');
const MANIFEST_PATH = path.join(PROJECT_ROOT, 'seo', 'location-images-manifest.json');
const FRONTEND_LOC_DIR = path.join(PROJECT_ROOT, 'frontend', 'public', 'images', 'locations');
const UPLOADS_LOC_DIR = path.join(PROJECT_ROOT, 'uploads', 'locations');

const UA = 'NovusDrivingSchoolLocationBot/1.0 (https://novusdrivingschool.co.uk; local-seo-assets) Node.js';

const TARGETS = {
  harrogate: { queries: ['"Harrogate" "Stray" Yorkshire', '"Montpellier Hill" Harrogate', '"Bettys" Harrogate'], geoRadius: 1200 },
  farnham: { queries: ['"Farnham" "North Yorkshire"', '"Farnham" Knaresborough'], geoRadius: 1500 },
  adel: { queries: ['"Adel" "Leeds" Yorkshire', '"Adel" church Leeds'], geoRadius: 1800 },
  shadwell: { queries: ['"Shadwell" "Leeds" Yorkshire', '"Shadwell" "Main Street" Leeds'], geoRadius: 1800 },
  walton: { queries: ['"Walton" "Wetherby"', '"Walton" "LS23"'], geoRadius: 1800 },
  dishforth: { queries: ['"Dishforth" village "North Yorkshire"', '"Dishforth" "Main Street"'], geoRadius: 1800 },
};

const BAD_RE = /\b(map|locator|coat of arms|crest|flag|logo|plaque|signpost|postbox|gravestone|grave|interior|organ|stained glass|portrait|people|diagram|19\d\d|18\d\d|monochrome|b&w|bench|stile|gate|runway|airfield)\b/i;

async function fetchJson(url) {
  const res = await fetch(url, { headers: { 'User-Agent': UA } });
  return res.ok ? res.json() : null;
}

async function main() {
  const inv = JSON.parse(fs.readFileSync(INVENTORY_PATH, 'utf-8'));
  const manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf-8'));

  for (const [slug, cfg] of Object.entries(TARGETS)) {
    const loc = inv.locations.find((l) => l.urlSlug.replace(/^\/areas-we-cover\/|\/$/g, '') === slug);
    const cands = [];

    // 1. Geotagged strictly at exact Yorkshire lat/lng first (guaranteed right place!)
    const geoUrl = `https://commons.wikimedia.org/w/api.php?action=query&generator=geosearch&ggsnamespace=6&ggscoord=${loc.lat}|${loc.lng}&ggsradius=${cfg.geoRadius}&ggslimit=50&prop=imageinfo&iiprop=url|size|mime|extmetadata&iiurlwidth=1400&format=json`;
    const geoData = await fetchJson(geoUrl);
    for (const p of Object.values(geoData?.query?.pages || {})) {
      const ii = p.imageinfo?.[0];
      if (!ii || ii.mime !== 'image/jpeg' || ii.width < 1000) continue;
      const asp = ii.width / ii.height;
      if (asp < 1.2 || asp > 2.2 || BAD_RE.test(p.title)) continue;
      cands.push({ title: p.title, ii, score: 100 + (ii.width >= 1600 ? 30 : 15) + (p.title.toLowerCase().includes(loc.name.toLowerCase()) ? 35 : 0) });
    }

    // 2. Explicit Yorkshire search queries
    for (const q of cfg.queries) {
      const sUrl = `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrnamespace=6&gsrsearch=${encodeURIComponent(q)}&gsrlimit=20&prop=imageinfo&iiprop=url|size|mime|extmetadata&iiurlwidth=1400&format=json`;
      const sData = await fetchJson(sUrl);
      for (const p of Object.values(sData?.query?.pages || {})) {
        const ii = p.imageinfo?.[0];
        if (!ii || ii.mime !== 'image/jpeg' || ii.width < 1000) continue;
        const asp = ii.width / ii.height;
        if (asp < 1.2 || asp > 2.2 || BAD_RE.test(p.title)) continue;
        // Must mention Yorkshire, Leeds, Harrogate, Wetherby, Knaresborough, or geograph
        if (!/(yorkshire|leeds|harrogate|wetherby|knaresborough|geograph|stray|montpellier|dishforth|farnham|adel|shadwell|walton)/i.test(p.title)) continue;
        cands.push({ title: p.title, ii, score: 90 + (ii.width >= 1600 ? 25 : 10) });
      }
    }

    cands.sort((a, b) => b.score - a.score);
    for (const c of cands.slice(0, 6)) {
      const dlUrl = c.ii.width > 1800 && c.ii.thumburl ? c.ii.thumburl : c.ii.url;
      const res = await fetch(dlUrl, { headers: { 'User-Agent': UA } });
      if (!res.ok) continue;
      const buf = Buffer.from(await res.arrayBuffer());
      if (buf.length < 30000 || buf[0] !== 0xff || buf[1] !== 0xd8) continue;

      const destFront = path.join(FRONTEND_LOC_DIR, `${slug}.jpg`);
      const destUpload = path.join(UPLOADS_LOC_DIR, `${slug}.jpg`);
      fs.writeFileSync(destFront, buf);
      fs.writeFileSync(destUpload, buf);

      const meta = c.ii.extmetadata || {};
      manifest[slug] = {
        slug,
        name: loc.name,
        county: loc.county,
        postcode: loc.postcode,
        localPath: `/images/locations/${slug}.jpg`,
        uploadsPath: `/uploads/locations/${slug}.jpg`,
        commonsTitle: c.title,
        width: c.ii.width,
        height: c.ii.height,
        bytes: buf.length,
        license: meta.LicenseShortName?.value || 'Wikimedia Commons',
        artist: (meta.Artist?.value || '').replace(/<[^>]+>/g, '').trim().slice(0, 120),
        sourceUrl: c.ii.descriptionurl || c.ii.url,
      };
      console.log(`FIXED ${slug} (${c.ii.width}x${c.ii.height}, ${Math.round(buf.length / 1024)} KB) <- ${c.title}`);
      break;
    }
  }

  fs.writeFileSync(MANIFEST_PATH, JSON.stringify(manifest, null, 2));
}

main().catch((e) => { console.error(e); process.exit(1); });
