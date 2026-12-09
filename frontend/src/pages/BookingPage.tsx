import { useSearchParams } from 'react-router-dom';
import { CalendarCheck, CheckCircle2, Clock, MessageCircle, Phone, ShieldCheck } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { SEOHead } from '../components/SEOHead';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { BookingForm } from '../components/BookingForm';

export function BookingPage({ mode = 'book' }: { mode?: 'book' | 'quote' }) {
  const { settings } = useSite();
  const [params] = useSearchParams();
  const defaultType = params.get('type') || '';
  const defaultPickup = params.get('area') || '';

  const isQuote = mode === 'quote';
  const path = isQuote ? '/get-a-quote' : '/book-lessons';
  const heading = isQuote ? 'Get a Driving Lesson Quote' : 'Book Driving Lessons Online';

  const breadcrumbs = [
    { name: 'Home', path: '/' },
    { name: heading, path },
  ];

  return (
    <>
      <SEOHead
        title={`${heading} | Novus Driving School Harrogate & Knaresborough`}
        description="Submit a driving lesson booking request or quote enquiry with Novus Driving School in Harrogate and Knaresborough. Manual & automatic tuition Mon–Sat."
        canonicalPath={path}
        breadcrumbs={breadcrumbs}
      />
      <Breadcrumbs items={breadcrumbs} />

      <section className="bg-gradient-to-r from-[#020A2E] to-[#11205C] text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3">
          <span className="inline-block px-3 py-1 rounded-full bg-white/10 text-[#FCA5A5] text-xs font-extrabold uppercase tracking-wider">
            Fast Instructor Confirmation
          </span>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold">{heading}</h1>
          <p className="text-slate-300 text-base max-w-2xl">
            Tell us your preferred transmission (manual or automatic), pickup postcode, and ideal times. Your instructor will review the diary and confirm directly.
          </p>
        </div>
      </section>

      <section className="py-14 bg-[#F7F8FA]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 rounded-2xl bg-white border border-slate-200 p-7 sm:p-8 shadow-xs">
            <BookingForm defaultLessonType={defaultType} defaultPickup={defaultPickup} sourcePage={path} />
          </div>

          <div className="lg:col-span-5 space-y-6">
            <div className="rounded-2xl bg-white border border-slate-200 p-7 space-y-5">
              <h2 className="text-lg font-extrabold text-[#020A2E] flex items-center gap-2">
                <CalendarCheck className="w-5 h-5 text-[#BB0F0D]" /> What Happens Next?
              </h2>
              <ol className="space-y-4 text-sm">
                <li className="flex gap-3">
                  <span className="w-7 h-7 rounded-full bg-[#020A2E] text-white text-xs font-extrabold flex items-center justify-center shrink-0">1</span>
                  <div>
                    <div className="font-bold text-[#020A2E]">Request Recorded Instantly</div>
                    <p className="text-xs text-slate-600 mt-0.5">You receive a unique Novus booking reference number immediately.</p>
                  </div>
                </li>
                <li className="flex gap-3">
                  <span className="w-7 h-7 rounded-full bg-[#020A2E] text-white text-xs font-extrabold flex items-center justify-center shrink-0">2</span>
                  <div>
                    <div className="font-bold text-[#020A2E]">Instructor Checks Diary &amp; Route</div>
                    <p className="text-xs text-slate-600 mt-0.5">{settings.instructor_name || 'Johnny'} checks manual or automatic slot availability around your postcode.</p>
                  </div>
                </li>
                <li className="flex gap-3">
                  <span className="w-7 h-7 rounded-full bg-[#BB0F0D] text-white text-xs font-extrabold flex items-center justify-center shrink-0">3</span>
                  <div>
                    <div className="font-bold text-[#020A2E]">Direct Confirmation &amp; Rates</div>
                    <p className="text-xs text-slate-600 mt-0.5">We reply via phone, WhatsApp, or email with exact lesson times and current pricing.</p>
                  </div>
                </li>
              </ol>
            </div>

            <div className="rounded-2xl bg-[#020A2E] text-white p-7 space-y-4">
              <h3 className="font-extrabold text-base">Need a Faster Answer?</h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                Call or send a WhatsApp message during operating hours (Mon–Sat). If we are currently in a lesson with a student, we will reply as soon as it is safe to do so.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <a
                  href={`tel:${settings.phone_international.replace(/\s+/g, '')}`}
                  className="py-3 px-4 rounded-xl bg-white/10 hover:bg-white/15 text-center text-xs font-bold inline-flex items-center justify-center gap-1.5 tabular-nums"
                >
                  <Phone className="w-4 h-4 text-[#F87171]" /> {settings.phone_display}
                </a>
                <a
                  href={`https://wa.me/${settings.whatsapp_number.replace(/[^0-9]/g, '')}`}
                  target="_blank"
                  rel="noreferrer"
                  className="py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-center text-xs font-bold inline-flex items-center justify-center gap-1.5"
                >
                  <MessageCircle className="w-4 h-4" /> WhatsApp Us
                </a>
              </div>
              <div className="pt-3 border-t border-white/10 flex flex-wrap gap-3 text-[11px] text-slate-300">
                <span className="inline-flex items-center gap-1"><ShieldCheck className="w-3.5 h-3.5 text-emerald-400" /> No Upfront Card Required</span>
                <span className="inline-flex items-center gap-1"><Clock className="w-3.5 h-3.5 text-amber-300" /> Mon–Sat Hours</span>
                <span className="inline-flex items-center gap-1"><CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> 5.0★ Google Rated</span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
