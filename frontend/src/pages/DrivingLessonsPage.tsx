import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Info } from 'lucide-react';
import { apiRequest } from '../api/client';
import { useSite } from '../context/SiteContext';
import { SEOHead } from '../components/SEOHead';
import { Breadcrumbs } from '../components/Breadcrumbs';
import type { ServiceItem } from '../types';

export function DrivingLessonsPage() {
  const { settings } = useSite();
  const [services, setServices] = useState<ServiceItem[]>([]);

  useEffect(() => {
    apiRequest<ServiceItem[]>('/api/services').then(setServices).catch(() => {});
  }, []);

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

      <section className="bg-gradient-to-r from-[#020A2E] to-[#101F5A] text-white py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl space-y-3">
            <span className="text-xs font-extrabold uppercase tracking-widest text-[#FCA5A5]">
              Harrogate &amp; Knaresborough Driving Tuition
            </span>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold">
              Driving Lessons Tailored to Your Goals
            </h1>
            <p className="text-slate-300 text-base leading-relaxed">
              From complete beginners taking their very first drive to full licence holders rebuilding confidence, every Novus lesson is calm, structured, and adapted to how you learn.
            </p>
          </div>
          <Link
            to="/book-lessons"
            className="px-6 py-3.5 rounded-xl bg-[#BB0F0D] hover:bg-[#960B0A] text-white font-bold text-sm inline-flex items-center justify-center gap-2 shrink-0"
          >
            Request Availability <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* Services Grid */}
      <section className="py-14 bg-[#F7F8FA]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {services.map((s) => (
            <article
              key={s.slug}
              className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs hover:shadow-xl transition-all flex flex-col"
            >
              <div className="relative h-48 overflow-hidden bg-slate-100">
                <img
                  src={s.image_url || '/images/hero-harrogate-driving.jpg'}
                  alt={s.image_alt || s.name}
                  loading="lazy"
                  className="w-full h-full object-cover"
                />
                {s.badge && (
                  <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-[#020A2E]/90 text-white text-[11px] font-bold">
                    {s.badge}
                  </span>
                )}
              </div>
              <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                <div>
                  <h2 className="text-xl font-extrabold text-[#020A2E]">{s.name}</h2>
                  <p className="text-sm text-slate-600 mt-2 leading-relaxed">{s.summary}</p>
                  {s.highlights?.length > 0 && (
                    <ul className="mt-4 space-y-1.5 text-xs text-slate-700">
                      {s.highlights.slice(0, 3).map((h, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                          <span>{h}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
                <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-2">
                  <Link
                    to={`/driving-lessons/${s.slug}`}
                    className="text-sm font-bold text-[#BB0F0D] inline-flex items-center gap-1 hover:underline"
                  >
                    Full Details <ArrowRight className="w-4 h-4" />
                  </Link>
                  <Link
                    to={`/book-lessons?type=${encodeURIComponent(s.name)}`}
                    className="px-3.5 py-2 rounded-lg bg-[#020A2E] hover:bg-[#0F1A47] text-white text-xs font-bold"
                  >
                    Book
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Manual vs Automatic Comparison + Transparent Pricing Note */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8 rounded-2xl border border-slate-200 overflow-hidden">
            <div className="bg-[#020A2E] text-white px-6 py-4">
              <h2 className="text-lg font-extrabold">Manual vs. Automatic — Which Suits You Best?</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-[#F7F8FA] border-b border-slate-200 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-5 py-3.5 font-bold">Factor</th>
                    <th className="px-5 py-3.5 font-bold text-[#020A2E]">Manual (Renault Captur)</th>
                    <th className="px-5 py-3.5 font-bold text-[#020A2E]">Automatic (Vauxhall Corsa)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  <tr>
                    <td className="px-5 py-3.5 font-semibold text-[#020A2E]">UK Licence Scope</td>
                    <td className="px-5 py-3.5 text-slate-600">Drive both manual &amp; automatic cars</td>
                    <td className="px-5 py-3.5 text-slate-600">Automatic, hybrid &amp; electric (EV) vehicles</td>
                  </tr>
                  <tr className="bg-[#F7F8FA]/60">
                    <td className="px-5 py-3.5 font-semibold text-[#020A2E]">Early Confidence</td>
                    <td className="px-5 py-3.5 text-slate-600">Includes clutch bite-point &amp; gear changes</td>
                    <td className="px-5 py-3.5 text-slate-600">Zero stalling; full focus on road observation</td>
                  </tr>
                  <tr>
                    <td className="px-5 py-3.5 font-semibold text-[#020A2E]">Harrogate Hills</td>
                    <td className="px-5 py-3.5 text-slate-600">Full hill-start &amp; gear selection mastery</td>
                    <td className="px-5 py-3.5 text-slate-600">Effortless starts on steep town slopes</td>
                  </tr>
                  <tr className="bg-[#F7F8FA]/60">
                    <td className="px-5 py-3.5 font-semibold text-[#020A2E]">Ideal For</td>
                    <td className="px-5 py-3.5 text-slate-600">Maximum flexibility &amp; lower-cost starter cars</td>
                    <td className="px-5 py-3.5 text-slate-600">Anxious learners, busy town drivers &amp; future EVs</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div className="lg:col-span-4 rounded-2xl bg-[#F7F8FA] border border-slate-200 p-7 space-y-4">
            <div className="flex items-center gap-2 text-[#020A2E] font-extrabold text-lg">
              <Info className="w-5 h-5 text-[#BB0F0D]" /> Lesson Rates &amp; Availability
            </div>
            <p className="text-sm text-slate-600 leading-relaxed">{settings.pricing_note}</p>
            <div className="text-xs text-slate-600 space-y-1.5 pt-2 border-t border-slate-200">
              <div>• Flexible 1 hr, 1.5 hr &amp; 2 hr sessions</div>
              <div>• Operating Mon–Sat (Thu evenings to 7 PM)</div>
              <div>• Transparent confirmation directly with your instructor</div>
            </div>
            <Link
              to="/get-a-quote"
              className="w-full py-3 rounded-xl bg-[#BB0F0D] hover:bg-[#960B0A] text-white font-bold text-sm inline-flex items-center justify-center gap-2"
            >
              Get a Lesson Quote <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
