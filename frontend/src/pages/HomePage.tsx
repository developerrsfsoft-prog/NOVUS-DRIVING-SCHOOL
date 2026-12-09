import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  Car,
  CheckCircle2,
  ChevronDown,
  Clock,
  MapPin,
  MessageCircle,
  Phone,
  Search,
  ShieldCheck,
  Star,
} from 'lucide-react';
import { apiRequest } from '../api/client';
import { useSite } from '../context/SiteContext';
import { SEOHead } from '../components/SEOHead';
import type { FaqItem, PageRecord, ReviewItem } from '../types';

export function HomePage() {
  const { settings, services, featuredLocations, publishedLocationCount } = useSite();
  const [page, setPage] = useState<PageRecord | null>(null);
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [faqs, setFaqs] = useState<FaqItem[]>([]);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [postcodeQuery, setPostcodeQuery] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    apiRequest<PageRecord>('/api/pages/home').then(setPage).catch(() => {});
    apiRequest<{ reviews: ReviewItem[] }>('/api/reviews').then((d) => setReviews(d.reviews.slice(0, 3))).catch(() => {});
    apiRequest<FaqItem[]>('/api/faqs?featured=true').then((d) => setFaqs(d.slice(0, 5))).catch(() => {});
  }, []);

  const handlePostcodeSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = postcodeQuery.trim();
    navigate(q ? `/areas-we-cover?q=${encodeURIComponent(q)}` : '/areas-we-cover');
  };

  const telHref = `tel:${(settings.phone_international || '+447706900297').replace(/\s+/g, '')}`;
  const waHref = `https://wa.me/${(settings.whatsapp_number || '447706900297').replace(/[^0-9]/g, '')}?text=${encodeURIComponent(
    'Hi Novus Driving School, I would like to enquire about driving lessons.'
  )}`;

  return (
    <>
      <SEOHead
        title={page?.seo_title || settings.default_seo_title}
        description={page?.meta_description || settings.default_meta_description}
        canonicalPath="/"
        ogImage={page?.hero_image || '/images/hero-harrogate-driving.jpg'}
        faqs={faqs.map((f) => ({ question: f.question, answer: f.answer }))}
      />

      {/* 1. PREMIUM EDITORIAL HERO */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#020A2E] via-[#0A1542] to-[#0F1E57] text-white">
        <div className="absolute inset-0 opacity-15 pointer-events-none bg-[radial-gradient(circle_at_80%_20%,#BB0F0D_0%,transparent_45%)]" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20 relative">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-6 space-y-6 animate-fade-up min-w-0">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 border border-white/20 text-[11px] sm:text-xs font-bold text-amber-300 max-w-full">
                <Star className="w-3.5 h-3.5 fill-amber-300 shrink-0" />
                <span className="truncate">{page?.hero_badge || `${settings.google_rating}★ Google Rated · Harrogate & Knaresborough`}</span>
              </div>

              <h1 className="text-[28px] sm:text-4xl lg:text-5xl font-extrabold leading-[1.12] tracking-tight text-white break-words">
                {page?.title || 'Learn to Drive with Confidence in Harrogate & Knaresborough'}
              </h1>

              <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-xl">
                {page?.subtitle ||
                  'Qualified, patient manual and automatic driving lessons based on Leeds Road, Harrogate (HG2 8AY). Tailored for complete beginners, nervous learners, and refresher drivers.'}
              </p>

              <div className="flex flex-col sm:flex-row gap-3 pt-1">
                <Link
                  to="/book-lessons"
                  className="px-6 py-4 rounded-xl bg-[#BB0F0D] hover:bg-[#960B0A] text-white font-bold text-sm inline-flex items-center justify-center gap-2 shadow-lg shadow-[#BB0F0D]/25 transition-all"
                >
                  Book Driving Lessons <ArrowRight className="w-4 h-4" />
                </Link>
                <a
                  href={waHref}
                  target="_blank"
                  rel="noreferrer"
                  className="px-6 py-4 rounded-xl bg-white/10 hover:bg-white/15 border border-white/20 text-white font-bold text-sm inline-flex items-center justify-center gap-2 transition-all"
                >
                  <MessageCircle className="w-4 h-4 text-emerald-400" />
                  WhatsApp {settings.phone_display}
                </a>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 text-xs font-semibold text-slate-200">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" /> Manual &amp; Automatic Fleet
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" /> Knaresborough Test Focus
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" /> Patient, Adaptive Tuition
                </span>
              </div>
            </div>

            {/* Hero Visual Card */}
            <div className="lg:col-span-6 relative">
              <div className="relative rounded-2xl overflow-hidden border border-white/15 shadow-2xl">
                <img
                  src={page?.hero_image || '/images/hero-harrogate-driving.jpg'}
                  alt="Smiling learner driver and calm instructor in Harrogate, North Yorkshire"
                  className="w-full h-[290px] sm:h-[380px] lg:h-[430px] object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#020A2E]/70 via-transparent to-transparent" />
                <div className="absolute bottom-4 left-4 right-4 sm:right-auto bg-white/95 backdrop-blur-md text-[#020A2E] rounded-xl p-4 shadow-xl flex items-center gap-4 max-w-sm">
                  <div className="px-3 py-2 rounded-lg bg-amber-50 border border-amber-200 text-center">
                    <div className="text-xl font-extrabold text-amber-600 leading-none">{settings.google_rating}</div>
                    <div className="text-[10px] font-bold text-amber-700 mt-0.5">★★★★★</div>
                  </div>
                  <div>
                    <div className="text-sm font-extrabold text-[#020A2E]">Verified Google Reviews</div>
                    <div className="text-xs text-slate-600">
                      100% 5-star feedback across {settings.google_review_count} local student passes
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. TRUST METRICS STRIP */}
      <section className="bg-[#F7F8FA] border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-7 grid grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="flex items-start gap-3">
            <div className="p-2.5 rounded-xl bg-[#020A2E] text-white shrink-0"><Car className="w-5 h-5" /></div>
            <div>
              <div className="font-bold text-sm text-[#020A2E]">Manual &amp; Automatic</div>
              <div className="text-xs text-slate-600 mt-0.5">Renault Captur &amp; Vauxhall Corsa</div>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <div className="p-2.5 rounded-xl bg-[#BB0F0D] text-white shrink-0"><Award className="w-5 h-5" /></div>
            <div>
              <div className="font-bold text-sm text-[#020A2E]">Proven First-Time Passes</div>
              <div className="text-xs text-slate-600 mt-0.5">Including zero-fault test passes</div>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <div className="p-2.5 rounded-xl bg-[#0E7C5B] text-white shrink-0"><ShieldCheck className="w-5 h-5" /></div>
            <div>
              <div className="font-bold text-sm text-[#020A2E]">Local Harrogate HQ</div>
              <div className="text-xs text-slate-600 mt-0.5">Leeds Rd, Harrogate HG2 8AY</div>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <div className="p-2.5 rounded-xl bg-amber-600 text-white shrink-0"><Clock className="w-5 h-5" /></div>
            <div>
              <div className="font-bold text-sm text-[#020A2E]">Mon – Sat Availability</div>
              <div className="text-xs text-slate-600 mt-0.5">Thu evenings open until 7:00 PM</div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. DUAL FLEET SHOWCASE (MANUAL VS AUTOMATIC) */}
      <section className="py-16 lg:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10">
            <div className="text-xs font-extrabold uppercase tracking-widest text-[#BB0F0D] mb-2">
              Modern Dual-Control Vehicles
            </div>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#020A2E]">
              {page?.content?.fleetHeading || 'Choose Manual or Automatic Tuition'}
            </h2>
            <p className="text-slate-600 mt-3 leading-relaxed">
              {page?.content?.fleetSubheading ||
                'Learn in clean, modern, dual-control cars chosen for visibility, smoothness, and comfort on Yorkshire roads.'}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Manual Card */}
            <div className="group rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs hover:shadow-xl transition-all flex flex-col">
              <div className="relative h-60 overflow-hidden">
                <img
                  src="/images/service-manual-yorkshire.jpg"
                  alt="Metallic orange manual Renault Captur style crossover on a Yorkshire road"
                  loading="lazy"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <span className="absolute top-4 left-4 px-3 py-1 rounded-full bg-orange-600 text-white text-xs font-bold shadow">
                  MANUAL · RENAULT CAPTUR
                </span>
              </div>
              <div className="p-7 flex-1 flex flex-col justify-between space-y-5">
                <div>
                  <h3 className="text-xl font-extrabold text-[#020A2E]">Manual Driving Lessons</h3>
                  <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                    Master clutch control, Harrogate hill starts, and smooth gear progression in our metallic orange Renault Captur — unlocking full licence freedom to drive both manual and automatic cars.
                  </p>
                </div>
                <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                  <Link
                    to="/driving-lessons/manual-driving-lessons"
                    className="text-sm font-bold text-[#BB0F0D] inline-flex items-center gap-1.5 hover:gap-2.5 transition-all"
                  >
                    Explore Manual Lessons <ArrowRight className="w-4 h-4" />
                  </Link>
                  <Link to="/book-lessons?type=Manual%20Driving%20Lessons" className="text-xs font-bold text-[#020A2E] hover:underline">
                    Book Manual
                  </Link>
                </div>
              </div>
            </div>

            {/* Automatic Card */}
            <div className="group rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs hover:shadow-xl transition-all flex flex-col">
              <div className="relative h-60 overflow-hidden">
                <img
                  src="/images/service-automatic-roundabout.jpg"
                  alt="White automatic hatchback navigating a sunny North Yorkshire roundabout"
                  loading="lazy"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <span className="absolute top-4 left-4 px-3 py-1 rounded-full bg-[#020A2E] text-white text-xs font-bold shadow">
                  AUTOMATIC · VAUXHALL CORSA
                </span>
              </div>
              <div className="p-7 flex-1 flex flex-col justify-between space-y-5">
                <div>
                  <h3 className="text-xl font-extrabold text-[#020A2E]">Automatic Driving Lessons</h3>
                  <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                    Enjoy stress-free driving without gears or stalling in our white Vauxhall Corsa automatic. Ideal for nervous learners, busy town roundabouts, and future electric/hybrid vehicles.
                  </p>
                </div>
                <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                  <Link
                    to="/driving-lessons/automatic-driving-lessons"
                    className="text-sm font-bold text-[#BB0F0D] inline-flex items-center gap-1.5 hover:gap-2.5 transition-all"
                  >
                    Explore Automatic Lessons <ArrowRight className="w-4 h-4" />
                  </Link>
                  <Link to="/book-lessons?type=Automatic%20Driving%20Lessons" className="text-xs font-bold text-[#020A2E] hover:underline">
                    Book Automatic
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. ALL DRIVING LESSON PATHWAYS */}
      <section className="py-16 lg:py-20 bg-[#F7F8FA] border-y border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <div className="text-xs font-extrabold uppercase tracking-widest text-[#BB0F0D] mb-2">
                Structured Driving Tuition
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#020A2E]">
                Lessons Designed for Every Stage of Learning
              </h2>
            </div>
            <Link to="/driving-lessons" className="text-sm font-bold text-[#BB0F0D] hover:underline inline-flex items-center gap-1">
              Compare All Services <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {services.map((s) => (
              <Link
                key={s.slug}
                to={`/driving-lessons/${s.slug}`}
                className="group bg-white rounded-2xl border border-slate-200 overflow-hidden hover:border-[#020A2E]/30 hover:shadow-lg transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="relative h-44 overflow-hidden bg-slate-100">
                    <img
                      src={s.image_url || '/images/hero-harrogate-driving.jpg'}
                      alt={s.image_alt || s.name}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-[#020A2E]/90 text-white text-[11px] font-bold">
                      {s.badge || s.category}
                    </span>
                  </div>
                  <div className="p-6 pb-2">
                    <h3 className="text-lg font-extrabold text-[#020A2E] group-hover:text-[#BB0F0D] transition-colors">
                      {s.name}
                    </h3>
                    <p className="text-sm text-slate-600 mt-2 leading-relaxed">{s.summary}</p>
                  </div>
                </div>
                <div className="px-6 py-4 mt-2 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-[#BB0F0D]">
                  <span>View Lesson Details</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 5. KNARESBOROUGH TEST CENTRE + 20 KM POSTCODE FINDER */}
      <section className="py-16 lg:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-6 rounded-2xl bg-[#020A2E] text-white p-8 lg:p-10 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <span className="inline-block px-3 py-1 rounded-full bg-white/10 text-amber-300 text-xs font-bold">
                LOCAL TEST CENTRE SPECIALISTS
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold leading-tight">
                {page?.content?.testCentreHeading || 'Focused Preparation for Knaresborough Driving Test Centre'}
              </h2>
              <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                {page?.content?.testCentreBody ||
                  'Located minutes east along the A59 and Hookstone Chase, St James Business Park (HG5 8QB) tests everything from tight Halfpenny Lane mini-roundabouts to 60 mph A658 bypass junctions.'}
              </p>
              <div className="rounded-xl overflow-hidden border border-white/15 h-44">
                <img
                  src="/images/service-test-prep-pass.jpg"
                  alt="Smiling student celebrating driving test pass beside white automatic tuition car"
                  loading="lazy"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="rounded-xl bg-white/5 border border-white/10 p-4 text-xs text-slate-200 space-y-1">
                <div className="font-bold text-white">{settings.test_centre_name}</div>
                <div>{settings.test_centre_address}</div>
              </div>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                to="/driving-lessons/driving-test-preparation"
                className="px-5 py-3 rounded-xl bg-[#BB0F0D] hover:bg-[#960B0A] text-white text-sm font-bold inline-flex items-center gap-2"
              >
                Explore Test Preparation <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/areas-we-cover/knaresborough"
                className="px-5 py-3 rounded-xl bg-white/10 hover:bg-white/15 text-white text-sm font-semibold"
              >
                Knaresborough Lessons
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6 rounded-2xl bg-[#F7F8FA] border border-slate-200 p-8 lg:p-10 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <span className="inline-block px-3 py-1 rounded-full bg-red-50 text-[#BB0F0D] text-xs font-extrabold">
                VERIFIED 20 KM RADIUS FROM HARROGATE HG2
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#020A2E]">
                Check Your Local Area or Postcode
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                We publish dedicated local guides for {publishedLocationCount} verified towns, suburbs, and villages within 20 km of our Leeds Road, Harrogate base — including Harrogate, Knaresborough, Starbeck, Bilton, Wetherby, Ripon, Otley, and Boroughbridge.
              </p>

              <form onSubmit={handlePostcodeSearch} className="flex flex-col sm:flex-row gap-2.5">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={postcodeQuery}
                    onChange={(e) => setPostcodeQuery(e.target.value)}
                    placeholder="Enter town or postcode (e.g. HG2, HG5, Wetherby)..."
                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#BB0F0D]/25 focus:border-[#BB0F0D]"
                  />
                </div>
                <button
                  type="submit"
                  className="px-5 py-3 rounded-xl bg-[#020A2E] hover:bg-[#0F1A47] text-white font-bold text-sm cursor-pointer"
                >
                  Search Areas
                </button>
              </form>

              <div className="flex flex-wrap gap-2 pt-1">
                {featuredLocations.slice(0, 12).map((loc) => (
                  <Link
                    key={loc.slug}
                    to={`/areas-we-cover/${loc.slug}`}
                    className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-[#020A2E] hover:border-[#BB0F0D] hover:text-[#BB0F0D] transition-colors"
                  >
                    {loc.name}
                  </Link>
                ))}
              </div>
            </div>

            <Link to="/areas-we-cover" className="text-sm font-bold text-[#BB0F0D] inline-flex items-center gap-1.5 hover:underline">
              <MapPin className="w-4 h-4" /> Open Interactive 20 km Coverage Map →
            </Link>
          </div>
        </div>
      </section>

      {/* 6. VERIFIED 5.0★ GOOGLE REVIEWS */}
      <section className="py-16 lg:py-20 bg-[#F7F8FA] border-y border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <div className="text-xs font-extrabold uppercase tracking-widest text-[#BB0F0D] mb-2">
                Genuine Student Reviews Only
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#020A2E]">
                Rated {settings.google_rating} / 5.0 on Google Maps
              </h2>
            </div>
            <Link to="/reviews" className="text-sm font-bold text-[#BB0F0D] hover:underline inline-flex items-center gap-1">
              Read All Verified Reviews <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {reviews.map((r) => (
              <article key={r.id} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs flex flex-col justify-between space-y-4">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex gap-0.5 text-amber-500">
                      {Array.from({ length: r.rating }).map((_, i) => (
                        <Star key={i} className="w-4 h-4 fill-amber-500" />
                      ))}
                    </div>
                    <span className="text-[11px] font-bold text-slate-500">{r.source}</span>
                  </div>
                  <p className="text-sm text-slate-700 leading-relaxed">“{r.review_text}”</p>
                </div>
                <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                  <div>
                    <div className="font-bold text-sm text-[#020A2E]">{r.author_name}</div>
                    <div className="text-xs text-slate-500">{r.location_tag || 'Harrogate & Knaresborough'}</div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-bold">
                    Verified
                  </span>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 7. FEATURED FAQS */}
      {faqs.length > 0 && (
        <section className="py-16 lg:py-20 bg-white">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-10">
              <div className="text-xs font-extrabold uppercase tracking-widest text-[#BB0F0D] mb-2">Quick Answers</div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#020A2E]">Common Driving Lesson Questions</h2>
            </div>
            <div className="space-y-3">
              {faqs.map((faq, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div key={faq.id} className="rounded-xl border border-slate-200 bg-white overflow-hidden">
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? null : idx)}
                      className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 font-bold text-sm sm:text-base text-[#020A2E] hover:bg-slate-50 cursor-pointer"
                    >
                      <span>{faq.question}</span>
                      <ChevronDown className={`w-5 h-5 text-slate-400 shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                    </button>
                    {isOpen && (
                      <div className="px-5 pb-5 text-sm text-slate-600 leading-relaxed border-t border-slate-100 pt-3">
                        {faq.answer}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
            <div className="text-center mt-7">
              <Link to="/faqs" className="text-sm font-bold text-[#BB0F0D] hover:underline">
                View All FAQs →
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* 8. FINAL CONVERSION CTA BAND */}
      <section className="bg-[#BB0F0D] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 flex flex-col lg:flex-row items-center justify-between gap-6">
          <div className="text-center lg:text-left">
            <h2 className="text-2xl sm:text-3xl font-extrabold">Ready to Start Driving with Novus?</h2>
            <p className="text-red-100 text-sm sm:text-base mt-1.5">
              Request your manual or automatic driving lesson slot online or speak directly on {settings.phone_display}.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 shrink-0">
            <Link
              to="/book-lessons"
              className="px-6 py-3.5 rounded-xl bg-white text-[#BB0F0D] hover:bg-slate-100 font-extrabold text-sm text-center shadow-md transition-all"
            >
              Request a Lesson Slot →
            </Link>
            <a
              href={telHref}
              className="px-6 py-3.5 rounded-xl border border-white/50 hover:bg-white/10 text-white font-bold text-sm inline-flex items-center justify-center gap-2"
            >
              <Phone className="w-4 h-4" /> {settings.phone_display}
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
