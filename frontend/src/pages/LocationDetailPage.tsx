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
        <h1 className="text-3xl font-extrabold text-[#020A2E]">Location Page Not Found</h1>
        <p className="text-slate-600">This community page is not published or falls outside our 20 km Harrogate radius.</p>
        <Link to="/areas-we-cover" className="inline-block px-5 py-3 rounded-xl bg-[#BB0F0D] text-white font-bold text-sm">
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

      {/* Local Location Hero */}
      <section className="bg-gradient-to-br from-[#020A2E] via-[#0B1645] to-[#13235E] text-white py-12 lg:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <div className="flex flex-wrap gap-2 text-xs font-bold">
              <span className="px-3 py-1 rounded-full bg-white/10 text-amber-300 tabular-nums">
                {location.distance_km.toFixed(2)} km {location.direction} of Harrogate HQ
              </span>
              <span className="px-3 py-1 rounded-full bg-white/10 text-slate-200">
                {location.postcode} · {location.county}
              </span>
            </div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold leading-tight">
              {content.h1_heading}
            </h1>
            <p className="text-slate-300 text-base leading-relaxed">{content.intro_paragraph}</p>
            <div className="flex flex-wrap gap-3 pt-2">
              <a
                href="#local-booking"
                className="px-6 py-3.5 rounded-xl bg-[#BB0F0D] hover:bg-[#960B0A] text-white font-bold text-sm inline-flex items-center gap-2"
              >
                Request Lessons in {location.name} <ArrowRight className="w-4 h-4" />
              </a>
              <a
                href={`tel:${settings.phone_international.replace(/\s+/g, '')}`}
                className="px-5 py-3.5 rounded-xl bg-white/10 hover:bg-white/15 text-white font-bold text-sm tabular-nums"
              >
                📞 {settings.phone_display}
              </a>
            </div>
          </div>

          <div className="lg:col-span-5">
            <img
              src={content.image_url || '/images/location-knaresborough-viaduct.jpg'}
              alt={content.image_alt || `Driving lessons in ${location.name}`}
              className="w-full h-64 sm:h-72 object-cover rounded-2xl border border-white/15 shadow-2xl"
            />
          </div>
        </div>
      </section>

      {/* Main Content + Local Booking Sidebar */}
      <section className="py-12 lg:py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-7 space-y-8">
            <div className="space-y-3">
              <h2 className="text-2xl font-extrabold text-[#020A2E]">
                Learning to Drive Around {location.name} ({location.postcode})
              </h2>
              <p className="text-slate-600 leading-relaxed">{content.local_driving_info}</p>
            </div>

            <div className="rounded-2xl bg-[#F7F8FA] border border-slate-200 p-6 sm:p-7 space-y-3">
              <h2 className="text-xl font-extrabold text-[#020A2E] flex items-center gap-2">
                <Compass className="w-5 h-5 text-[#BB0F0D]" /> Local Road Character &amp; Area Guide
              </h2>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">{content.local_area_guide}</p>

              {content.landmarks.length > 0 && (
                <div className="pt-3">
                  <div className="text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-2">
                    Key Local Roads &amp; Landmarks
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {content.landmarks.map((lm, i) => (
                      <span
                        key={i}
                        className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-[#020A2E] inline-flex items-center gap-1.5"
                      >
                        <MapPin className="w-3.5 h-3.5 text-[#BB0F0D]" /> {lm}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {content.test_centre_notes && (
              <div className="rounded-2xl bg-[#020A2E] text-white p-6 sm:p-7 space-y-3">
                <h2 className="text-xl font-extrabold flex items-center gap-2">
                  <Navigation className="w-5 h-5 text-amber-300" /> Local Practical Driving Test Focus
                </h2>
                <p className="text-sm text-slate-200 leading-relaxed">{content.test_centre_notes}</p>
                <div className="text-xs text-slate-400 pt-2 border-t border-white/10">
                  {settings.test_centre_name}: {settings.test_centre_address}
                </div>
              </div>
            )}

            {/* Internal Links to Driving Lesson Services */}
            <div className="space-y-4">
              <h2 className="text-xl font-extrabold text-[#020A2E]">
                Available Driving Lesson Services for {location.name}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {services.map((s) => (
                  <Link
                    key={s.slug}
                    to={`/driving-lessons/${s.slug}`}
                    className="p-4 rounded-xl border border-slate-200 hover:border-[#BB0F0D] transition-all flex items-start gap-3"
                  >
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-1" />
                    <div>
                      <div className="font-bold text-sm text-[#020A2E]">{s.name}</div>
                      <div className="text-xs text-slate-500 mt-0.5">{s.badge || s.summary.slice(0, 65)}</div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>

            {/* Location-Specific FAQs */}
            {content.faqs.length > 0 && (
              <div className="space-y-3">
                <h2 className="text-xl font-extrabold text-[#020A2E]">{location.name} Driving Lesson FAQs</h2>
                {content.faqs.map((faq, idx) => (
                  <div key={idx} className="rounded-xl border border-slate-200 overflow-hidden">
                    <button
                      type="button"
                      onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                      className="w-full px-5 py-4 text-left flex justify-between items-center font-bold text-sm text-[#020A2E] hover:bg-slate-50 cursor-pointer"
                    >
                      <span>{faq.question}</span>
                      <ChevronDown className={`w-4 h-4 shrink-0 transition-transform ${openFaq === idx ? 'rotate-180' : ''}`} />
                    </button>
                    {openFaq === idx && (
                      <div className="px-5 pb-4 pt-2 text-sm text-slate-600 border-t border-slate-100 leading-relaxed">
                        {faq.answer}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* Internal Links to Nearby Verified Communities */}
            {nearbyLocations.length > 0 && (
              <div className="pt-4 border-t border-slate-200 space-y-3">
                <h3 className="text-lg font-extrabold text-[#020A2E]">Nearby Areas We Also Cover</h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {nearbyLocations.map((nb) => (
                    <Link
                      key={nb.slug}
                      to={`/areas-we-cover/${nb.slug}`}
                      className="p-3 rounded-xl bg-[#F7F8FA] border border-slate-200 hover:border-[#BB0F0D] transition-colors"
                    >
                      <div className="font-bold text-sm text-[#020A2E]">{nb.name}</div>
                      <div className="text-[11px] text-slate-500 tabular-nums">
                        {nb.postcode} · {nb.distance_km.toFixed(1)} km from HQ
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Sticky Local Enquiry Sidebar */}
          <aside id="local-booking" className="lg:col-span-5">
            <div className="sticky top-24 space-y-5">
              <div className="rounded-2xl border border-slate-200 bg-[#F7F8FA] p-6 sm:p-7 shadow-sm">
                <h2 className="text-xl font-extrabold text-[#020A2E] mb-1">
                  Enquire for {location.name} ({location.postcode})
                </h2>
                <p className="text-xs text-slate-600 mb-5">
                  Request manual or automatic driving lesson availability in {location.name}.
                </p>
                <BookingForm
                  defaultPickup={`${location.name} (${location.postcode})`}
                  sourcePage={`/areas-we-cover/${location.slug}`}
                />
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5 text-xs text-slate-600 flex items-start gap-3">
                <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <strong className="text-[#020A2E] block mb-0.5">Verified Local Business Base</strong>
                  Novus Driving School operates from <strong>{settings.address_line}</strong> ({location.distance_km.toFixed(2)} km from {location.name}). Exact pickup arrangements are confirmed directly with your instructor.
                </div>
              </div>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
