export interface WebsiteSettings {
  business_name: string;
  tagline: string;
  address_line: string;
  plus_code: string;
  latitude: string;
  longitude: string;
  phone_display: string;
  phone_international: string;
  whatsapp_number: string;
  email: string;
  google_maps_url: string;
  facebook_url: string;
  google_rating: string;
  google_review_count: string;
  facebook_followers: string;
  instructor_name: string;
  test_centre_name: string;
  test_centre_address: string;
  hours_monday: string;
  hours_tuesday: string;
  hours_wednesday: string;
  hours_thursday: string;
  hours_friday: string;
  hours_saturday: string;
  hours_sunday: string;
  brand_primary_color: string;
  brand_accent_color: string;
  logo_url: string;
  site_url: string;
  default_seo_title: string;
  default_meta_description: string;
  sitemap_enabled: string;
  maintenance_mode: string;
  pricing_note: string;
  [key: string]: string;
}

export interface ServiceItem {
  id: number;
  slug: string;
  name: string;
  short_title: string;
  category: string;
  badge: string;
  summary: string;
  description: string;
  vehicle_info: string;
  highlights: string[];
  curriculum: { stage: string; detail: string }[];
  faqs: { question: string; answer: string }[];
  price_note: string;
  image_url: string;
  image_alt: string;
  seo_title: string;
  meta_description: string;
  display_order: number;
  is_featured: number;
  is_published: number;
  relatedServices?: ServiceItem[];
}

export interface LocationItem {
  id: number;
  location_code: string;
  slug: string;
  name: string;
  location_type: string;
  county: string;
  postcode: string;
  latitude: number;
  longitude: number;
  distance_km: number;
  direction: string;
  tier: 'primary' | 'secondary' | 'review';
  is_within_20km: number;
  main_keyword: string;
  supporting_keywords: string;
  is_published: number;
  h1_heading?: string;
  seo_title?: string;
  meta_description?: string;
  image_url?: string;
  image_alt?: string;
  proximityKm?: number;
}

export interface LocationPageContent {
  id: number;
  location_id: number;
  h1_heading: string;
  seo_title: string;
  meta_description: string;
  intro_paragraph: string;
  local_driving_info: string;
  local_area_guide: string;
  landmarks: string[];
  test_centre_notes: string;
  faqs: { question: string; answer: string }[];
  image_url: string;
  image_alt: string;
}

export interface ReviewItem {
  id: number;
  author_name: string;
  source: string;
  rating: number;
  review_text: string;
  owner_reply: string;
  review_date_label: string;
  service_tag: string;
  location_tag: string;
  image_url: string;
  is_verified: number;
  is_published: number;
  display_order: number;
}

export interface FaqItem {
  id: number;
  category: string;
  question: string;
  answer: string;
  display_order: number;
  is_featured: number;
  is_published: number;
}

export interface PageRecord {
  id: number;
  slug: string;
  title: string;
  subtitle: string;
  hero_badge: string;
  hero_image: string;
  content: Record<string, any>;
  body_html: string;
  seo_title: string;
  meta_description: string;
  is_published: number;
}

export interface AdminUser {
  id: number;
  name: string;
  email: string;
  role: 'super_admin' | 'editor' | 'viewer';
  is_active?: number;
  last_login_at?: string;
}
