import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Info } from 'lucide-react';
import { apiRequest } from '../api/client';
import { useSite } from '../context/SiteContext';
import { SEOHead } from '../components/SEOHead';
import { Breadcrumbs } from '../components/Breadcrumbs';
import type { ServiceItem } from '../types';

export function DrivingLessonsPage() {
  const { settings, services: siteServices } = useSite();
  const [services, setServices] = useState<ServiceItem[]>(siteServices);

  useEffect(() => {
    apiRequest<ServiceItem[]>('/api/services')
      .then((rows) => rows.length && setServices(rows))
      .catch(() => {});
  }, []);

  const primaryTwo = services.filter(
    (s) => s.slug === 'manual-driving-lessons' || s.slug === 'automatic-driving-lessons'
  );
  const specialist = services.filter(
    (s) => s.slug !== 'manual-driving-lessons' && s.slug !== 'automatic-driving-lessons'
  );

  const breadcrumbs = [
    { name: 'Home', path: '/' },
    { name: 'Driving Lessons', path: '/driving-lessons' },
  ];

  return (
    <>
      <SEOHead
        title="Driving Lessons Harrogate & Knaresborough | Manual, Automatic & Refresher | Novus"
        description="Explore manual, automatic, beginner, refresher, nervous driver, and Knaresborough driving test preparation lessons with 5.0★ rated Novus Driving School."
        canonicalPath="/driving-lessons"
        breadcrumbs={breadcrumbs}
      />
      <Breadcrumbs items={breadcrumbs} />

      {/* Split Editorial Navy Header with Dual Vehicle Preview */}
      <section className="bg-[#061133] text-white">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-7 px-4 sm:px-6 lg:px-8 py-16 lg:py-22 flex flex-col justify-center space-y-5">
            <span className="eyebrow eyebrow-gold">Harrogate &amp; Knaresborough Tuition</span>
            <h1 className="font-display text-4xl sm:text-5xl font-bold leading-[1.08]">
              Driving Lessons Tailored to How You Learn Best.
            </h1>
            <p className="text-slate-300 text-base leading-relaxed max-w-xl">
              Choose full manual freedom in our metallic orange Renault Captur or calm, stall-free automatic tuition in our white Vauxhall Corsa — structured for beginners, nervous learners, test candidates, and returning drivers.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                to="/book-lessons"
                className="px-6 py-3.5 rounded-sm bg-[#C8102E] hover:bg-[#A00C24] text-white font-bold text-sm inline-flex items-center gap-2 transition-colors"
              >
                Book Driving Lessons <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/get-a-quote"
                className="px-6 py-3.5 rounded-sm bg-white/10 hover:bg-white/20 text-white font-semibold text-sm transition-colors"
              >
                Request Rates &amp; Availability
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 grid grid-cols-2 lg:grid-cols-1 lg:grid-rows-2 gap-px bg-white/15">
            <img
              src="/images/service-manual-yorkshire.jpg"
              alt="Manual Renault Captur style car on a Yorkshire road"
              className="w-full h-52 lg:h-full object-cover"
            />
            <img
              src="/images/service-automatic-roundabout.jpg"
              alt="Automatic Vauxhall Corsa style car on a Yorkshire roundabout"
              className="w-full h-52 lg:h-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* Flagship Transmission Pair */}
      <section className="py-18 lg:py-22 bg-[#F5F4F0] border-b border-[#E3E6EC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="max-w-2xl space-y-2">
            <span className="eyebrow">Step 1 · Choose Your Gearbox</span>
            <h2 className="font-display text-3xl font-bold text-[#061133]">Manual &amp; Automatic Core Programmes</h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {primaryTwo.map((s) => {
              const videoSrc =
                s.slug === 'manual-driving-lessons'
                  ? '/videos/manual-driving.mp4'
                  : s.slug === 'automatic-driving-lessons'
                  ? '/videos/automatic-driving.mp4'
                  : null;
              return (
                <article key={s.slug} className="novus-card rounded-sm overflow-hidden flex flex-col">
                  <div className="relative h-64 overflow-hidden bg-[#03091F]">
                    {videoSrc ? (
                      <video
                        src={videoSrc}
                        autoPlay
                        loop
                        muted
                        playsInline
                        preload="auto"
                        aria-hidden="true"
                        className="w-full h-full object-cover pointer-events-none"
                      />
                    ) : (
                      <img
                        src={s.image_url || '/images/hero-harrogate-driving.jpg'}
                        alt={s.image_alt || s.name}
                        className="w-full h-full object-cover"
                      />
                    )}
                    <span className="absolute top-4 left-4 px-3 py-1 bg-[#061133] text-[#FACC15] text-xs font-bold uppercase tracking-wider rounded-sm">
                      {s.badge}
                    </span>
                  </div>
                <div className="p-7 flex-1 flex flex-col justify-between space-y-5">
                  <div>
                    <h3 className="font-display text-2xl font-bold text-[#061133]">{s.name}</h3>
                    <p className="text-sm text-slate-600 mt-2 leading-relaxed">{s.summary}</p>
                    {s.highlights?.length > 0 && (
                      <ul className="mt-4 space-y-2 text-xs text-slate-700">
                        {s.highlights.slice(0, 3).map((h, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <CheckCircle2 className="w-4 h-4 text-[#C8102E] shrink-0 mt-0.5" />
                            <span>{h}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                  <div className="pt-5 border-t border-slate-100 flex items-center justify-between gap-3">
                    <Link
                      to={`/driving-lessons/${s.slug}`}
                      className="text-sm font-bold text-[#061133] hover:text-[#C8102E] inline-flex items-center gap-1.5"
                    >
                      View Full Syllabus <ArrowRight className="w-4 h-4" />
                    </Link>
                    <Link
                      to={`/book-lessons?type=${encodeURIComponent(s.name)}`}
                      className="px-4 py-2 rounded-sm bg-[#C8102E] hover:bg-[#A00C24] text-white text-xs font-bold"
                    >
                      Book Now
                    </Link>
                  </div>
                </div>
              </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Alternating Editorial Specialist Lesson Rows */}
      <section className="py-18 lg:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="max-w-2xl space-y-2">
            <span className="eyebrow">Step 2 · Specialist Tuition Tracks</span>
            <h2 className="font-display text-3xl font-bold text-[#061133]">
              Support Built Around Your Experience Level
            </h2>
          </div>

          <div className="space-y-8">
            {specialist.map((s, idx) => {
              const reversed = idx % 2 === 1;
              return (
                <article
                  key={s.slug}
                  className="grid grid-cols-1 lg:grid-cols-12 border border-[#E3E6EC] rounded-sm overflow-hidden bg-white shadow-xs hover:shadow-lg transition-shadow"
                >
                  <div className={`lg:col-span-5 ${reversed ? 'lg:order-2' : ''}`}>
                    <img
                      src={s.image_url || '/images/hero-harrogate-driving.jpg'}
                      alt={s.image_alt || s.name}
                      loading="lazy"
                      className="w-full h-60 lg:h-full object-cover"
                    />
                  </div>
                  <div className="lg:col-span-7 p-7 sm:p-9 flex flex-col justify-between space-y-5">
                    <div className="space-y-3">
                      <div className="flex items-center gap-3">
                        <span className="font-display text-xs font-bold text-[#C8102E] tabular-nums">0{idx + 1}</span>
                        <span className="text-[11px] font-bold uppercase tracking-widest text-slate-500">
                          {s.badge || s.category}
                        </span>
                      </div>
                      <h3 className="font-display text-2xl font-bold text-[#061133]">{s.name}</h3>
                      <p className="text-sm sm:text-base text-slate-600 leading-relaxed">{s.summary}</p>
                      {s.highlights?.length > 0 && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2 text-xs text-slate-700">
                          {s.highlights.slice(0, 4).map((h, i) => (
                            <div key={i} className="flex items-start gap-2">
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 shrink-0 mt-0.5" />
                              <span>{h}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                    <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                      <Link
                        to={`/driving-lessons/${s.slug}`}
                        className="text-sm font-bold text-[#061133] hover:text-[#C8102E] inline-flex items-center gap-1.5"
                      >
                        Explore {s.short_title} <ArrowRight className="w-4 h-4" />
                      </Link>
                      <Link
                        to={`/book-lessons?type=${encodeURIComponent(s.name)}`}
                        className="px-5 py-2.5 rounded-sm bg-[#061133] hover:bg-[#C8102E] text-white text-xs font-bold transition-colors"
                      >
                        Enquire for {s.short_title}
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Comparison Matrix & Transparent Pricing Panel */}
      <section className="py-18 bg-[#F5F4F0] border-t border-[#E3E6EC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8 bg-white rounded-sm border border-[#E3E6EC] overflow-hidden">
            <div className="bg-[#061133] text-white px-6 py-4">
              <h2 className="font-display text-lg font-bold">Manual vs. Automatic — Side-by-Side Guide</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-[#F5F4F0] border-b border-[#E3E6EC] text-xs uppercase tracking-wider text-slate-600">
                  <tr>
                    <th className="px-5 py-3.5 font-bold">Factor</th>
                    <th className="px-5 py-3.5 font-bold text-[#061133]">Manual (Renault Captur)</th>
                    <th className="px-5 py-3.5 font-bold text-[#061133]">Automatic (Vauxhall Corsa)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  <tr>
                    <td className="px-5 py-4 font-semibold text-[#061133]">UK Licence Scope</td>
                    <td className="px-5 py-4 text-slate-600">Drive both manual &amp; automatic cars</td>
                    <td className="px-5 py-4 text-slate-600">Automatic, hybrid &amp; electric (EV) vehicles</td>
                  </tr>
                  <tr className="bg-[#F5F4F0]/50">
                    <td className="px-5 py-4 font-semibold text-[#061133]">Learning Focus</td>
                    <td className="px-5 py-4 text-slate-600">Full clutch &amp; gear coordination</td>
                    <td className="px-5 py-4 text-slate-600">Immediate focus on road awareness, zero stalling</td>
                  </tr>
                  <tr>
                    <td className="px-5 py-4 font-semibold text-[#061133]">Harrogate Hills</td>
                    <td className="px-5 py-4 text-slate-600">Structured bite-point hill-start mastery</td>
                    <td className="px-5 py-4 text-slate-600">Smooth, effortless starts on steep gradients</td>
                  </tr>
                  <tr className="bg-[#F5F4F0]/50">
                    <td className="px-5 py-4 font-semibold text-[#061133]">Best Suited For</td>
                    <td className="px-5 py-4 text-slate-600">Maximum flexibility &amp; traditional starter cars</td>
                    <td className="px-5 py-4 text-slate-600">Anxious learners, busy town traffic &amp; future EVs</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div className="lg:col-span-4 bg-[#061133] text-white rounded-sm p-7 space-y-5 border-t-4 border-[#FACC15]">
            <div className="flex items-center gap-2 font-display font-bold text-lg">
              <Info className="w-5 h-5 text-[#FACC15]" /> Current Lesson Rates
            </div>
            <p className="text-sm text-slate-300 leading-relaxed">{settings.pricing_note}</p>
            <div className="text-xs text-slate-300 space-y-2 pt-3 border-t border-white/10">
              <div>• Flexible 1 hr, 1.5 hr &amp; 2 hr sessions</div>
              <div>• Operating Mon–Sat (Thursday until 7:00 PM)</div>
              <div>• Confirmed directly with your instructor</div>
            </div>
            <Link
              to="/get-a-quote"
              className="w-full py-3.5 rounded-sm bg-[#C8102E] hover:bg-[#A00C24] text-white font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors"
            >
              Get a Personalised Quote <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
