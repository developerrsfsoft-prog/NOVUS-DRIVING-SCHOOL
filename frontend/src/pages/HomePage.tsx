import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  CalendarCheck,
  Car,
  CheckCircle2,
  ChevronDown,
  Clock,
  Compass,
  MapPin,
  MessageCircle,
  Phone,
  Search,
  ShieldCheck,
  Star,
} from 'lucide-react';
import { apiRequest, ApiError } from '../api/client';
import { useSite } from '../context/SiteContext';
import { SEOHead } from '../components/SEOHead';
import { RadiusMapSvg } from '../components/RadiusMapSvg';
import { PRIMARY_LOCATIONS } from '../data/verifiedLocations';
import type { FaqItem, PageRecord, ReviewItem } from '../types';

export function HomePage() {
  const { settings, services, featuredLocations, publishedLocationCount } = useSite();
  const [page, setPage] = useState<PageRecord | null>(null);
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [faqs, setFaqs] = useState<FaqItem[]>([]);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [postcodeQuery, setPostcodeQuery] = useState('');
  const navigate = useNavigate();

  // Live Quick Hero Booking Card state (submits directly to SQLite /api/booking-requests)
  const [quickForm, setQuickForm] = useState({
    full_name: '',
    phone: '',
    email: '',
    lesson_type: 'Manual Driving Lessons',
    pickup_location: '',
    website_hp: '',
  });
  const [quickBusy, setQuickBusy] = useState(false);
  const [quickErr, setQuickErr] = useState('');
  const [quickDone, setQuickDone] = useState('');

  useEffect(() => {
    apiRequest<PageRecord>('/api/pages/home').then(setPage).catch(() => {});
    apiRequest<{ reviews: ReviewItem[] }>('/api/reviews').then((d) => setReviews(d.reviews.slice(0, 4))).catch(() => {});
    apiRequest<FaqItem[]>('/api/faqs?featured=true').then((d) => setFaqs(d.slice(0, 5))).catch(() => {});
  }, []);

  const handleQuickBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    setQuickErr('');
    setQuickBusy(true);
    try {
      const res = await apiRequest<{ reference_code: string }>('/api/booking-requests', {
        method: 'POST',
        body: JSON.stringify({
          ...quickForm,
          preferred_time: 'Flexible (Mon–Sat)',
          source_page: '/ (Hero Quick Form)',
        }),
      });
      setQuickDone(res.reference_code);
      setQuickForm({
        full_name: '',
        phone: '',
        email: '',
        lesson_type: 'Manual Driving Lessons',
        pickup_location: '',
        website_hp: '',
      });
    } catch (err) {
      setQuickErr(err instanceof ApiError ? err.message : 'Please check all fields or call 07706 900297.');
    } finally {
      setQuickBusy(false);
    }
  };

  const handlePostcodeSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = postcodeQuery.trim();
    navigate(q ? `/areas-we-cover?q=${encodeURIComponent(q)}` : '/areas-we-cover');
  };

  const telHref = `tel:${(settings.phone_international || '+447706900297').replace(/\s+/g, '')}`;
  const waHref = `https://wa.me/${(settings.whatsapp_number || '447706900297').replace(/[^0-9]/g, '')}?text=${encodeURIComponent(
    'Hi Novus Driving School, I would like to enquire about driving lessons.'
  )}`;

  const manualService = services.find((s) => s.slug === 'manual-driving-lessons') || services[0];
  const autoService = services.find((s) => s.slug === 'automatic-driving-lessons') || services[1];
  const specialistServices = services.filter(
    (s) => s.slug !== 'manual-driving-lessons' && s.slug !== 'automatic-driving-lessons'
  );

  const featuredTownCards = [
    {
      name: 'Harrogate',
      slug: 'harrogate',
      postcode: 'HG1 / HG2',
      dist: 'Home Base',
      img: '/images/locations/harrogate.jpg',
      desc: 'Leeds Road HQ, The Stray, Empress Roundabout & quiet residential starter loops.',
    },
    {
      name: 'Knaresborough',
      slug: 'knaresborough',
      postcode: 'HG5',
      dist: '5.3 km ENE',
      img: '/images/locations/knaresborough.jpg',
      desc: 'Home of Knaresborough Driving Test Centre (HG5 8QB), Halfpenny Lane & A658 bypass.',
    },
    {
      name: 'Wetherby',
      slug: 'wetherby',
      postcode: 'LS22',
      dist: '11.5 km SE',
      img: '/images/locations/wetherby.jpg',
      desc: 'One-way market town navigation, River Wharfe bridge & A1(M) slip-road confidence.',
    },
    {
      name: 'Ripon',
      slug: 'ripon',
      postcode: 'HG4',
      dist: '17.1 km N',
      img: '/images/locations/ripon.jpg',
      desc: 'A61 rural road mastery, cathedral-quarter streets & bypass roundabout discipline.',
    },
  ];

  const featuredReview = reviews[0];
  const secondaryReviews = reviews.slice(1, 4);

  return (
    <>
      <SEOHead
        title={page?.seo_title || settings.default_seo_title}
        description={page?.meta_description || settings.default_meta_description}
        canonicalPath="/"
        ogImage={page?.hero_image || '/images/hero-harrogate-driving.jpg'}
        faqs={faqs.map((f) => ({ question: f.question, answer: f.answer }))}
      />

      {/* ============================================================
          1. CINEMATIC FULL-BLEED HERO + LIVE QUICK ENQUIRY CARD
          ============================================================ */}
      <section className="relative bg-[#03091F] text-white overflow-hidden">
        {/* Full-bleed Looping Cinematic Hero Video (No Overlay, No Poster Image) */}
        <video
          src="/videos/novus-hero.mp4"
          autoPlay
          loop
          muted
          playsInline
          preload="auto"
          aria-hidden="true"
          className="absolute inset-0 w-full h-full object-cover object-center scale-[1.01] pointer-events-none"
        />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-18 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Editorial Headline Block */}
            <div className="lg:col-span-7 space-y-6 animate-rise min-w-0 [text-shadow:0_2px_14px_rgba(3,9,31,0.75)]">
              <div className="inline-flex items-center gap-3 px-3.5 py-1.5 bg-white/10 backdrop-blur-md border border-white/15 rounded-sm text-xs font-semibold">
                <span className="inline-flex items-center gap-1 text-[#FACC15] font-bold">
                  <Star className="w-3.5 h-3.5 fill-[#FACC15]" /> {settings.google_rating} Rated
                </span>
                <span className="text-white/30">|</span>
                <span className="text-slate-100">Harrogate &amp; Knaresborough Driving School</span>
              </div>

              <h1 className="font-display text-4xl sm:text-5xl lg:text-[58px] font-bold leading-[1.06] tracking-[-0.03em] text-white">
                Drive with Calm,{' '}
                <span className="text-[#FACC15]">Lasting Confidence</span> in Harrogate.
              </h1>

              <p className="text-base sm:text-lg text-slate-200 leading-relaxed max-w-xl">
                {page?.subtitle ||
                  'Qualified, patient manual and automatic driving tuition operated from Leeds Road, Harrogate (HG2 8AY). Tailored for complete beginners, nervous learners, and returning drivers.'}
              </p>

              <div className="flex flex-col sm:flex-row gap-3.5 pt-2">
                <Link
                  to="/book-lessons"
                  className="px-7 py-4 rounded-sm bg-[#C8102E] hover:bg-[#A00C24] text-white font-semibold text-sm inline-flex items-center justify-center gap-2 shadow-[0_14px_30px_-8px_rgba(200,16,46,0.55)] transition-all"
                >
                  Book a Driving Lesson <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/driving-lessons"
                  className="px-7 py-4 rounded-sm bg-white/10 hover:bg-white/20 backdrop-blur-sm border border-white/25 text-white font-semibold text-sm inline-flex items-center justify-center gap-2 transition-all"
                >
                  Explore Lessons
                </Link>
              </div>

              {/* Quiet Editorial Trust Indicators */}
              <div className="pt-4 border-t border-white/15 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-slate-200 font-medium">
                <span className="inline-flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#FACC15] shrink-0" /> Manual Renault Captur
                </span>
                <span className="inline-flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#FACC15] shrink-0" /> Automatic Vauxhall Corsa
                </span>
                <span className="inline-flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#FACC15] shrink-0" /> Knaresborough Test Focus
                </span>
              </div>
            </div>

            {/* Right Architectural Quick Booking Card */}
            <div className="lg:col-span-5">
              <div className="bg-white text-[#061133] rounded-md shadow-[0_32px_70px_-15px_rgba(0,0,0,0.55)] border-t-4 border-[#C8102E] p-6 sm:p-7">
                <div className="flex items-start justify-between gap-3 mb-5">
                  <div>
                    <div className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#C8102E]">
                      Quick Availability Check
                    </div>
                    <h2 className="font-display text-xl font-bold text-[#061133] mt-0.5">
                      Request Your First Lesson
                    </h2>
                  </div>
                  <div className="px-2.5 py-1 bg-[#FEF7E0] border border-[#FDE68A] rounded-sm text-center shrink-0">
                    <div className="text-sm font-extrabold text-[#061133] leading-none">{settings.google_rating}★</div>
                    <div className="text-[9px] font-bold text-amber-700 uppercase mt-0.5">Google</div>
                  </div>
                </div>

                {quickDone ? (
                  <div className="p-5 bg-emerald-50 border border-emerald-200 rounded-sm space-y-3 text-emerald-950">
                    <div className="flex items-center gap-2 font-bold text-sm">
                      <CheckCircle2 className="w-5 h-5 text-emerald-600" /> Request Received ({quickDone})
                    </div>
                    <p className="text-xs leading-relaxed text-emerald-900">
                      Thank you! Your request has been saved. Johnny will check diary availability and reply directly via phone, WhatsApp, or email.
                    </p>
                    <button
                      type="button"
                      onClick={() => setQuickDone('')}
                      className="text-xs font-bold text-[#061133] underline cursor-pointer"
                    >
                      Submit another enquiry
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleQuickBooking} className="space-y-3.5">
                    <input
                      type="text"
                      tabIndex={-1}
                      aria-hidden="true"
                      className="hidden"
                      value={quickForm.website_hp}
                      onChange={(e) => setQuickForm({ ...quickForm, website_hp: e.target.value })}
                    />
                    {quickErr && (
                      <div className="p-2.5 bg-red-50 border border-red-200 text-xs text-red-800 rounded-sm">
                        {quickErr}
                      </div>
                    )}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 mb-1">
                          Full Name *
                        </label>
                        <input
                          required
                          type="text"
                          placeholder="Your name"
                          value={quickForm.full_name}
                          onChange={(e) => setQuickForm({ ...quickForm, full_name: e.target.value })}
                          className="w-full px-3 py-2.5 rounded-sm border border-slate-300 bg-slate-50 focus:bg-white text-sm focus:outline-none focus:border-[#061133]"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 mb-1">
                          Phone / WhatsApp *
                        </label>
                        <input
                          required
                          type="tel"
                          placeholder="07700 900000"
                          value={quickForm.phone}
                          onChange={(e) => setQuickForm({ ...quickForm, phone: e.target.value })}
                          className="w-full px-3 py-2.5 rounded-sm border border-slate-300 bg-slate-50 focus:bg-white text-sm focus:outline-none focus:border-[#061133]"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 mb-1">
                        Email Address *
                      </label>
                      <input
                        required
                        type="email"
                        placeholder="you@example.co.uk"
                        value={quickForm.email}
                        onChange={(e) => setQuickForm({ ...quickForm, email: e.target.value })}
                        className="w-full px-3 py-2.5 rounded-sm border border-slate-300 bg-slate-50 focus:bg-white text-sm focus:outline-none focus:border-[#061133]"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 mb-1">
                          Lesson Type
                        </label>
                        <select
                          value={quickForm.lesson_type}
                          onChange={(e) => setQuickForm({ ...quickForm, lesson_type: e.target.value })}
                          className="w-full px-3 py-2.5 rounded-sm border border-slate-300 bg-slate-50 focus:bg-white text-sm focus:outline-none focus:border-[#061133]"
                        >
                          {services.map((s) => (
                            <option key={s.slug} value={s.name}>
                              {s.short_title || s.name}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 mb-1">
                          Area / Postcode *
                        </label>
                        <input
                          required
                          type="text"
                          placeholder="e.g. HG2 or Knaresborough"
                          value={quickForm.pickup_location}
                          onChange={(e) => setQuickForm({ ...quickForm, pickup_location: e.target.value })}
                          className="w-full px-3 py-2.5 rounded-sm border border-slate-300 bg-slate-50 focus:bg-white text-sm focus:outline-none focus:border-[#061133]"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={quickBusy}
                      className="w-full py-3.5 px-5 rounded-sm bg-[#061133] hover:bg-[#C8102E] disabled:opacity-60 text-white font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                    >
                      <CalendarCheck className="w-4 h-4" />
                      {quickBusy ? 'Sending Request...' : 'Check Lesson Availability'}
                    </button>
                    <p className="text-[11px] text-slate-500 text-center">
                      Enquiry request only — instructor confirms your slot directly.
                    </p>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================
          2. ARCHITECTURAL TRUST & BENEFITS STRIP
          ============================================================ */}
      <section className="bg-[#061133] text-white border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-white/10">
          {[
            { icon: <Star className="w-5 h-5 text-[#FACC15]" />, top: '5.0 / 5.0 Google Rating', sub: '100% 5-star verified student reviews' },
            { icon: <Car className="w-5 h-5 text-[#FACC15]" />, top: 'Manual & Automatic', sub: 'Renault Captur & Vauxhall Corsa' },
            { icon: <Award className="w-5 h-5 text-[#FACC15]" />, top: 'Zero-Fault Test Passes', sub: 'Knaresborough Test Centre focus' },
            { icon: <Clock className="w-5 h-5 text-[#FACC15]" />, top: 'Mon – Sat Flexible Tuition', sub: 'Thursday evenings open until 7 PM' },
          ].map((item, idx) => (
            <div key={idx} className="py-6 px-4 sm:px-6 flex items-center gap-4">
              <div className="shrink-0">{item.icon}</div>
              <div>
                <div className="font-display font-bold text-sm sm:text-[15px] text-white">{item.top}</div>
                <div className="text-xs text-slate-400 mt-0.5">{item.sub}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ============================================================
          3. INTRODUCTION TO NOVUS DRIVING SCHOOL (ASYMMETRIC EDITORIAL)
          ============================================================ */}
      <section className="py-20 lg:py-28 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          {/* Asymmetric Overlapping Photo Composition */}
          <div className="lg:col-span-6 relative">
            <div className="relative pr-6 sm:pr-12 pb-12">
              <img
                src="/images/about-harrogate-town.jpg"
                alt="Sunny Victorian stone street beside The Stray in Harrogate, North Yorkshire"
                loading="lazy"
                className="w-full h-[320px] sm:h-[410px] object-cover rounded-sm shadow-xl"
              />
              <div className="absolute -bottom-2 right-0 w-48 sm:w-64 border-4 border-white shadow-2xl rounded-sm overflow-hidden bg-white">
                <img
                  src="/images/service-beginner-lesson.jpg"
                  alt="Calm UK driving instructor guiding a learner driver inside a right-hand-drive tuition car"
                  loading="lazy"
                  className="w-full h-32 sm:h-40 object-cover"
                />
              </div>
              <div className="absolute top-5 left-5 bg-[#061133] text-white px-4 py-3 rounded-sm shadow-lg border-l-4 border-[#C8102E]">
                <div className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#FACC15]">Harrogate Base</div>
                <div className="font-display font-bold text-sm mt-0.5">Leeds Rd, HG2 8AY</div>
              </div>
            </div>
          </div>

          {/* Narrative Column */}
          <div className="lg:col-span-6 space-y-6">
            <span className="eyebrow">Welcome to Novus Driving School</span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#061133] leading-[1.12]">
              Modern Driving Education Built on Patience, Clarity &amp; Local Expertise.
            </h2>
            <p className="text-slate-600 leading-relaxed text-base">
              Operating directly from Leeds Road, Harrogate (HG2 8AY), Novus Driving School delivers structured, calm driving instruction across Harrogate, Knaresborough, and surrounding Yorkshire communities.
            </p>
            <blockquote className="border-l-2 border-[#C8102E] pl-5 py-1 text-sm sm:text-base italic text-[#061133] bg-[#F5F4F0]/70 pr-4">
              “Qualified and experienced Driving School in the Harrogate and Knaresborough area, for manual and automatic driving lessons. New learner drivers to Refresher lessons for experienced drivers.”
            </blockquote>
            <div className="grid grid-cols-2 gap-6 pt-2 border-t border-slate-200">
              <div>
                <div className="font-display text-3xl font-bold text-[#061133] tabular-nums">{publishedLocationCount}</div>
                <div className="text-xs font-medium text-slate-500 mt-1">Verified Communities Within 20 km</div>
              </div>
              <div>
                <div className="font-display text-3xl font-bold text-[#C8102E] tabular-nums">100%</div>
                <div className="text-xs font-medium text-slate-500 mt-1">Five-Star Google Maps Reviews</div>
              </div>
            </div>
            <div className="pt-2">
              <Link
                to="/about"
                className="inline-flex items-center gap-2 font-display font-bold text-sm text-[#061133] hover:text-[#C8102E] border-b-2 border-[#061133] hover:border-[#C8102E] pb-1 transition-colors"
              >
                Read Our Full Story <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================
          4. DRIVING LESSON SERVICE SHOWCASE (ASYMMETRIC BENTO GRID)
          ============================================================ */}
      <section className="py-20 lg:py-26 bg-[#F5F4F0] border-y border-[#E3E6EC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="max-w-2xl space-y-3">
              <span className="eyebrow">Driving Lesson Pathways</span>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#061133]">
                Tailored Tuition in Manual &amp; Automatic Vehicles
              </h2>
            </div>
            <Link
              to="/driving-lessons"
              className="px-5 py-3 rounded-sm bg-white border border-slate-300 hover:border-[#061133] text-[#061133] text-sm font-semibold inline-flex items-center gap-2 transition-all shrink-0"
            >
              Compare All Services <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Two Large Flagship Video-Backed Panels */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-7">
            {[
              {
                svc: manualService,
                tag: 'Manual Fleet · Renault Captur',
                img: '/images/service-manual-yorkshire.jpg',
                video: '/videos/manual-driving.mp4',
              },
              {
                svc: autoService,
                tag: 'Automatic Fleet · Vauxhall Corsa',
                img: '/images/service-automatic-roundabout.jpg',
                video: '/videos/automatic-driving.mp4',
              },
            ]
              .filter((x) => x.svc)
              .map(({ svc, tag, video }) => (
                <Link
                  key={svc.slug}
                  to={`/driving-lessons/${svc.slug}`}
                  className="group relative h-[370px] sm:h-[410px] rounded-sm overflow-hidden shadow-lg flex flex-col justify-end p-7 sm:p-9 text-white bg-[#03091F]"
                >
                  <video
                    src={video}
                    autoPlay
                    loop
                    muted
                    playsInline
                    preload="auto"
                    aria-hidden="true"
                    className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 pointer-events-none"
                  />
                  <div className="relative space-y-3 max-w-lg [text-shadow:0_2px_12px_rgba(3,9,31,0.85)]">
                    <span className="inline-block px-3 py-1 bg-[#C8102E] text-white text-[11px] font-bold uppercase tracking-wider rounded-sm">
                      {tag}
                    </span>
                    <h3 className="font-display text-2xl sm:text-3xl font-bold">{svc.name}</h3>
                    <p className="text-sm text-slate-200 leading-relaxed line-clamp-2">{svc.summary}</p>
                    <div className="pt-2 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#FACC15] group-hover:gap-3 transition-all">
                      Explore {svc.short_title} <ArrowRight className="w-4 h-4" />
                    </div>
                  </div>
                </Link>
              ))}
          </div>

          {/* 4 Structured Specialist Service Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {specialistServices.map((s, idx) => (
              <Link
                key={s.slug}
                to={`/driving-lessons/${s.slug}`}
                className="novus-card rounded-sm overflow-hidden flex flex-col justify-between group"
              >
                <div>
                  <div className="relative h-40 overflow-hidden bg-slate-100">
                    <img
                      src={s.image_url || '/images/hero-harrogate-driving.jpg'}
                      alt={s.image_alt || s.name}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <span className="absolute bottom-2.5 left-2.5 bg-[#061133]/90 text-[#FACC15] text-[10px] font-bold px-2.5 py-0.5 rounded-sm tabular-nums">
                      0{idx + 3}
                    </span>
                  </div>
                  <div className="p-5">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-[#C8102E]">
                      {s.badge || s.category}
                    </div>
                    <h3 className="font-display font-bold text-lg text-[#061133] mt-1 group-hover:text-[#C8102E] transition-colors">
                      {s.name}
                    </h3>
                    <p className="text-xs text-slate-600 mt-2 leading-relaxed line-clamp-3">{s.summary}</p>
                  </div>
                </div>
                <div className="px-5 py-3.5 border-t border-slate-100 text-xs font-bold text-[#061133] group-hover:text-[#C8102E] flex items-center justify-between">
                  <span>View Details</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ============================================================
          5. WHY CHOOSE NOVUS (DEEP NAVY ARCHITECTURAL GRID)
          ============================================================ */}
      <section className="py-20 lg:py-26 bg-[#061133] bg-navy-grid text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
          <div className="max-w-2xl space-y-3">
            <span className="eyebrow eyebrow-gold">The Novus Standard</span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-white">
              Why Harrogate &amp; Knaresborough Learners Choose Novus
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 border-t border-white/15">
            {[
              {
                num: '01',
                title: 'Patient, Zero-Pressure Coaching',
                desc: 'Whether it is your first drive or you have struggled with driving anxiety for years, lessons adapt calmly to your pace.',
              },
              {
                num: '02',
                title: 'Clear Post-Lesson Feedback',
                desc: 'Every session concludes with structured, practical feedback so you always see measurable progress towards test standard.',
              },
              {
                num: '03',
                title: 'Dual-Control Modern Fleet',
                desc: 'Train in clean, reliable vehicles — our metallic orange Renault Captur (Manual) or white Vauxhall Corsa (Automatic).',
              },
              {
                num: '04',
                title: 'Real Local Test Mastery',
                desc: 'Dedicated familiarity with Harrogate multi-lane roundabouts and Knaresborough Driving Test Centre approaches (HG5 8QB).',
              },
            ].map((item) => (
              <div
                key={item.num}
                className="pt-8 pb-6 md:pr-8 lg:border-r last:lg:border-r-0 border-white/10 lg:px-6 first:lg:pl-0 space-y-3"
              >
                <div className="font-display text-3xl font-bold text-[#FACC15] tabular-nums">{item.num}</div>
                <h3 className="font-display text-lg font-bold text-white">{item.title}</h3>
                <p className="text-sm text-slate-300 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============================================================
          6. HOW OUR LESSONS WORK (CLEAN 3-STEP FLOW)
          ============================================================ */}
      <section className="py-20 bg-white border-b border-[#E3E6EC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <span className="eyebrow">Simple From Day One</span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#061133]">
              How Booking &amp; Starting Your Lessons Works
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
            <div className="hidden md:block absolute top-8 left-[16%] right-[16%] h-[1px] bg-slate-200" />
            {[
              {
                step: 'Step 01',
                title: 'Request Availability Online',
                desc: 'Choose manual or automatic, enter your Harrogate or Yorkshire postcode, and tell us your ideal days (Mon–Sat).',
              },
              {
                step: 'Step 02',
                title: 'Instructor Diary Confirmation',
                desc: 'Johnny reviews your location and replies directly via phone, WhatsApp, or email with confirmed times and rates.',
              },
              {
                step: 'Step 03',
                title: 'Structured Driving Progression',
                desc: 'Start comfortably on quiet residential roads and build steadily towards confident, independent driving and your test pass.',
              },
            ].map((s, idx) => (
              <div key={s.step} className="relative bg-white p-7 border border-[#E3E6EC] rounded-sm space-y-4">
                <div className="w-12 h-12 rounded-sm bg-[#061133] text-[#FACC15] font-display font-bold text-lg flex items-center justify-center relative z-10">
                  0{idx + 1}
                </div>
                <div className="text-[11px] font-bold uppercase tracking-widest text-[#C8102E]">{s.step}</div>
                <h3 className="font-display text-xl font-bold text-[#061133]">{s.title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============================================================
          7. PROFESSIONAL INSTRUCTOR SECTION (VERIFIED INFO ONLY)
          ============================================================ */}
      <section className="py-20 lg:py-26 bg-[#F5F4F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 space-y-6">
            <span className="eyebrow">Your Driving Instructor</span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#061133] leading-tight">
              Calm, Dedicated Guidance from {settings.instructor_name || 'Johnny'}.
            </h2>
            <p className="text-slate-600 text-base leading-relaxed">
              Across every verified Google review for Novus Driving School, learners highlight the same qualities: genuine patience, calm reassurance under pressure, adaptive lesson structure, and honest feedback that builds real confidence behind the wheel.
            </p>

            <div className="bg-white border border-[#E3E6EC] border-l-4 border-l-[#D4A017] p-6 rounded-sm space-y-3">
              <div className="flex gap-1 text-[#D4A017]">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-[#D4A017]" />
                ))}
              </div>
              <p className="text-sm text-[#061133] italic leading-relaxed">
                “After over 10 years of doubt, stress and anxiety, I had convinced myself I would never be able to drive. Johnny changed all of that. He is patient, encouraging and adapts lessons to your progress.”
              </p>
              <div className="text-xs font-bold text-slate-500">— Jak Katterfield · Verified Google Review</div>
            </div>

            <div className="flex flex-wrap gap-3 pt-1">
              <Link
                to="/about"
                className="px-6 py-3.5 rounded-sm bg-[#061133] hover:bg-[#102052] text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors"
              >
                Meet Novus &amp; Our Fleet <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/reviews"
                className="px-6 py-3.5 rounded-sm bg-white border border-slate-300 hover:border-[#061133] text-[#061133] text-sm font-semibold transition-colors"
              >
                Read All Reviews
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative rounded-sm overflow-hidden shadow-2xl border border-slate-200 bg-white p-3">
              <img
                src="/images/service-nervous-driver.jpg"
                alt="Patient driving instructor explaining a junction calmly to a smiling learner driver"
                loading="lazy"
                className="w-full h-[340px] sm:h-[420px] object-cover rounded-xs"
              />
              <div className="grid grid-cols-2 gap-3 pt-3 text-xs">
                <div className="bg-[#F5F4F0] p-3.5 rounded-xs">
                  <div className="font-bold text-[#061133]">Manual Car</div>
                  <div className="text-slate-600 mt-0.5">Orange Renault Captur · Dual Controls</div>
                </div>
                <div className="bg-[#F5F4F0] p-3.5 rounded-xs">
                  <div className="font-bold text-[#061133]">Automatic Car</div>
                  <div className="text-slate-600 mt-0.5">White Vauxhall Corsa · Dual Controls</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================
          8. THE 4-STAGE DRIVING LESSON PROCESS + KNARESBOROUGH TEST
          ============================================================ */}
      <section className="py-20 lg:py-26 bg-white border-y border-[#E3E6EC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-5 space-y-5">
            <img
              src="/images/service-test-prep-pass.jpg"
              alt="Happy British student celebrating a driving test pass beside a white automatic car"
              loading="lazy"
              className="w-full h-[320px] sm:h-[380px] object-cover rounded-sm shadow-xl"
            />
            <div className="bg-[#061133] text-white p-6 rounded-sm space-y-2 border-l-4 border-[#FACC15]">
              <div className="text-[11px] font-bold uppercase tracking-widest text-[#FACC15]">
                Local DVSA Test Centre
              </div>
              <div className="font-display font-bold text-base">{settings.test_centre_name}</div>
              <p className="text-xs text-slate-300 leading-relaxed">{settings.test_centre_address}</p>
            </div>
          </div>

          <div className="lg:col-span-7 space-y-8">
            <div className="space-y-3">
              <span className="eyebrow">Structured Curriculum</span>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#061133]">
                Your 4-Stage Journey to a Confident Test Pass
              </h2>
            </div>

            <div className="divide-y divide-slate-200 border-y border-slate-200">
              {[
                {
                  n: '01',
                  t: 'Cockpit Control & Quiet Nursery Streets',
                  d: 'Master seating, mirrors, smooth moving off, braking, and gentle turns on calm Harrogate residential roads.',
                },
                {
                  n: '02',
                  t: 'Junctions, Hills & Town Roundabouts',
                  d: 'Build confident observation across Harrogate traffic lights, Empress Roundabout, and steep hill starts.',
                },
                {
                  n: '03',
                  t: 'Higher Speeds, Rural Lanes & Manoeuvres',
                  d: 'Practise 60 mph North Yorkshire roads, A59/A658 junctions, bay parking, parallel parking, and independent sat-nav driving.',
                },
                {
                  n: '04',
                  t: 'Mock Tests & Knaresborough Test Readiness',
                  d: 'Realistic mock tests covering St James Business Park exits and Halfpenny Lane mini-roundabouts until test day feels calm.',
                },
              ].map((st) => (
                <div key={st.n} className="py-5 flex gap-5 items-start">
                  <span className="font-display text-2xl font-bold text-[#C8102E] tabular-nums shrink-0 w-9">
                    {st.n}
                  </span>
                  <div>
                    <h3 className="font-display font-bold text-lg text-[#061133]">{st.t}</h3>
                    <p className="text-sm text-slate-600 mt-1 leading-relaxed">{st.d}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================
          9. AREAS WE COVER (INTERACTIVE 20 KM MAP + POSTCODE SEARCH)
          ============================================================ */}
      <section className="py-20 lg:py-26 bg-[#F5F4F0] bg-stone-grid">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 space-y-6">
            <span className="eyebrow">20 km Verified Local Coverage</span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#061133] leading-tight">
              Covering {publishedLocationCount} Verified Communities Around Harrogate HG2.
            </h2>
            <p className="text-slate-600 text-base leading-relaxed">
              Every covered town, suburb, and village is mathematically verified within 20.0 km straight-line distance of our base on Leeds Road, Harrogate — with zero fake local office addresses.
            </p>

            <form onSubmit={handlePostcodeSearch} className="flex flex-col sm:flex-row gap-2.5">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={postcodeQuery}
                  onChange={(e) => setPostcodeQuery(e.target.value)}
                  placeholder="Enter your town or postcode (e.g. HG1, HG5, LS22)..."
                  className="w-full pl-11 pr-4 py-3.5 rounded-sm border border-slate-300 bg-white text-sm focus:outline-none focus:border-[#061133]"
                />
              </div>
              <button
                type="submit"
                className="px-6 py-3.5 rounded-sm bg-[#061133] hover:bg-[#C8102E] text-white font-semibold text-sm transition-colors cursor-pointer"
              >
                Check Area
              </button>
            </form>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
              {[
                ['Within 5 km', '13 Areas'],
                ['Within 10 km', '33 Areas'],
                ['Within 15 km', '54 Areas'],
                ['Within 20 km', '76 Areas'],
              ].map(([ring, count]) => (
                <Link
                  key={ring}
                  to="/areas-we-cover"
                  className="bg-white border border-[#E3E6EC] hover:border-[#C8102E] p-3.5 rounded-sm text-center transition-colors"
                >
                  <div className="text-xs font-bold text-[#061133]">{ring}</div>
                  <div className="text-[11px] font-semibold text-[#C8102E] mt-0.5 tabular-nums">{count}</div>
                </Link>
              ))}
            </div>

            <Link
              to="/areas-we-cover"
              className="inline-flex items-center gap-2 font-display font-bold text-sm text-[#061133] hover:text-[#C8102E]"
            >
              <Compass className="w-4 h-4 text-[#C8102E]" /> View Full Interactive Directory &amp; Distance Filters →
            </Link>
          </div>

          <div className="lg:col-span-6">
            <RadiusMapSvg locations={featuredLocations.length ? featuredLocations : PRIMARY_LOCATIONS} activeRadius={20} />
          </div>
        </div>
      </section>

      {/* ============================================================
          10. FEATURED LOCAL LOCATIONS (PHOTOGRAPHIC DESTINATION CARDS)
          ============================================================ */}
      <section className="py-20 bg-white border-t border-[#E3E6EC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-2">
              <span className="eyebrow">Featured Local Guides</span>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#061133]">
                Popular Areas We Teach Every Week
              </h2>
            </div>
            <Link to="/areas-we-cover" className="text-sm font-bold text-[#C8102E] hover:underline inline-flex items-center gap-1">
              All {publishedLocationCount} Local Pages <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredTownCards.map((t) => (
              <Link
                key={t.slug}
                to={`/areas-we-cover/${t.slug}`}
                className="novus-card rounded-sm overflow-hidden flex flex-col justify-between group"
              >
                <div>
                  <div className="relative h-44 overflow-hidden">
                    <img
                      src={t.img}
                      alt={`Driving lessons in ${t.name} (${t.postcode})`}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <span className="absolute top-3 left-3 bg-[#061133]/90 text-white text-[11px] font-bold px-2.5 py-1 rounded-sm">
                      {t.postcode}
                    </span>
                    <span className="absolute bottom-3 right-3 bg-white/95 text-[#061133] text-[10px] font-bold px-2 py-0.5 rounded-sm tabular-nums">
                      {t.dist}
                    </span>
                  </div>
                  <div className="p-5">
                    <h3 className="font-display font-bold text-lg text-[#061133] group-hover:text-[#C8102E] transition-colors">
                      Driving Lessons {t.name}
                    </h3>
                    <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">{t.desc}</p>
                  </div>
                </div>
                <div className="px-5 py-3 border-t border-slate-100 text-xs font-bold text-[#061133] group-hover:text-[#C8102E] flex items-center justify-between">
                  <span>Open {t.name} Guide</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </Link>
            ))}
          </div>

          {/* Quick Links Bar for Suburbs & Villages */}
          <div className="bg-[#F5F4F0] border border-[#E3E6EC] p-5 rounded-sm flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-[#061133] mr-2">Also Popular:</span>
            {featuredLocations
              .filter((l) => !['harrogate', 'knaresborough', 'wetherby', 'ripon'].includes(l.slug))
              .slice(0, 10)
              .map((loc) => (
                <Link
                  key={loc.slug}
                  to={`/areas-we-cover/${loc.slug}`}
                  className="px-3 py-1.5 bg-white border border-slate-200 hover:border-[#C8102E] hover:text-[#C8102E] text-xs font-semibold text-slate-700 rounded-sm transition-colors"
                >
                  {loc.name}
                </Link>
              ))}
          </div>
        </div>
      </section>

      {/* ============================================================
          11. GENUINE CUSTOMER REVIEWS (EDITORIAL DARK SHOWCASE)
          ============================================================ */}
      <section className="py-20 lg:py-26 bg-[#061133] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="space-y-3">
              <span className="eyebrow eyebrow-gold">Verified Student Testimonials</span>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-white">
                Rated {settings.google_rating} / 5.0 by Real Local Drivers
              </h2>
            </div>
            <Link
              to="/reviews"
              className="px-5 py-3 rounded-sm bg-white/10 hover:bg-white/20 border border-white/15 text-white text-sm font-semibold inline-flex items-center gap-2 shrink-0"
            >
              Read All Verified Reviews <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7">
            {featuredReview && (
              <div className="lg:col-span-5 bg-[#0C1B4D] border border-white/15 border-t-4 border-t-[#FACC15] p-8 rounded-sm flex flex-col justify-between space-y-6">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex gap-1 text-[#FACC15]">
                      {Array.from({ length: featuredReview.rating }).map((_, i) => (
                        <Star key={i} className="w-5 h-5 fill-[#FACC15]" />
                      ))}
                    </div>
                    <span className="text-xs font-semibold text-slate-300">{featuredReview.source}</span>
                  </div>
                  <p className="font-display text-xl sm:text-2xl font-medium text-white leading-snug">
                    “{featuredReview.review_text}”
                  </p>
                </div>
                <div className="pt-5 border-t border-white/10 flex items-center justify-between">
                  <div>
                    <div className="font-bold text-base text-white">{featuredReview.author_name}</div>
                    <div className="text-xs text-slate-400">{featuredReview.location_tag || 'Harrogate'}</div>
                  </div>
                  <span className="px-2.5 py-1 bg-emerald-500/20 text-emerald-300 text-xs font-bold rounded-sm">
                    Verified Pass
                  </span>
                </div>
              </div>
            )}

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6">
              {secondaryReviews.slice(0, 2).map((r) => (
                <article
                  key={r.id}
                  className="bg-white text-[#061133] p-7 rounded-sm flex flex-col justify-between space-y-5 shadow-lg"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex gap-0.5 text-[#D4A017]">
                        {Array.from({ length: r.rating }).map((_, i) => (
                          <Star key={i} className="w-4 h-4 fill-[#D4A017]" />
                        ))}
                      </div>
                      <span className="text-[11px] font-bold text-slate-400">{r.source}</span>
                    </div>
                    <p className="text-sm text-slate-700 leading-relaxed">“{r.review_text}”</p>
                  </div>
                  <div className="pt-4 border-t border-slate-100">
                    <div className="font-bold text-sm text-[#061133]">{r.author_name}</div>
                    <div className="text-xs text-slate-500">{r.service_tag || 'Verified Student'}</div>
                  </div>
                </article>
              ))}
              <div className="sm:col-span-2 bg-white/5 border border-white/10 p-5 rounded-sm flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <ShieldCheck className="w-6 h-6 text-[#FACC15] shrink-0" />
                  <div className="text-xs sm:text-sm text-slate-200">
                    <strong>Zero fabricated reviews.</strong> Every review is published directly from verified Google Maps &amp; Facebook feedback.
                  </div>
                </div>
                <a
                  href={settings.google_maps_url}
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs font-bold text-[#FACC15] hover:underline shrink-0"
                >
                  Verify on Google Maps →
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================
          12. FREQUENTLY ASKED QUESTIONS (ASYMMETRIC SPLIT)
          ============================================================ */}
      {faqs.length > 0 && (
        <section className="py-20 lg:py-26 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            <div className="lg:col-span-4 lg:sticky lg:top-28 space-y-5">
              <span className="eyebrow">Questions Answered</span>
              <h2 className="font-display text-3xl font-bold text-[#061133]">
                Frequently Asked Questions
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                Straightforward answers about starting manual or automatic lessons, provisional licences, pickup areas, and Knaresborough Driving Test Centre.
              </p>
              <div className="p-5 bg-[#F5F4F0] border border-[#E3E6EC] rounded-sm space-y-3">
                <div className="font-display font-bold text-sm text-[#061133]">Prefer to ask directly?</div>
                <a href={telHref} className="flex items-center gap-2 text-sm font-bold text-[#C8102E] tabular-nums">
                  <Phone className="w-4 h-4" /> {settings.phone_display}
                </a>
                <Link to="/faqs" className="block text-xs font-bold text-[#061133] hover:text-[#C8102E]">
                  View All FAQs →
                </Link>
              </div>
            </div>

            <div className="lg:col-span-8 divide-y divide-slate-200 border-y border-slate-200">
              {faqs.map((faq, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div key={faq.id} className="py-1">
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? null : idx)}
                      className="w-full py-5 text-left flex items-center justify-between gap-6 cursor-pointer group"
                    >
                      <div className="flex items-baseline gap-4">
                        <span className="font-display text-xs font-bold text-[#C8102E] tabular-nums">
                          0{idx + 1}
                        </span>
                        <span className="font-display font-bold text-base sm:text-lg text-[#061133] group-hover:text-[#C8102E] transition-colors">
                          {faq.question}
                        </span>
                      </div>
                      <ChevronDown
                        className={`w-5 h-5 text-slate-400 shrink-0 transition-transform duration-200 ${
                          isOpen ? 'rotate-180 text-[#C8102E]' : ''
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div className="pl-9 pr-4 pb-5 text-sm sm:text-base text-slate-600 leading-relaxed">
                        {faq.answer}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* ============================================================
          13. STRONG CINEMATIC BOOKING CTA BANNER — Full-Clarity Image (Zero Overlay)
          ============================================================ */}
      <section className="relative bg-[#061133] text-white overflow-hidden">
        <img
          src="/images/location-knaresborough-viaduct.jpg"
          alt="Knaresborough Viaduct and North Yorkshire countryside"
          loading="lazy"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-18 lg:py-24 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
          <div className="max-w-2xl space-y-3 [text-shadow:0_2px_12px_rgba(3,9,31,0.92)]">
            <span className="eyebrow eyebrow-gold">Start Driving with Novus</span>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold leading-tight">
              Ready to Book Your Driving Lessons in Harrogate?
            </h2>
            <p className="text-white text-base leading-relaxed font-medium">
              Submit your preferred manual or automatic lesson slot online in 60 seconds, or message us directly on WhatsApp.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3.5 shrink-0 w-full sm:w-auto">
            <Link
              to="/book-lessons"
              className="px-8 py-4 rounded-sm bg-[#C8102E] hover:bg-[#A00C24] text-white font-bold text-sm text-center shadow-xl inline-flex items-center justify-center gap-2 transition-colors"
            >
              Book Driving Lessons <ArrowRight className="w-4 h-4" />
            </Link>
            <a
              href={waHref}
              target="_blank"
              rel="noreferrer"
              className="px-7 py-4 rounded-sm bg-white text-[#061133] hover:bg-[#F5F4F0] font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors"
            >
              <MessageCircle className="w-4 h-4 text-emerald-700" /> WhatsApp {settings.phone_display}
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
