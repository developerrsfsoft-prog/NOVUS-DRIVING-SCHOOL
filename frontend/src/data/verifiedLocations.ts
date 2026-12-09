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
    "supporting_keywords": "",
    "is_published": 1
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
    "supporting_keywords": "",
    "is_published": 1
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
    "supporting_keywords": "",
    "is_published": 1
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
    "supporting_keywords": "",
    "is_published": 1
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
    "supporting_keywords": "",
    "is_published": 1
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
    "supporting_keywords": "",
    "is_published": 1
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
    "supporting_keywords": "",
    "is_published": 1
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
    "supporting_keywords": "",
    "is_published": 1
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
    "supporting_keywords": "",
    "is_published": 1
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
    "supporting_keywords": "",
    "is_published": 1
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
    "supporting_keywords": "",
    "is_published": 1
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
    "supporting_keywords": "",
    "is_published": 1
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
    "supporting_keywords": "",
    "is_published": 1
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
    "supporting_keywords": "",
    "is_published": 1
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
    "supporting_keywords": "",
    "is_published": 1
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
    "supporting_keywords": "",
    "is_published": 1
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
      image_url: found.image_url || '/images/about-harrogate-town.jpg',
      image_alt: found.image_alt || `Driving lessons in ${found.name}`,
    },
    nearbyLocations,
  };
}
