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
    'Novus Driving School operates from Leeds Road, Harrogate (HG2 8AY), delivering structured manual and automatic driving lessons across Harrogate, Knaresborough, and surrounding Yorkshire communities.',
    'Students praise Johnny’s calm, encouraging coaching style and clear lesson feedback — helping both complete beginners and anxious learners pass safely with lasting independence.',
  ];
  const pillars: { title: string; desc: string }[] = page?.content?.pillars || [
    { title: 'Adaptive, Calm Coaching', desc: 'Lessons match your pace with zero rushing or pressure.' },
    { title: 'Clear Feedback Every Lesson', desc: 'Actionable post-lesson debriefs so you see genuine progress.' },
    { title: 'Modern Dual-Control Fleet', desc: 'Renault Captur (Manual) and Vauxhall Corsa (Automatic).' },
    { title: 'Safe Driving for Life', desc: 'Prepared for Knaresborough Driving Test Centre and everyday independence.' },
  ];

  const breadcrumbs = [
    { name: 'Home', path: '/' },
    { name: 'About Us', path: '/about' },
  ];

  return (
    <>
      <SEOHead
        title={page?.seo_title || 'About Novus Driving School | Harrogate HG2 8AY'}
        description={page?.meta_description || 'Meet Novus Driving School in Harrogate. Patient manual and automatic driving lessons with modern dual-control vehicles.'}
        canonicalPath="/about"
        breadcrumbs={breadcrumbs}
      />
      <Breadcrumbs items={breadcrumbs} />

      {/* Editorial Header */}
      <section className="bg-[#020A2E] text-white py-14 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-5">
            <span className="inline-block px-3 py-1 rounded-full bg-white/10 text-[#FCA5A5] text-xs font-extrabold uppercase tracking-wider">
              {page?.hero_badge || 'About Novus Driving School'}
            </span>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold leading-tight">
              {page?.title || 'Patient, Modern Driving Instruction Rooted in Harrogate'}
            </h1>
            <p className="text-slate-300 text-base sm:text-lg leading-relaxed max-w-2xl">
              {page?.subtitle || 'Based on Leeds Road, Harrogate (HG2 8AY), Novus Driving School helps learners build genuine, lifelong driving confidence.'}
            </p>
            <div className="flex flex-wrap gap-3 pt-2 text-xs font-bold">
              <span className="px-3.5 py-2 rounded-lg bg-white/10 text-amber-300 inline-flex items-center gap-1.5">
                <Star className="w-3.5 h-3.5 fill-amber-300" /> {settings.google_rating}★ Google Maps Rating
              </span>
              <span className="px-3.5 py-2 rounded-lg bg-white/10 text-slate-100 inline-flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-[#F87171]" /> Leeds Rd, Harrogate HG2 8AY
              </span>
            </div>
          </div>
          <div className="lg:col-span-5">
            <img
              src={page?.hero_image || '/images/about-harrogate-town.jpg'}
              alt="Sunny Harrogate Victorian stone street beside The Stray parkland"
              className="w-full h-72 sm:h-80 object-cover rounded-2xl border border-white/15 shadow-2xl"
            />
          </div>
        </div>
      </section>

      {/* Story + Instructor Spotlight */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-7 space-y-5">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#020A2E]">
              {page?.content?.storyTitle || 'Why Learners Across Harrogate & Knaresborough Choose Novus'}
            </h2>
            {paragraphs.map((p, i) => (
              <p key={i} className="text-slate-600 leading-relaxed text-base">
                {p}
              </p>
            ))}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4">
              {pillars.map((pillar, i) => (
                <div key={i} className="p-5 rounded-2xl bg-[#F7F8FA] border border-slate-200">
                  <div className="font-extrabold text-sm text-[#020A2E] flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#BB0F0D] shrink-0" />
                    {pillar.title}
                  </div>
                  <p className="text-xs text-slate-600 mt-2 leading-relaxed">{pillar.desc}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 space-y-6">
            <div className="rounded-2xl border border-slate-200 bg-[#F7F8FA] p-7 space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-14 h-14 rounded-2xl bg-[#020A2E] text-white flex items-center justify-center font-extrabold text-xl">
                  {settings.instructor_name?.charAt(0) || 'J'}
                </div>
                <div>
                  <div className="text-xs font-extrabold uppercase tracking-wider text-[#BB0F0D]">Lead Instructor</div>
                  <h3 className="text-xl font-extrabold text-[#020A2E]">{settings.instructor_name || 'Johnny'}</h3>
                  <div className="text-xs text-slate-500">Harrogate &amp; Knaresborough Specialist</div>
                </div>
              </div>
              <p className="text-sm text-slate-600 leading-relaxed">
                {page?.content?.instructorBio ||
                  'Praised across verified 5-star Google reviews for patience, encouraging guidance, and clear feedback after every lesson.'}
              </p>
              <div className="pt-3 border-t border-slate-200 space-y-2 text-xs text-slate-700">
                <div className="flex items-center gap-2"><ShieldCheck className="w-4 h-4 text-emerald-600" /> Qualified &amp; Experienced Driving Instruction</div>
                <div className="flex items-center gap-2"><Award className="w-4 h-4 text-amber-600" /> Proven First-Time &amp; Zero-Fault Test Passes</div>
                <div className="flex items-center gap-2"><Car className="w-4 h-4 text-[#020A2E]" /> Both Manual &amp; Automatic Tuition Available</div>
              </div>
            </div>

            <div className="rounded-2xl bg-[#020A2E] text-white p-7 space-y-4">
              <h3 className="text-lg font-extrabold">Our Verified Tuition Fleet</h3>
              <div className="space-y-4">
                <div className="flex gap-4 items-center bg-white/5 p-3 rounded-xl border border-white/10">
                  <img src="/images/service-manual-yorkshire.jpg" alt="Manual Renault Captur style car" className="w-24 h-16 object-cover rounded-lg shrink-0" />
                  <div>
                    <div className="text-xs font-bold text-amber-300">MANUAL</div>
                    <div className="font-bold text-sm">Metallic Orange Renault Captur</div>
                    <div className="text-xs text-slate-300">Elevated view, smooth clutch &amp; dual controls.</div>
                  </div>
                </div>
                <div className="flex gap-4 items-center bg-white/5 p-3 rounded-xl border border-white/10">
                  <img src="/images/service-automatic-roundabout.jpg" alt="Automatic Vauxhall Corsa style car" className="w-24 h-16 object-cover rounded-lg shrink-0" />
                  <div>
                    <div className="text-xs font-bold text-emerald-300">AUTOMATIC</div>
                    <div className="font-bold text-sm">White Vauxhall Corsa (Black Roof)</div>
                    <div className="text-xs text-slate-300">Responsive, stall-free automatic tuition.</div>
                  </div>
                </div>
              </div>
              <Link to="/book-lessons" className="w-full py-3 rounded-xl bg-[#BB0F0D] hover:bg-[#960B0A] text-white font-bold text-sm inline-flex items-center justify-center gap-2">
                Book Your First Lesson <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
