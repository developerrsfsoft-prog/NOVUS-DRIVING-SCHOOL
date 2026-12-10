import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowRight, Car, CheckCircle2, ChevronDown, MapPin, Phone } from 'lucide-react';
import { apiRequest } from '../api/client';
import { useSite } from '../context/SiteContext';
import { SEOHead } from '../components/SEOHead';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { BookingForm } from '../components/BookingForm';
import type { ServiceItem } from '../types';

export function ServiceDetailPage() {
  const { slug } = useParams();
  const { settings } = useSite();
  const [service, setService] = useState<ServiceItem | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  useEffect(() => {
    setNotFound(false);
    apiRequest<ServiceItem>(`/api/services/${slug}`)
      .then(setService)
      .catch(() => setNotFound(true));
  }, [slug]);

  if (notFound) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-24 text-center space-y-4">
        <h1 className="font-display text-3xl font-bold text-[#061133]">Service Not Found</h1>
        <p className="text-slate-600">This driving lesson service could not be found or is currently unpublished.</p>
        <Link to="/driving-lessons" className="inline-block px-6 py-3 rounded-sm bg-[#C8102E] text-white font-bold text-sm">
          View All Driving Lessons
        </Link>
      </div>
    );
  }

  if (!service) {
    return <div className="max-w-7xl mx-auto px-4 py-24 text-center text-slate-500">Loading lesson details...</div>;
  }

  const breadcrumbs = [
    { name: 'Home', path: '/' },
    { name: 'Driving Lessons', path: '/driving-lessons' },
    { name: service.name, path: `/driving-lessons/${service.slug}` },
  ];

  return (
    <>
      <SEOHead
        title={service.seo_title || `${service.name} | Novus Driving School Harrogate`}
        description={service.meta_description || service.summary}
        canonicalPath={`/driving-lessons/${service.slug}`}
        ogImage={service.image_url || '/images/hero-harrogate-driving.jpg'}
        breadcrumbs={breadcrumbs}
        faqs={service.faqs}
        extraSchema={{
          '@type': 'Service',
          name: service.name,
          description: service.summary,
          areaServed: 'Harrogate and Knaresborough, North Yorkshire',
          provider: { '@type': 'DrivingSchool', name: settings.business_name },
        }}
      />
      <Breadcrumbs items={breadcrumbs} />

      {/* Split Edge-to-Edge Service Hero */}
      <section className="bg-[#061133] text-white">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-7 px-4 sm:px-6 lg:px-8 py-14 lg:py-20 flex flex-col justify-center space-y-5">
            <span className="eyebrow eyebrow-gold">{service.badge || service.category}</span>
            <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold leading-[1.08]">
              {service.name} in Harrogate &amp; Knaresborough
            </h1>
            <p className="text-slate-300 text-base leading-relaxed max-w-xl">{service.summary}</p>
            {service.vehicle_info && (
              <div className="inline-flex items-center gap-2.5 bg-white/10 border border-white/15 px-4 py-2.5 rounded-sm text-xs text-slate-100 w-fit">
                <Car className="w-4 h-4 text-[#FACC15] shrink-0" />
                <span>{service.vehicle_info}</span>
              </div>
            )}
          </div>
          <div className="lg:col-span-5 bg-[#03091F]">
            {service.slug === 'manual-driving-lessons' || service.slug === 'automatic-driving-lessons' ? (
              <video
                src={
                  service.slug === 'manual-driving-lessons'
                    ? '/videos/manual-driving.mp4'
                    : '/videos/automatic-driving.mp4'
                }
                autoPlay
                loop
                muted
                playsInline
                preload="auto"
                aria-hidden="true"
                className="w-full h-64 sm:h-80 lg:h-full object-cover pointer-events-none"
              />
            ) : (
              <img
                src={service.image_url || '/images/hero-harrogate-driving.jpg'}
                alt={service.image_alt || service.name}
                className="w-full h-64 sm:h-80 lg:h-full object-cover"
              />
            )}
          </div>
        </div>
      </section>

      {/* Main Content + Sticky Booking Form */}
      <section className="py-16 lg:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-7 space-y-10">
            <div className="space-y-4">
              <span className="eyebrow">Programme Overview</span>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#061133]">
                What to Expect from {service.name}
              </h2>
              <p className="text-slate-600 text-base leading-relaxed">{service.description}</p>
            </div>

            {service.highlights.length > 0 && (
              <div className="bg-[#F5F4F0] border border-[#E3E6EC] p-7 rounded-sm space-y-4">
                <h2 className="font-display text-xl font-bold text-[#061133]">Key Highlights</h2>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {service.highlights.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 text-sm text-slate-700">
                      <CheckCircle2 className="w-4 h-4 text-[#C8102E] shrink-0 mt-1" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {service.curriculum.length > 0 && (
              <div className="space-y-5">
                <h2 className="font-display text-2xl font-bold text-[#061133]">Structured 4-Stage Progression</h2>
                <div className="border-l-2 border-[#C8102E] pl-6 space-y-6">
                  {service.curriculum.map((step, i) => (
                    <div key={i} className="relative">
                      <span className="text-[11px] font-bold uppercase tracking-widest text-[#C8102E]">
                        Stage 0{i + 1}
                      </span>
                      <h3 className="font-display font-bold text-lg text-[#061133] mt-0.5">{step.stage}</h3>
                      <p className="text-sm text-slate-600 mt-1 leading-relaxed">{step.detail}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {service.faqs.length > 0 && (
              <div className="space-y-4">
                <h2 className="font-display text-2xl font-bold text-[#061133]">Service FAQs</h2>
                <div className="divide-y divide-slate-200 border-y border-slate-200">
                  {service.faqs.map((faq, idx) => (
                    <div key={idx}>
                      <button
                        type="button"
                        onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                        className="w-full py-4 text-left flex justify-between items-center font-display font-bold text-base text-[#061133] hover:text-[#C8102E] cursor-pointer"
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

            {service.relatedServices && service.relatedServices.length > 0 && (
              <div className="pt-6 border-t border-slate-200 space-y-4">
                <h2 className="font-display text-lg font-bold text-[#061133]">Other Lesson Programmes</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {service.relatedServices.map((rel) => (
                    <Link
                      key={rel.slug}
                      to={`/driving-lessons/${rel.slug}`}
                      className="p-4 rounded-sm border border-[#E3E6EC] hover:border-[#C8102E] transition-colors flex items-center justify-between gap-3 group"
                    >
                      <div>
                        <div className="font-bold text-sm text-[#061133] group-hover:text-[#C8102E]">{rel.name}</div>
                        <div className="text-xs text-slate-500 mt-0.5">{rel.badge}</div>
                      </div>
                      <ArrowRight className="w-4 h-4 text-[#C8102E] shrink-0" />
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Sticky Booking Sidebar */}
          <aside className="lg:col-span-5">
            <div className="sticky top-24 space-y-6">
              <div className="bg-white border border-[#E3E6EC] border-t-4 border-t-[#C8102E] rounded-sm p-6 sm:p-7 shadow-lg">
                <h2 className="font-display text-xl font-bold text-[#061133] mb-1">
                  Request {service.short_title || service.name}
                </h2>
                <p className="text-xs text-slate-500 mb-5">{service.price_note}</p>
                <BookingForm defaultLessonType={service.name} sourcePage={`/driving-lessons/${service.slug}`} />
              </div>

              <div className="bg-[#061133] text-white rounded-sm p-6 space-y-3 text-sm">
                <div className="font-display font-bold text-base">Direct Instructor Contact</div>
                <div className="flex items-center gap-2 text-slate-200">
                  <Phone className="w-4 h-4 text-[#FACC15]" />
                  <a href={`tel:${settings.phone_international.replace(/\s+/g, '')}`} className="font-bold hover:text-[#FACC15] tabular-nums">
                    {settings.phone_international}
                  </a>
                </div>
                <div className="flex items-start gap-2 text-xs text-slate-400">
                  <MapPin className="w-4 h-4 text-[#C8102E] shrink-0 mt-0.5" />
                  <span>Operated from {settings.address_line}</span>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
