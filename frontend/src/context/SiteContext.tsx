import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { apiRequest } from '../api/client';
import { PRIMARY_LOCATIONS } from '../data/verifiedLocations';
import type { LocationItem, ServiceItem, WebsiteSettings } from '../types';

interface SiteContextValue {
  settings: WebsiteSettings;
  services: ServiceItem[];
  featuredLocations: LocationItem[];
  publishedLocationCount: number;
  seoMap: Record<string, any>;
  loading: boolean;
  refreshSite: () => Promise<void>;
}

const DEFAULT_SETTINGS: WebsiteSettings = {
  business_name: 'Novus Driving School',
  tagline: 'Calm, Modern Manual & Automatic Driving Tuition in Harrogate & Knaresborough',
  address_line: 'Leeds Rd, Harrogate HG2 8AY, United Kingdom',
  plus_code: 'XFJ7+RM Harrogate, United Kingdom',
  latitude: '53.9820173',
  longitude: '-1.5358488',
  phone_display: '07706 900297',
  phone_international: '+44 7706 900297',
  whatsapp_number: '447706900297',
  email: 'jek91272@gmail.com',
  google_maps_url: 'https://www.google.com/maps/place/Novus+Driving+School/@53.9820204,-1.5384237,724m/',
  facebook_url: 'https://www.facebook.com/p/NOVUS-Driving-School-61573702862025/',
  google_rating: '5.0',
  google_review_count: '7',
  facebook_followers: '198',
  instructor_name: 'Johnny',
  test_centre_name: 'Knaresborough Driving Test Centre',
  test_centre_address: 'Ground Floor Unit 9, Grimbald Crag Court, St James Business Park, Knaresborough, HG5 8QB',
  hours_monday: '9:30 AM – 6:30 PM',
  hours_tuesday: '9:30 AM – 6:30 PM',
  hours_wednesday: '9:30 AM – 6:30 PM',
  hours_thursday: '9:30 AM – 7:00 PM',
  hours_friday: '9:30 AM – 5:00 PM',
  hours_saturday: '9:00 AM – 12:30 PM',
  hours_sunday: 'Closed',
  brand_primary_color: '#020A2E',
  brand_accent_color: '#BB0F0D',
  logo_url: '/images/novus-logo.png',
  site_url: 'https://novusdrivingschool.co.uk',
  default_seo_title: 'Novus Driving School | Driving Lessons Harrogate & Knaresborough',
  default_meta_description: '5.0★ Google-rated driving lessons in Harrogate HG2 8AY and Knaresborough.',
  sitemap_enabled: 'true',
  maintenance_mode: 'false',
  pricing_note: 'Contact us for current 1 hr, 1.5 hr, 2 hr, and block-booking lesson rates.',
};

const SiteContext = createContext<SiteContextValue>({
  settings: DEFAULT_SETTINGS,
  services: [],
  featuredLocations: [],
  publishedLocationCount: 45,
  seoMap: {},
  loading: true,
  refreshSite: async () => {},
});

