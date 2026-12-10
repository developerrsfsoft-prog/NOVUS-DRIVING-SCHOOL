import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Award, Car, CheckCircle2, MapPin, ShieldCheck, Star } from 'lucide-react';
import { apiRequest } from '../api/client';
import { useSite } from '../context/SiteContext';
import { SEOHead } from '../components/SEOHead';
import { Breadcrumbs } from '../components/Breadcrumbs';
import type { PageRecord } from '../types';

export function AboutPage() {
  const { settings } = useSite();
  const [page, setPage] = useState<PageRecord | null>(null);

  useEffect(() => {
    apiRequest<PageRecord>('/api/pages/about').then(setPage).catch(() => {});
  }, []);

  const paragraphs: string[] = page?.content?.storyParagraphs || [
    'Novus Driving School was built around a clear standard: learning to drive should feel calm, structured, and genuinely empowering. Based on Leeds Road, Harrogate (HG2 8AY), we deliver modern manual and automatic driving lessons across Harrogate, Knaresborough, and surrounding Yorkshire communities.',
    'Students consistently highlight Johnny’s patient, encouraging approach and clear post-lesson feedback — helping first-time learners, returning licence holders, and drivers who previously struggled with road anxiety build safe, independent skills for life.',
  ];

  const pillars: { title: string; desc: string }[] = page?.content?.pillars || [
    { title: 'Adaptive, Calm Coaching', desc: 'Lessons match how you learn best — steady progress with clear explanations and zero pressure.' },
    { title: 'Structured Post-Lesson Debriefs', desc: 'Honest, practical recaps at the end of every drive so you always know what improves next.' },
    { title: 'Dual-Control Modern Fleet', desc: 'Clean, regularly maintained Renault Captur (Manual) and Vauxhall Corsa (Automatic).' },
    { title: 'Safe Driving for Life', desc: 'Prepared thoroughly for Knaresborough Driving Test Centre and independent Yorkshire driving.' },
  ];

  const breadcrumbs = [
    { name: 'Home', path: '/' },
    { name: 'About Us', path: '/about' },
  ];

  return (
    <>
      <SEOHead
        title={page?.seo_title || 'About Novus Driving School | Harrogate HG2 8AY'}
        description={page?.meta_description || 'Meet Novus Driving School on Leeds Rd, Harrogate HG2 8AY. Rated 5.0★ on Google for patient manual and automatic tuition.'}
        canonicalPath="/about"
        ogImage={page?.hero_image || '/images/about-harrogate-town.jpg'}
        breadcrumbs={breadcrumbs}
      />
      <Breadcrumbs items={breadcrumbs} />

      {/* Full-Bleed Harrogate Editorial Masthead — Full-Clarity Image (Zero Overlay) */}
      <section className="relative bg-[#03091F] text-white overflow-hidden">
        <img
          src={page?.hero_image || '/images/about-harrogate-town.jpg'}
          alt="Sunny Victorian stone street beside The Stray in Harrogate, North Yorkshire"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-28 [text-shadow:0_2px_12px_rgba(3,9,31,0.92)]">
          <div className="max-w-3xl space-y-5">
            <span className="eyebrow eyebrow-gold">{page?.hero_badge || 'About Novus Driving School'}</span>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold leading-[1.06]">
              {page?.title || 'Patient, Modern Driving Instruction Rooted in Harrogate.'}
            </h1>
            <p className="text-white text-base sm:text-lg leading-relaxed max-w-2xl font-medium">
              {page?.subtitle || 'Based on Leeds Road, Harrogate (HG2 8AY), helping learners across Harrogate and Knaresborough achieve genuine independence on the road.'}
            </p>
          </div>

          <div className="mt-10 pt-8 border-t border-white/30 grid grid-cols-2 sm:grid-cols-4 gap-6 text-sm">
            <div>
              <div className="font-display text-2xl font-bold text-[#FACC15]">{settings.google_rating} ★</div>
              <div className="text-xs text-white font-semibold mt-0.5">Verified Google Rating</div>
            </div>
            <div>
              <div className="font-display text-2xl font-bold text-white">HG2 8AY</div>
              <div className="text-xs text-white font-semibold mt-0.5">Leeds Rd, Harrogate Base</div>
            </div>
            <div>
              <div className="font-display text-2xl font-bold text-white">Dual Fleet</div>
              <div className="text-xs text-white font-semibold mt-0.5">Manual &amp; Automatic Cars</div>
            </div>
            <div>
              <div className="font-display text-2xl font-bold text-white">20 km</div>
              <div className="text-xs text-white font-semibold mt-0.5">Verified Local Catchment</div>
            </div>
          </div>
        </div>
      </section>

      {/* Editorial Narrative + Teaching Principles */}
      <section className="py-20 lg:py-26 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-14 items-start">
          <div className="lg:col-span-7 space-y-6">
            <span className="eyebrow">Our Philosophy</span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#061133] leading-tight">
              {page?.content?.storyTitle || 'Why Learners Across Harrogate & Knaresborough Trust Novus'}
            </h2>
            <div className="space-y-4 text-slate-600 text-base leading-relaxed">
              {paragraphs.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-6 border-t border-slate-200">
              {pillars.map((pillar, i) => (
                <div key={i} className="space-y-2">
                  <div className="flex items-center gap-2.5">
                    <span className="font-display text-sm font-bold text-[#C8102E] tabular-nums">0{i + 1}</span>
                    <h3 className="font-display font-bold text-base text-[#061133]">{pillar.title}</h3>
                  </div>
                  <p className="text-sm text-slate-600 leading-relaxed">{pillar.desc}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Instructor Spotlight Column */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-[#F5F4F0] border border-[#E3E6EC] rounded-sm overflow-hidden">
              <img
                src="/images/service-nervous-driver.jpg"
                alt="Calm driving instructor guiding a smiling learner driver in Harrogate"
                className="w-full h-60 object-cover"
              />
              <div className="p-7 space-y-4">
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-widest text-[#C8102E]">Lead Instructor</div>
                  <h3 className="font-display text-2xl font-bold text-[#061133] mt-0.5">
                    {settings.instructor_name || 'Johnny'}
                  </h3>
                  <div className="text-xs text-slate-500">Harrogate &amp; Knaresborough Tuition</div>
                </div>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {page?.content?.instructorBio ||
                    'Consistently praised across verified 5-star Google reviews for patience, calm reassurance, and structured post-lesson feedback.'}
                </p>
                <div className="pt-4 border-t border-slate-200 space-y-2 text-xs font-semibold text-[#061133]">
                  <div className="flex items-center gap-2"><ShieldCheck className="w-4 h-4 text-[#C8102E]" /> Qualified &amp; Experienced Driving School</div>
                  <div className="flex items-center gap-2"><Award className="w-4 h-4 text-[#D4A017]" /> Proven First-Time &amp; Zero-Fault Passes</div>
                  <div className="flex items-center gap-2"><MapPin className="w-4 h-4 text-[#061133]" /> Based at {settings.address_line}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Dual Tuition Fleet Technical Showcase */}
      <section className="py-20 bg-[#061133] bg-navy-grid text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2">
              <span className="eyebrow eyebrow-gold">Verified Tuition Fleet</span>
              <h2 className="font-display text-3xl sm:text-4xl font-bold">Two Modern Dual-Control Vehicles</h2>
            </div>
            <Link to="/driving-lessons" className="text-sm font-bold text-[#FACC15] hover:underline inline-flex items-center gap-1.5">
              Compare Manual vs. Automatic <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="bg-[#0B1945] border border-white/10 rounded-sm overflow-hidden grid grid-cols-1 sm:grid-cols-12">
              <img
                src="/images/service-manual-yorkshire.jpg"
                alt="Metallic orange Renault Captur style manual vehicle on Yorkshire road"
                className="sm:col-span-5 w-full h-56 sm:h-full object-cover"
              />
              <div className="sm:col-span-7 p-7 flex flex-col justify-between space-y-4">
                <div>
                  <span className="inline-block px-2.5 py-0.5 bg-[#C8102E] text-white text-[10px] font-bold uppercase tracking-wider rounded-sm">
                    Manual Tuition
                  </span>
                  <h3 className="font-display text-xl font-bold mt-2">Metallic Orange Renault Captur</h3>
                  <p className="text-xs text-slate-300 mt-2 leading-relaxed">
                    Elevated seating position for clear sightlines at Harrogate junctions, smooth progressive clutch feel, and full dual controls.
                  </p>
                </div>
                <ul className="space-y-1.5 text-xs text-slate-200">
                  <li className="flex items-center gap-2"><CheckCircle2 className="w-3.5 h-3.5 text-[#FACC15]" /> Full UK Manual &amp; Auto Licence</li>
                  <li className="flex items-center gap-2"><CheckCircle2 className="w-3.5 h-3.5 text-[#FACC15]" /> Ideal for Hill-Start Mastery</li>
                </ul>
                <Link to="/driving-lessons/manual-driving-lessons" className="text-xs font-bold text-[#FACC15] inline-flex items-center gap-1">
                  Manual Lesson Details <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>

            <div className="bg-[#0B1945] border border-white/10 rounded-sm overflow-hidden grid grid-cols-1 sm:grid-cols-12">
              <img
                src="/images/service-automatic-roundabout.jpg"
                alt="White Vauxhall Corsa style automatic vehicle on North Yorkshire roundabout"
                className="sm:col-span-5 w-full h-56 sm:h-full object-cover"
              />
              <div className="sm:col-span-7 p-7 flex flex-col justify-between space-y-4">
                <div>
                  <span className="inline-block px-2.5 py-0.5 bg-white text-[#061133] text-[10px] font-bold uppercase tracking-wider rounded-sm">
                    Automatic Tuition
                  </span>
                  <h3 className="font-display text-xl font-bold mt-2">White Vauxhall Corsa (Black Roof)</h3>
                  <p className="text-xs text-slate-300 mt-2 leading-relaxed">
                    Modern, responsive automatic hatchback with dual controls — removing gear stress so you focus completely on road awareness.
                  </p>
                </div>
                <ul className="space-y-1.5 text-xs text-slate-200">
                  <li className="flex items-center gap-2"><CheckCircle2 className="w-3.5 h-3.5 text-[#FACC15]" /> Zero Stalling &amp; Smooth Hill Starts</li>
                  <li className="flex items-center gap-2"><CheckCircle2 className="w-3.5 h-3.5 text-[#FACC15]" /> Future-Ready for EV &amp; Hybrid Cars</li>
                </ul>
                <Link to="/driving-lessons/automatic-driving-lessons" className="text-xs font-bold text-[#FACC15] inline-flex items-center gap-1">
                  Automatic Lesson Details <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Bottom CTA Strip */}
      <section className="py-16 bg-[#F5F4F0] border-t border-[#E3E6EC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#061133]">
              Ready to Start Learning with Novus?
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Request manual or automatic availability online or call {settings.phone_display}.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link to="/book-lessons" className="px-6 py-3.5 rounded-sm bg-[#C8102E] hover:bg-[#A00C24] text-white font-bold text-sm inline-flex items-center gap-2">
              Book Driving Lessons <ArrowRight className="w-4 h-4" />
            </Link>
            <Link to="/reviews" className="px-6 py-3.5 rounded-sm bg-white border border-slate-300 text-[#061133] font-bold text-sm inline-flex items-center gap-2">
              <Star className="w-4 h-4 text-[#D4A017] fill-[#D4A017]" /> Read 5.0★ Reviews
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
