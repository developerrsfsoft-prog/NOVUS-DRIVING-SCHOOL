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
        <h1 className="text-3xl font-extrabold text-[#020A2E]">Service Not Found</h1>
        <p className="text-slate-600">This driving lesson service could not be found or is currently unpublished.</p>
        <Link to="/driving-lessons" className="inline-block px-5 py-3 rounded-xl bg-[#BB0F0D] text-white font-bold text-sm">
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

      <section className="py-12 lg:py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Left Content Column */}
          <div className="lg:col-span-7 space-y-8">
            <div className="space-y-4">
              <span className="inline-block px-3 py-1 rounded-full bg-red-50 text-[#BB0F0D] text-xs font-extrabold uppercase tracking-wider">
                {service.badge || service.category}
              </span>
              <h1 className="text-3xl sm:text-4xl font-extrabold text-[#020A2E] leading-tight">
                {service.name} in Harrogate &amp; Knaresborough
              </h1>
              <p className="text-base text-slate-600 leading-relaxed">{service.description}</p>
            </div>

            <div className="rounded-2xl overflow-hidden border border-slate-200 shadow-xs">
              <img
                src={service.image_url || '/images/hero-harrogate-driving.jpg'}
                alt={service.image_alt || service.name}
                className="w-full h-64 sm:h-80 object-cover"
              />
              {service.vehicle_info && (
                <div className="px-5 py-3.5 bg-[#020A2E] text-white text-xs sm:text-sm flex items-center gap-2.5">
                  <Car className="w-4 h-4 text-amber-300 shrink-0" />
                  <span>{service.vehicle_info}</span>
                </div>
              )}
            </div>

            {service.highlights.length > 0 && (
              <div className="rounded-2xl bg-[#F7F8FA] border border-slate-200 p-6 sm:p-7 space-y-4">
                <h2 className="text-xl font-extrabold text-[#020A2E]">Key Benefits of {service.short_title || service.name}</h2>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {service.highlights.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 text-sm text-slate-700">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {service.curriculum.length > 0 && (
              <div className="space-y-4">
                <h2 className="text-xl font-extrabold text-[#020A2E]">How Your Lessons Progress</h2>
                <div className="space-y-3">
                  {service.curriculum.map((step, i) => (
                    <div key={i} className="p-5 rounded-2xl border border-slate-200 bg-white flex gap-4">
                      <div className="w-8 h-8 rounded-full bg-[#020A2E] text-white font-extrabold text-sm flex items-center justify-center shrink-0">
                        {i + 1}
                      </div>
                      <div>
                        <h3 className="font-bold text-[#020A2E] text-base">{step.stage}</h3>
                        <p className="text-sm text-slate-600 mt-1 leading-relaxed">{step.detail}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {service.faqs.length > 0 && (
              <div className="space-y-3">
                <h2 className="text-xl font-extrabold text-[#020A2E]">Frequently Asked Questions</h2>
                {service.faqs.map((faq, idx) => (
                  <div key={idx} className="rounded-xl border border-slate-200 overflow-hidden">
                    <button
                      type="button"
                      onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                      className="w-full px-5 py-4 text-left flex justify-between items-center font-bold text-sm text-[#020A2E] hover:bg-slate-50 cursor-pointer"
                    >
                      <span>{faq.question}</span>
                      <ChevronDown className={`w-4 h-4 transition-transform ${openFaq === idx ? 'rotate-180' : ''}`} />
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

            {service.relatedServices && service.relatedServices.length > 0 && (
              <div className="pt-4 border-t border-slate-200">
                <h2 className="text-lg font-extrabold text-[#020A2E] mb-4">Explore Other Driving Lesson Options</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {service.relatedServices.map((rel) => (
                    <Link
                      key={rel.slug}
                      to={`/driving-lessons/${rel.slug}`}
                      className="p-4 rounded-xl border border-slate-200 hover:border-[#BB0F0D] transition-all flex items-center justify-between gap-3"
                    >
                      <div>
                        <div className="font-bold text-sm text-[#020A2E]">{rel.name}</div>
                        <div className="text-xs text-slate-500 mt-0.5">{rel.badge}</div>
                      </div>
                      <ArrowRight className="w-4 h-4 text-[#BB0F0D] shrink-0" />
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Sticky Booking Sidebar */}
          <aside className="lg:col-span-5">
            <div className="sticky top-24 space-y-5">
              <div className="rounded-2xl border border-slate-200 bg-[#F7F8FA] p-6 sm:p-7 shadow-sm">
                <h2 className="text-xl font-extrabold text-[#020A2E] mb-1">Request {service.short_title || service.name}</h2>
                <p className="text-xs text-slate-600 mb-5">{service.price_note}</p>
                <BookingForm defaultLessonType={service.name} sourcePage={`/driving-lessons/${service.slug}`} />
              </div>

              <div className="rounded-2xl bg-[#020A2E] text-white p-6 space-y-3 text-sm">
                <div className="font-bold text-base">Prefer to Call or Message Directly?</div>
                <div className="flex items-center gap-2 text-slate-200">
                  <Phone className="w-4 h-4 text-[#F87171]" />
                  <a href={`tel:${settings.phone_international.replace(/\s+/g, '')}`} className="font-bold hover:underline tabular-nums">
                    {settings.phone_international}
                  </a>
                </div>
                <div className="flex items-start gap-2 text-xs text-slate-300">
                  <MapPin className="w-4 h-4 text-[#F87171] shrink-0 mt-0.5" />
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
