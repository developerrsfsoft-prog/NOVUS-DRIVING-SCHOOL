import type { LocationItem, LocationPageContent } from '../types';

export interface VerifiedLocationBundle extends LocationItem {
  intro_paragraph: string;
  local_driving_info: string;
  local_area_guide: string;
  landmarks: string[];
  test_centre_notes: string;
  faqs: { question: string; answer: string }[];
}

export const PRIMARY_LOCATIONS: LocationItem[] = [
  {
    "id": 1,
    "location_code": "LOC-001",
    "slug": "oatlands",
    "name": "Oatlands",
    "location_type": "Suburb",
    "county": "North Yorkshire",
    "postcode": "HG2",
    "latitude": 53.9766,
    "longitude": -1.5265,
    "distance_km": 0.86,
    "direction": "SE",
    "tier": "primary",
    "is_within_20km": 1,
    "main_keyword": "Driving Lessons Oatlands",
    "supporting_keywords": "Driving School in Oatlands; Driving Instructor Oatlands; Manual Driving Lessons Oatlands; Automatic Driving Lessons Oatlands; Learn to Drive in Oatlands",
    "is_published": 1,
    "image_url": "/images/locations/oatlands.jpg",
    "image_alt": "Oatlands, North Yorkshire (HG2) — driving lessons area covered by Novus Driving School Harrogate"
  },
  {
    "id": 2,
    "location_code": "LOC-002",
    "slug": "harrogate",
    "name": "Harrogate",
    "location_type": "Town",
    "county": "North Yorkshire",
    "postcode": "HG1 / HG2",
    "latitude": 53.9921,
    "longitude": -1.5418,
    "distance_km": 1.19,
    "direction": "N",
    "tier": "primary",
    "is_within_20km": 1,
    "main_keyword": "Driving Lessons Harrogate",
    "supporting_keywords": "Driving School in Harrogate; Driving Instructor Harrogate; Manual Driving Lessons Harrogate; Automatic Driving Lessons Harrogate; Learn to Drive in Harrogate",
    "is_published": 1,
    "image_url": "/images/locations/harrogate.jpg",
    "image_alt": "Harrogate, North Yorkshire (HG1 / HG2) — driving lessons area covered by Novus Driving School Harrogate"
  },
  {
    "id": 3,
    "location_code": "LOC-003",
    "slug": "hookstone",
    "name": "Hookstone",
    "location_type": "Suburb",
    "county": "North Yorkshire",
    "postcode": "HG2",
    "latitude": 53.9866,
    "longitude": -1.515,
    "distance_km": 1.46,
    "direction": "E",
    "tier": "primary",
    "is_within_20km": 1,
    "main_keyword": "Driving Lessons Hookstone",
    "supporting_keywords": "Driving School in Hookstone; Driving Instructor Hookstone; Manual Driving Lessons Hookstone; Automatic Driving Lessons Hookstone; Learn to Drive in Hookstone",
    "is_published": 1,
    "image_url": "/images/locations/hookstone.jpg",
    "image_alt": "Hookstone, North Yorkshire (HG2) — driving lessons area covered by Novus Driving School Harrogate"
  },
  {
    "id": 4,
    "location_code": "LOC-004",
    "slug": "rossett",
    "name": "Rossett",
    "location_type": "Suburb",
    "county": "North Yorkshire",
    "postcode": "HG2",
    "latitude": 53.9728,
    "longitude": -1.554,
    "distance_km": 1.57,
    "direction": "SW",
    "tier": "primary",
    "is_within_20km": 1,
    "main_keyword": "Driving Lessons Rossett",
    "supporting_keywords": "Driving School in Rossett; Driving Instructor Rossett; Manual Driving Lessons Rossett; Automatic Driving Lessons Rossett; Learn to Drive in Rossett",
    "is_published": 1,
    "image_url": "/images/locations/rossett.jpg",
    "image_alt": "Rossett, North Yorkshire (HG2) — driving lessons area covered by Novus Driving School Harrogate"
  },
  {
    "id": 5,
    "location_code": "LOC-005",
    "slug": "harlow-hill",
    "name": "Harlow Hill",
    "location_type": "Suburb",
    "county": "North Yorkshire",
    "postcode": "HG2",
    "latitude": 53.9804,
    "longitude": -1.5625,
    "distance_km": 1.75,
    "direction": "W",
    "tier": "primary",
    "is_within_20km": 1,
    "main_keyword": "Driving Lessons Harlow Hill",
    "supporting_keywords": "Driving School in Harlow Hill; Driving Instructor Harlow Hill; Manual Driving Lessons Harlow Hill; Automatic Driving Lessons Harlow Hill; Learn to Drive in Harlow Hill",
    "is_published": 1,
    "image_url": "/images/locations/harlow-hill.jpg",
    "image_alt": "Harlow Hill, North Yorkshire (HG2) — driving lessons area covered by Novus Driving School Harrogate"
  },
  {
    "id": 7,
    "location_code": "LOC-007",
    "slug": "pannal",
    "name": "Pannal",
    "location_type": "Village",
    "county": "North Yorkshire",
    "postcode": "HG3",
    "latitude": 53.9582,
    "longitude": -1.5393,
    "distance_km": 2.66,
    "direction": "S",
    "tier": "primary",
    "is_within_20km": 1,
    "main_keyword": "Driving Lessons Pannal",
    "supporting_keywords": "Driving School in Pannal; Driving Instructor Pannal; Manual Driving Lessons Pannal; Automatic Driving Lessons Pannal; Learn to Drive in Pannal",
    "is_published": 1,
    "image_url": "/images/locations/pannal.jpg",
    "image_alt": "Pannal, North Yorkshire (HG3) — driving lessons area covered by Novus Driving School Harrogate"
  },
  {
    "id": 10,
    "location_code": "LOC-010",
    "slug": "starbeck",
    "name": "Starbeck",
    "location_type": "Suburb",
    "county": "North Yorkshire",
    "postcode": "HG1 / HG2",
    "latitude": 54.004,
    "longitude": -1.509,
    "distance_km": 3.01,
    "direction": "NE",
    "tier": "primary",
    "is_within_20km": 1,
    "main_keyword": "Driving Lessons Starbeck",
    "supporting_keywords": "Driving School in Starbeck; Driving Instructor Starbeck; Manual Driving Lessons Starbeck; Automatic Driving Lessons Starbeck; Learn to Drive in Starbeck",
    "is_published": 1,
    "image_url": "/images/locations/starbeck.jpg",
    "image_alt": "Starbeck, North Yorkshire (HG1 / HG2) — driving lessons area covered by Novus Driving School Harrogate"
  },
  {
    "id": 11,
    "location_code": "LOC-011",
    "slug": "jennyfield",
    "name": "Jennyfield",
    "location_type": "Suburb",
    "county": "North Yorkshire",
    "postcode": "HG3",
    "latitude": 54.0032,
    "longitude": -1.5666,
    "distance_km": 3.1,
    "direction": "NW",
    "tier": "primary",
    "is_within_20km": 1,
    "main_keyword": "Driving Lessons Jennyfield",
    "supporting_keywords": "Driving School in Jennyfield; Driving Instructor Jennyfield; Manual Driving Lessons Jennyfield; Automatic Driving Lessons Jennyfield; Learn to Drive in Jennyfield",
    "is_published": 1,
    "image_url": "/images/locations/jennyfield.jpg",
    "image_alt": "Jennyfield, North Yorkshire (HG3) — driving lessons area covered by Novus Driving School Harrogate"
  },
  {
    "id": 12,
    "location_code": "LOC-012",
    "slug": "bilton",
    "name": "Bilton",
    "location_type": "Suburb",
    "county": "North Yorkshire",
    "postcode": "HG1",
    "latitude": 54.0103,
    "longitude": -1.5344,
    "distance_km": 3.15,
    "direction": "N",
    "tier": "primary",
    "is_within_20km": 1,
    "main_keyword": "Driving Lessons Bilton",
    "supporting_keywords": "Driving School in Bilton; Driving Instructor Bilton; Manual Driving Lessons Bilton; Automatic Driving Lessons Bilton; Learn to Drive in Bilton",
    "is_published": 1,
    "image_url": "/images/locations/bilton.jpg",
    "image_alt": "Bilton, North Yorkshire (HG1) — driving lessons area covered by Novus Driving School Harrogate"
  },
  {
    "id": 13,
    "location_code": "LOC-013",
    "slug": "killinghall",
    "name": "Killinghall",
    "location_type": "Village",
    "county": "North Yorkshire",
    "postcode": "HG3",
    "latitude": 54.0228,
    "longitude": -1.5639,
    "distance_km": 4.89,
    "direction": "N",
    "tier": "primary",
    "is_within_20km": 1,
    "main_keyword": "Driving Lessons Killinghall",
    "supporting_keywords": "Driving School in Killinghall; Driving Instructor Killinghall; Manual Driving Lessons Killinghall; Automatic Driving Lessons Killinghall; Learn to Drive in Killinghall",
    "is_published": 1,
    "image_url": "/images/locations/killinghall.jpg",
    "image_alt": "Killinghall, North Yorkshire (HG3) — driving lessons area covered by Novus Driving School Harrogate"
  },
  {
    "id": 16,
    "location_code": "LOC-016",
    "slug": "knaresborough",
    "name": "Knaresborough",
    "location_type": "Market Town",
    "county": "North Yorkshire",
    "postcode": "HG5",
    "latitude": 54.0091,
    "longitude": -1.4685,
    "distance_km": 5.33,
    "direction": "NE",
    "tier": "primary",
    "is_within_20km": 1,
    "main_keyword": "Driving Lessons Knaresborough",
    "supporting_keywords": "Driving School in Knaresborough; Driving Instructor Knaresborough; Manual Driving Lessons Knaresborough; Automatic Driving Lessons Knaresborough; Learn to Drive in Knaresborough",
    "is_published": 1,
    "image_url": "/images/locations/knaresborough.jpg",
    "image_alt": "Knaresborough, North Yorkshire (HG5) — driving lessons area covered by Novus Driving School Harrogate"
  },
  {
    "id": 39,
    "location_code": "LOC-039",
    "slug": "wetherby",
    "name": "Wetherby",
    "location_type": "Market Town",
    "county": "West Yorkshire",
    "postcode": "LS22",
    "latitude": 53.9283,
    "longitude": -1.3861,
    "distance_km": 11.48,
    "direction": "SE",
    "tier": "primary",
    "is_within_20km": 1,
    "main_keyword": "Driving Lessons Wetherby",
    "supporting_keywords": "Driving School in Wetherby; Driving Instructor Wetherby; Manual Driving Lessons Wetherby; Automatic Driving Lessons Wetherby; Learn to Drive in Wetherby",
    "is_published": 1,
    "image_url": "/images/locations/wetherby.jpg",
    "image_alt": "Wetherby, West Yorkshire (LS22) — driving lessons area covered by Novus Driving School Harrogate"
  },
  {
    "id": 47,
    "location_code": "LOC-047",
    "slug": "otley",
    "name": "Otley",
    "location_type": "Market Town",
    "county": "West Yorkshire",
    "postcode": "LS21",
    "latitude": 53.9056,
    "longitude": -1.6944,
    "distance_km": 13.41,
    "direction": "SW",
    "tier": "primary",
    "is_within_20km": 1,
    "main_keyword": "Driving Lessons Otley",
    "supporting_keywords": "Driving School in Otley; Driving Instructor Otley; Manual Driving Lessons Otley; Automatic Driving Lessons Otley; Learn to Drive in Otley",
    "is_published": 1,
    "image_url": "/images/locations/otley.jpg",
    "image_alt": "Otley, West Yorkshire (LS21) — driving lessons area covered by Novus Driving School Harrogate"
  },
  {
    "id": 52,
    "location_code": "LOC-052",
    "slug": "boston-spa",
    "name": "Boston Spa",
    "location_type": "Village / Town",
    "county": "West Yorkshire",
    "postcode": "LS23",
    "latitude": 53.9057,
    "longitude": -1.3563,
    "distance_km": 14.49,
    "direction": "SE",
    "tier": "primary",
    "is_within_20km": 1,
    "main_keyword": "Driving Lessons Boston Spa",
    "supporting_keywords": "Driving School in Boston Spa; Driving Instructor Boston Spa; Manual Driving Lessons Boston Spa; Automatic Driving Lessons Boston Spa; Learn to Drive in Boston Spa",
    "is_published": 1,
    "image_url": "/images/locations/boston-spa.jpg",
    "image_alt": "Boston Spa, West Yorkshire (LS23) — driving lessons area covered by Novus Driving School Harrogate"
  },
  {
    "id": 57,
    "location_code": "LOC-057",
    "slug": "boroughbridge",
    "name": "Boroughbridge",
    "location_type": "Market Town",
    "county": "North Yorkshire",
    "postcode": "YO51",
    "latitude": 54.0942,
    "longitude": -1.3954,
    "distance_km": 15.48,
    "direction": "NE",
    "tier": "primary",
    "is_within_20km": 1,
    "main_keyword": "Driving Lessons Boroughbridge",
    "supporting_keywords": "Driving School in Boroughbridge; Driving Instructor Boroughbridge; Manual Driving Lessons Boroughbridge; Automatic Driving Lessons Boroughbridge; Learn to Drive in Boroughbridge",
    "is_published": 1,
    "image_url": "/images/locations/boroughbridge.jpg",
    "image_alt": "Boroughbridge, North Yorkshire (YO51) — driving lessons area covered by Novus Driving School Harrogate"
  },
  {
    "id": 71,
    "location_code": "LOC-071",
    "slug": "ripon",
    "name": "Ripon",
    "location_type": "City",
    "county": "North Yorkshire",
    "postcode": "HG4",
    "latitude": 54.1358,
    "longitude": -1.5283,
    "distance_km": 17.11,
    "direction": "N",
    "tier": "primary",
    "is_within_20km": 1,
    "main_keyword": "Driving Lessons Ripon",
    "supporting_keywords": "Driving School in Ripon; Driving Instructor Ripon; Manual Driving Lessons Ripon; Automatic Driving Lessons Ripon; Learn to Drive in Ripon",
    "is_published": 1,
    "image_url": "/images/locations/ripon.jpg",
    "image_alt": "Ripon, North Yorkshire (HG4) — driving lessons area covered by Novus Driving School Harrogate"
  }
];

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
      h1_heading: found.h1_heading || `Driving Lessons in ${found.name} (${found.postcode})`,
      seo_title: found.seo_title || `Driving Lessons ${found.name} | Novus Driving School`,
      meta_description: found.meta_description || '',
      intro_paragraph: found.intro_paragraph,
      local_driving_info: found.local_driving_info,
      local_area_guide: found.local_area_guide,
      landmarks: found.landmarks,
      test_centre_notes: found.test_centre_notes,
      faqs: found.faqs,
      image_url: found.image_url || `/images/locations/${found.slug}.jpg`,
      image_alt: found.image_alt || `Driving lessons in ${found.name}`,
    },
    nearbyLocations,
  };
}
