import fs from 'node:fs';
import path from 'node:path';
import { getDb } from '../backend/src/db/connection.js';
import { PROJECT_ROOT } from '../backend/src/config/env.js';

const db = getDb();

// Publish ALL verified <= 20 km communities in SQLite
db.run('UPDATE locations SET is_published = 1 WHERE is_within_20km = 1');

const locations = db.all(
  `SELECT l.*, lp.h1_heading, lp.seo_title, lp.meta_description, lp.intro_paragraph,
          lp.local_driving_info, lp.local_area_guide, lp.landmarks_json, lp.test_centre_notes,
          lp.faqs_json, lp.image_url, lp.image_alt
   FROM locations l
   LEFT JOIN location_pages lp ON lp.location_id = l.id
   WHERE l.is_published = 1 AND l.is_within_20km = 1
   ORDER BY l.distance_km ASC, l.name ASC`
);

const exportRows = locations.map((r) => ({
  id: r.id,
  location_code: r.location_code,
  slug: r.slug,
  name: r.name,
  location_type: r.location_type,
  county: r.county,
  postcode: r.postcode,
  latitude: r.latitude,
  longitude: r.longitude,
  distance_km: r.distance_km,
  direction: r.direction,
  tier: r.tier,
  is_within_20km: r.is_within_20km,
  main_keyword: r.main_keyword,
  supporting_keywords: r.supporting_keywords,
  is_published: r.is_published,
  h1_heading: r.h1_heading,
  seo_title: r.seo_title,
  meta_description: r.meta_description,
  intro_paragraph: r.intro_paragraph,
  local_driving_info: r.local_driving_info,
  local_area_guide: r.local_area_guide,
  landmarks: JSON.parse(r.landmarks_json || '[]'),
  test_centre_notes: r.test_centre_notes,
  faqs: JSON.parse(r.faqs_json || '[]'),
  image_url: r.image_url || '/images/about-harrogate-town.jpg',
  image_alt: r.image_alt || `Driving lessons in ${r.name}`,
}));

const publicDataDir = path.join(PROJECT_ROOT, 'frontend', 'public', 'data');
fs.mkdirSync(publicDataDir, { recursive: true });
fs.writeFileSync(path.join(publicDataDir, 'verified-locations.json'), JSON.stringify(exportRows), 'utf8');

const primarySlim = exportRows
  .filter((r) => r.tier === 'primary')
  .slice(0, 16)
  .map((r) => ({
    id: r.id,
    location_code: r.location_code,
    slug: r.slug,
    name: r.name,
    location_type: r.location_type,
    county: r.county,
    postcode: r.postcode,
    latitude: r.latitude,
    longitude: r.longitude,
    distance_km: r.distance_km,
    direction: r.direction,
    tier: r.tier,
    is_within_20km: 1,
    main_keyword: r.main_keyword,
    supporting_keywords: '',
    is_published: 1,
  }));

const outDir = path.join(PROJECT_ROOT, 'frontend', 'src', 'data');
fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(
  path.join(outDir, 'verifiedLocations.ts'),
  `import type { LocationItem, LocationPageContent } from '../types';

export interface VerifiedLocationBundle extends LocationItem {
  intro_paragraph: string;
  local_driving_info: string;
  local_area_guide: string;
  landmarks: string[];
  test_centre_notes: string;
  faqs: { question: string; answer: string }[];
}

export const PRIMARY_LOCATIONS: LocationItem[] = ${JSON.stringify(primarySlim, null, 2)};

let cachedAll: VerifiedLocationBundle[] | null = null;

export async function loadFallbackLocations(): Promise<VerifiedLocationBundle[]> {
  if (cachedAll) return cachedAll;
  const res = await fetch('/data/verified-locations.json');
  if (!res.ok) return [];
  cachedAll = (await res.json()) as VerifiedLocationBundle[];
  return cachedAll;
}

export async function getFallbackLocationBySlug(slug: string): Promise<{
  location: LocationItem;
  content: LocationPageContent;
  nearbyLocations: LocationItem[];
} | null> {
  const all = await loadFallbackLocations();
  const found = all.find((l) => l.slug === slug);
  if (!found) return null;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dist = (aLat: number, aLng: number, bLat: number, bLng: number) => {
    const R = 6371.0088;
    const dLat = toRad(bLat - aLat);
    const dLon = toRad(bLng - aLng);
    const x = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(aLat)) * Math.cos(toRad(bLat)) * Math.sin(dLon / 2) ** 2;
    return Number((R * 2 * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x))).toFixed(2));
  };
  const nearbyLocations = all
    .filter((o) => o.slug !== found.slug)
    .map((o) => ({ ...o, proximityKm: dist(found.latitude, found.longitude, o.latitude, o.longitude) }))
    .sort((a, b) => (a.proximityKm || 0) - (b.proximityKm || 0))
    .slice(0, 6);

  return {
    location: found,
    content: {
      id: found.id,
      location_id: found.id,
      h1_heading: found.h1_heading || \`Driving Lessons in \${found.name} (\${found.postcode})\`,
      seo_title: found.seo_title || \`Driving Lessons \${found.name} | Novus Driving School\`,
      meta_description: found.meta_description || '',
      intro_paragraph: found.intro_paragraph,
      local_driving_info: found.local_driving_info,
      local_area_guide: found.local_area_guide,
      landmarks: found.landmarks,
      test_centre_notes: found.test_centre_notes,
      faqs: found.faqs,
      image_url: found.image_url || '/images/about-harrogate-town.jpg',
      image_alt: found.image_alt || \`Driving lessons in \${found.name}\`,
    },
    nearbyLocations,
  };
}
`,
  'utf8'
);

console.log(`Generated lightweight verified-locations.json (${exportRows.length} areas) + slim verifiedLocations.ts!`);
