import fs from 'node:fs';
import path from 'node:path';
import { getDb } from '../backend/src/db/connection.js';
import { PROJECT_ROOT } from '../backend/src/config/env.js';

const db = getDb();

db.run('UPDATE pages SET hero_image = ? WHERE slug = ?', '/images/hero-harrogate-driving.jpg', 'home');
db.run('UPDATE pages SET hero_image = ? WHERE slug = ?', '/images/about-harrogate-town.jpg', 'about');

const svcMap = {
  'manual-driving-lessons': ['/images/service-manual-yorkshire.jpg', 'Metallic orange manual tuition crossover driving along a North Yorkshire country road'],
  'automatic-driving-lessons': ['/images/service-automatic-roundabout.jpg', 'White Vauxhall Corsa style automatic hatchback navigating a sunny North Yorkshire roundabout'],
  'beginner-driving-lessons': ['/images/service-beginner-lesson.jpg', 'Friendly UK driving instructor guiding a beginner learner inside a right-hand-drive tuition car'],
  'refresher-driving-lessons': ['/images/service-refresher-motorway.jpg', 'Confident adult driver cruising smoothly on a sunny Yorkshire dual carriageway'],
  'nervous-driver-lessons': ['/images/service-nervous-driver.jpg', 'Calm, reassuring driving instructor explaining a junction to a relaxed learner driver'],
  'driving-test-preparation': ['/images/service-test-prep-pass.jpg', 'Happy UK learner driver celebrating a driving test pass beside a white automatic tuition car'],
};

for (const [slug, [url, alt]] of Object.entries(svcMap)) {
  db.run('UPDATE services SET image_url = ?, image_alt = ? WHERE slug = ?', url, alt, slug);
}

const locs = db.all('SELECT id, slug, postcode FROM locations');
for (const l of locs) {
  let img = '/images/location-yorkshire-market-town.jpg';
  if (['harrogate', 'oatlands', 'hookstone', 'rossett', 'harlow-hill', 'jennyfield', 'bilton', 'new-park'].includes(l.slug)) {
    img = '/images/about-harrogate-town.jpg';
  } else if (['knaresborough', 'starbeck', 'scotton', 'scriven', 'goldsborough', 'farnham', 'flaxby', 'staveley', 'arkendale'].includes(l.slug)) {
    img = '/images/location-knaresborough-viaduct.jpg';
  } else if (['pannal', 'killinghall', 'ripley', 'hampsthwaite', 'birstwith', 'darley', 'summerbridge', 'pateley-bridge', 'beckwithshaw', 'follifoot'].includes(l.slug)) {
    img = '/images/service-manual-yorkshire.jpg';
  } else if (l.postcode.startsWith('LS22') || l.postcode.startsWith('LS23') || l.postcode.startsWith('LS21') || l.slug === 'ripon' || l.slug === 'boroughbridge') {
    img = '/images/location-yorkshire-market-town.jpg';
  } else {
    img = '/images/service-automatic-roundabout.jpg';
  }
  db.run('UPDATE location_pages SET image_url = ? WHERE location_id = ?', img, l.id);
}

db.run('UPDATE seo_metadata SET og_image = ? WHERE og_image LIKE ?', '/images/hero-harrogate-driving.jpg', '/uploads/%');

const pubDir = path.join(PROJECT_ROOT, 'frontend', 'public', 'images');
const mediaList = [
  ['hero-harrogate-driving.jpg', 'Harrogate Learner & Instructor Hero', 'hero'],
  ['about-harrogate-town.jpg', 'Harrogate Victorian Stone Street & Stray', 'locations'],
  ['service-manual-yorkshire.jpg', 'Manual Tuition Crossover Yorkshire Road', 'fleet'],
  ['service-automatic-roundabout.jpg', 'Automatic Hatchback Roundabout North Yorkshire', 'fleet'],
  ['service-beginner-lesson.jpg', 'Beginner UK Right-Hand-Drive Cabin Lesson', 'services'],
  ['service-refresher-motorway.jpg', 'Refresher Driving Lesson Yorkshire Dual Carriageway', 'services'],
  ['service-nervous-driver.jpg', 'Calm Nervous Driver Coaching Session', 'services'],
  ['service-test-prep-pass.jpg', 'Driving Test Pass Celebration Knaresborough', 'services'],
  ['location-knaresborough-viaduct.jpg', 'Knaresborough Viaduct & River Nidd', 'locations'],
  ['location-yorkshire-market-town.jpg', 'Historic Yorkshire Market Town & Stone Bridge', 'locations'],
];

for (const [fname, title, cat] of mediaList) {
  const full = path.join(pubDir, fname);
  const size = fs.existsSync(full) ? fs.statSync(full).size : 0;
  db.run(
    `INSERT INTO media (filename, original_name, url, mime_type, size_bytes, alt_text, category)
     VALUES (?, ?, ?, 'image/jpeg', ?, ?, ?)
     ON CONFLICT(filename) DO UPDATE SET url = excluded.url, original_name = excluded.original_name, size_bytes = excluded.size_bytes`,
    fname,
    title,
    `/images/${fname}`,
    size,
    title,
    cat
  );
}

console.log(`Synced all ${mediaList.length} HD images across pages, ${Object.keys(svcMap).length} services, ${locs.length} locations, and media library!`);
