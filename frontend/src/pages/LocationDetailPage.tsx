import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowRight, CheckCircle2, ChevronDown, Compass, MapPin, Navigation, ShieldCheck } from 'lucide-react';
import { apiRequest } from '../api/client';
import { useSite } from '../context/SiteContext';
import { SEOHead } from '../components/SEOHead';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { BookingForm } from '../components/BookingForm';
import { getFallbackLocationBySlug } from '../data/verifiedLocations';
import type { LocationItem, LocationPageContent, ServiceItem } from '../types';

interface LocationPayload {
  location: LocationItem;
  content: LocationPageContent;
  nearbyLocations: LocationItem[];
  services: ServiceItem[];
}

export function LocationDetailPage() {
  const { slug } = useParams();
  const { settings, services: siteServices } = useSite();
  const [data, setData] = useState<LocationPayload | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  useEffect(() => {
    setNotFound(false);
    setData(null);
    apiRequest<LocationPayload>(`/api/locations/${slug}`)
      .then(setData)
      .catch(async () => {
        const fb = slug ? await getFallbackLocationBySlug(slug) : null;
        if (fb) {
          setData({ ...fb, services: siteServices });
        } else {
          setNotFound(true);
        }
      });
  }, [slug, siteServices]);

  if (notFound) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-24 text-center space-y-4">
        <h1 className="font-display text-3xl font-bold text-[#061133]">Location Page Not Found</h1>
        <p className="text-slate-600">This community page is not published or falls outside our 20 km Harrogate radius.</p>
        <Link to="/areas-we-cover" className="inline-block px-6 py-3 rounded-sm bg-[#C8102E] text-white font-bold text-sm">
          Explore Areas We Cover
        </Link>
      </div>
    );
  }

  if (!data) {
    return <div className="max-w-7xl mx-auto px-4 py-24 text-center text-slate-500">Loading local driving lessons guide...</div>;
  }

  const { location, content, nearbyLocations, services } = data;
  const breadcrumbs = [
    { name: 'Home', path: '/' },
    { name: 'Areas We Cover', path: '/areas-we-cover' },
    { name: location.name, path: `/areas-we-cover/${location.slug}` },
  ];

  return (
    <>
      <SEOHead
        title={content.seo_title}
        description={content.meta_description}
        canonicalPath={`/areas-we-cover/${location.slug}`}
        ogImage={content.image_url || '/images/location-knaresborough-viaduct.jpg'}
        breadcrumbs={breadcrumbs}
        faqs={content.faqs}
        extraSchema={{
          '@type': 'Service',
          name: `Driving Lessons in ${location.name}`,
          description: content.meta_description,
          areaServed: {
            '@type': 'Place',
            name: `${location.name}, ${location.county}`,
            geo: {
              '@type': 'GeoCoordinates',
              latitude: location.latitude,
              longitude: location.longitude,
            },
          },
          provider: { '@type': 'DrivingSchool', name: settings.business_name },
        }}
      />
      <Breadcrumbs items={breadcrumbs} />

      {/* Full-Bleed Scenic Yorkshire Location Hero — Full-Clarity Image (Zero Overlay) */}
      <section className="relative bg-[#03091F] text-white overflow-hidden">
        <img
          src={content.image_url || `/images/locations/${location.slug}.jpg`}
          alt={content.image_alt || `Driving lessons in ${location.name}`}
          className="absolute inset-0 w-full h-full object-cover"
        />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-22">
          <div className="max-w-3xl space-y-5">
            <div className="flex flex-wrap gap-2 text-xs font-bold">
              <span className="px-3 py-1 bg-[#C8102E] text-white rounded-sm tabular-nums shadow-md">
                {location.distance_km.toFixed(2)} km {location.direction} of Harrogate HQ
              </span>
              <span className="px-3 py-1 bg-[#061133] text-[#FACC15] rounded-sm shadow-md">
                {location.postcode} · {location.county}
              </span>
            </div>
            <h1 className="font-display text-4xl sm:text-5xl font-bold leading-[1.08] [text-shadow:0_2px_12px_rgba(3,9,31,0.92)]">
              {content.h1_heading}
            </h1>
            <p className="text-white text-base sm:text-lg leading-relaxed font-medium [text-shadow:0_2px_10px_rgba(3,9,31,0.92)]">
              {content.intro_paragraph}
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <a
                href="#local-booking"
                className="px-6 py-3.5 rounded-sm bg-[#C8102E] hover:bg-[#A00C24] text-white font-bold text-sm inline-flex items-center gap-2 shadow-lg transition-colors"
              >
                Book Lessons in {location.name} <ArrowRight className="w-4 h-4" />
              </a>
              <a
                href={`tel:${settings.phone_international.replace(/\s+/g, '')}`}
                className="px-6 py-3.5 rounded-sm bg-[#061133] hover:bg-[#0D1E52] text-white font-bold text-sm tabular-nums shadow-lg transition-colors"
              >
                Call {settings.phone_display}
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content + Sticky Pre-filled Local Booking Form */}
      <section className="py-16 lg:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-7 space-y-10">
            <div className="space-y-4">
              <span className="eyebrow">Local Driving Tuition</span>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#061133]">
                Learning to Drive Around {location.name} ({location.postcode})
              </h2>
              <p className="text-slate-600 text-base leading-relaxed">{content.local_driving_info}</p>
            </div>

            <div className="bg-[#F5F4F0] border border-[#E3E6EC] p-7 rounded-sm space-y-4">
              <h2 className="font-display text-xl font-bold text-[#061133] flex items-center gap-2">
                <Compass className="w-5 h-5 text-[#C8102E]" /> Local Road Character &amp; Area Guide
              </h2>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">{content.local_area_guide}</p>

              {content.landmarks.length > 0 && (
                <div className="pt-4 border-t border-slate-200">
                  <div className="text-[11px] font-bold uppercase tracking-widest text-slate-500 mb-3">
                    Key Local Roads &amp; Landmarks
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {content.landmarks.map((lm, i) => (
                      <span
                        key={i}
                        className="px-3 py-1.5 rounded-sm bg-white border border-slate-200 text-xs font-semibold text-[#061133] inline-flex items-center gap-1.5"
                      >
                        <MapPin className="w-3.5 h-3.5 text-[#C8102E]" /> {lm}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {content.test_centre_notes && (
              <div className="bg-[#061133] text-white p-7 rounded-sm border-l-4 border-[#FACC15] space-y-3">
                <h2 className="font-display text-xl font-bold flex items-center gap-2">
                  <Navigation className="w-5 h-5 text-[#FACC15]" /> Practical Driving Test Preparation
                </h2>
                <p className="text-sm text-slate-200 leading-relaxed">{content.test_centre_notes}</p>
                <div className="text-xs text-slate-400 pt-3 border-t border-white/10">
                  {settings.test_centre_name}: {settings.test_centre_address}
                </div>
              </div>
            )}

            <div className="space-y-4">
              <h2 className="font-display text-xl font-bold text-[#061133]">
                Driving Lesson Options Available in {location.name}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {services.map((s) => (
                  <Link
                    key={s.slug}
                    to={`/driving-lessons/${s.slug}`}
                    className="p-4 rounded-sm border border-[#E3E6EC] hover:border-[#C8102E] transition-colors flex items-start gap-3 group"
                  >
                    <CheckCircle2 className="w-4 h-4 text-[#C8102E] shrink-0 mt-1" />
                    <div>
                      <div className="font-bold text-sm text-[#061133] group-hover:text-[#C8102E]">{s.name}</div>
                      <div className="text-xs text-slate-500 mt-0.5">{s.badge || s.summary.slice(0, 60)}</div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>

            {content.faqs.length > 0 && (
              <div className="space-y-4">
                <h2 className="font-display text-xl font-bold text-[#061133]">{location.name} Driving Lesson FAQs</h2>
                <div className="divide-y divide-slate-200 border-y border-slate-200">
                  {content.faqs.map((faq, idx) => (
                    <div key={idx}>
                      <button
                        type="button"
                        onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                        className="w-full py-4 text-left flex justify-between items-center font-display font-bold text-sm sm:text-base text-[#061133] hover:text-[#C8102E] cursor-pointer"
                      >
                        <span>{faq.question}</span>
                        <ChevronDown className={`w-4 h-4 shrink-0 transition-transform ${openFaq === idx ? 'rotate-180 text-[#C8102E]' : ''}`} />
                      </button>
                      {openFaq === idx && (
                        <div className="pb-4 text-sm text-slate-600 leading-relaxed">{faq.answer}</div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {nearbyLocations.length > 0 && (
              <div className="pt-6 border-t border-slate-200 space-y-4">
                <h3 className="font-display text-lg font-bold text-[#061133]">Nearby Communities We Cover</h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {nearbyLocations.map((nb) => (
                    <Link
                      key={nb.slug}
                      to={`/areas-we-cover/${nb.slug}`}
                      className="p-3.5 rounded-sm bg-[#F5F4F0] border border-[#E3E6EC] hover:border-[#C8102E] transition-colors"
                    >
                      <div className="font-bold text-sm text-[#061133]">{nb.name}</div>
                      <div className="text-[11px] text-slate-500 tabular-nums mt-0.5">
                        {nb.postcode} · {nb.distance_km.toFixed(1)} km from HQ
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Sticky Local Enquiry Sidebar */}
          <aside id="local-booking" className="lg:col-span-5">
            <div className="sticky top-24 space-y-5">
              <div className="bg-white border border-[#E3E6EC] border-t-4 border-t-[#C8102E] rounded-sm p-6 sm:p-7 shadow-lg">
                <h2 className="font-display text-xl font-bold text-[#061133] mb-1">
                  Enquire for {location.name} ({location.postcode})
                </h2>
                <p className="text-xs text-slate-500 mb-5">
                  Request manual or automatic driving lesson availability in {location.name}.
                </p>
                <BookingForm
                  defaultPickup={`${location.name} (${location.postcode})`}
                  sourcePage={`/areas-we-cover/${location.slug}`}
                />
              </div>

              <div className="bg-[#F5F4F0] border border-[#E3E6EC] rounded-sm p-5 text-xs text-slate-600 flex items-start gap-3">
                <ShieldCheck className="w-5 h-5 text-[#061133] shrink-0 mt-0.5" />
                <div>
                  <strong className="text-[#061133] block mb-0.5">Verified Harrogate Headquarters</strong>
                  Operated genuinely from <strong>{settings.address_line}</strong> ({location.distance_km.toFixed(2)} km from {location.name}). Exact pickup details are confirmed directly with your instructor.
                </div>
              </div>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