const DEFAULT_SERVICES: ServiceItem[] = [
  {
    id: 1, slug: 'manual-driving-lessons', name: 'Manual Driving Lessons', short_title: 'Manual Lessons', category: 'Transmission',
    badge: 'Renault Captur · Manual', summary: 'Master clutch control, smooth gear changes, and full UK manual licence freedom in our modern metallic orange Renault Captur.',
    description: '', vehicle_info: '', highlights: [], curriculum: [], faqs: [], price_note: 'Enquire for rates',
    image_url: '/images/service-manual-yorkshire.jpg', image_alt: 'Manual Renault Captur style crossover on Yorkshire road',
    seo_title: '', meta_description: '', display_order: 1, is_featured: 1, is_published: 1,
  },
  {
    id: 2, slug: 'automatic-driving-lessons', name: 'Automatic Driving Lessons', short_title: 'Automatic Lessons', category: 'Transmission',
    badge: 'Vauxhall Corsa · Automatic', summary: 'Focus 100% on road awareness, roundabouts, and confident decision-making in our smooth white Vauxhall Corsa automatic.',
    description: '', vehicle_info: '', highlights: [], curriculum: [], faqs: [], price_note: 'Enquire for rates',
    image_url: '/images/service-automatic-roundabout.jpg', image_alt: 'White automatic hatchback on North Yorkshire roundabout',
    seo_title: '', meta_description: '', display_order: 2, is_featured: 1, is_published: 1,
  },
  {
    id: 3, slug: 'beginner-driving-lessons', name: 'Beginner Driving Lessons', short_title: 'Beginner Lessons', category: 'Learner Level',
    badge: 'New Learner Friendly', summary: 'Your friendly, structured introduction to driving — starting calmly on quiet Harrogate residential streets with zero pressure.',
    description: '', vehicle_info: '', highlights: [], curriculum: [], faqs: [], price_note: 'Enquire for rates',
    image_url: '/images/service-beginner-lesson.jpg', image_alt: 'Friendly UK instructor guiding a beginner learner inside a right-hand-drive car',
    seo_title: '', meta_description: '', display_order: 3, is_featured: 1, is_published: 1,
  },
  {
    id: 4, slug: 'refresher-driving-lessons', name: 'Refresher Driving Lessons', short_title: 'Refresher Lessons', category: 'Experienced Drivers',
    badge: 'Full Licence Holders', summary: 'Rebuild confidence behind the wheel after a break from driving, relocating to Yorkshire, or tackling roundabouts and faster roads.',
    description: '', vehicle_info: '', highlights: [], curriculum: [], faqs: [], price_note: 'Enquire for rates',
    image_url: '/images/service-refresher-motorway.jpg', image_alt: 'Confident adult driver cruising smoothly on a sunny Yorkshire dual carriageway',
    seo_title: '', meta_description: '', display_order: 4, is_featured: 1, is_published: 1,
  },
  {
    id: 5, slug: 'nervous-driver-lessons', name: 'Nervous Driver Lessons', short_title: 'Nervous Drivers', category: 'Specialist Support',
    badge: 'Calm & Patient Tuition', summary: 'Understanding, anxiety-free coaching tailored for nervous learners — backed by genuine 5-star Google reviews.',
    description: '', vehicle_info: '', highlights: [], curriculum: [], faqs: [], price_note: 'Enquire for rates',
    image_url: '/images/service-nervous-driver.jpg', image_alt: 'Patient instructor calming a relaxed learner driver in Harrogate',
    seo_title: '', meta_description: '', display_order: 5, is_featured: 0, is_published: 1,
  },
  {
    id: 6, slug: 'driving-test-preparation', name: 'Knaresborough Driving Test Preparation', short_title: 'Test Preparation', category: 'Test Readiness',
    badge: 'HG5 8QB Test Focus', summary: 'Focused mock driving tests, independent sat-nav driving, and local road mastery tailored for Knaresborough Driving Test Centre.',
    description: '', vehicle_info: '', highlights: [], curriculum: [], faqs: [], price_note: 'Enquire for rates',
    image_url: '/images/service-test-prep-pass.jpg', image_alt: 'Happy UK learner celebrating driving test pass beside white automatic hatchback',
    seo_title: '', meta_description: '', display_order: 6, is_featured: 0, is_published: 1,
  },
];

export function SiteProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<WebsiteSettings>(DEFAULT_SETTINGS);
  const [services, setServices] = useState<ServiceItem[]>(DEFAULT_SERVICES);
  const [featuredLocations, setFeaturedLocations] = useState<LocationItem[]>(PRIMARY_LOCATIONS);
  const [publishedLocationCount, setPublishedLocationCount] = useState(76);
  const [seoMap, setSeoMap] = useState<Record<string, any>>({});
  const [loading, setLoading] = useState(true);

  const refreshSite = useCallback(async () => {
    try {
      const data = await apiRequest<{
        settings: WebsiteSettings;
        services: ServiceItem[];
        featuredLocations: LocationItem[];
        publishedLocationCount: number;
        seoMap: Record<string, any>;
      }>('/api/site');
      setSettings({ ...DEFAULT_SETTINGS, ...data.settings });
      setServices(data.services || []);
      setFeaturedLocations(data.featuredLocations || []);
      setPublishedLocationCount(data.publishedLocationCount || 0);
      setSeoMap(data.seoMap || {});
    } catch (err) {
      console.error('Failed to load site data:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshSite();
  }, [refreshSite]);

  return (
    <SiteContext.Provider
      value={{ settings, services, featuredLocations, publishedLocationCount, seoMap, loading, refreshSite }}
    >
      {children}
    </SiteContext.Provider>
  );
}

export function useSite() {
  return useContext(SiteContext);
}
