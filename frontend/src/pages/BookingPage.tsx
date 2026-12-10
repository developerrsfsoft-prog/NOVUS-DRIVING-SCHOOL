import { useSearchParams } from 'react-router-dom';
import { CalendarCheck, CheckCircle2, Clock, MessageCircle, Phone, ShieldCheck, Star } from 'lucide-react';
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
  const heading = isQuote ? 'Request a Driving Lesson Quote' : 'Book Driving Lessons Online';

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

      <section className="bg-[#061133] bg-navy-grid text-white py-14 lg:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3">
          <span className="eyebrow eyebrow-gold">Fast Instructor Confirmation</span>
          <h1 className="font-display text-4xl sm:text-5xl font-bold">{heading}</h1>
          <p className="text-slate-300 text-base max-w-2xl">
            Tell us whether you prefer manual or automatic tuition, your pickup postcode, and ideal times. Johnny reviews every request personally and confirms availability directly.
          </p>
        </div>
      </section>

      <section className="py-14 lg:py-18 bg-[#F5F4F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-7 bg-white border border-[#E3E6EC] border-t-4 border-t-[#C8102E] rounded-sm p-7 sm:p-10 shadow-sm">
            <BookingForm defaultLessonType={defaultType} defaultPickup={defaultPickup} sourcePage={path} />
          </div>

          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white border border-[#E3E6EC] rounded-sm p-7 space-y-5">
              <h2 className="font-display text-lg font-bold text-[#061133] flex items-center gap-2">
                <CalendarCheck className="w-5 h-5 text-[#C8102E]" /> How Your Request Works
              </h2>
              <ol className="space-y-4 text-sm border-l-2 border-slate-200 pl-5">
                <li>
                  <div className="text-[11px] font-bold uppercase tracking-wider text-[#C8102E]">Step 01</div>
                  <div className="font-bold text-[#061133]">Instant Reference Number</div>
                  <p className="text-xs text-slate-600 mt-0.5">Your booking request is logged in our system immediately.</p>
                </li>
                <li>
                  <div className="text-[11px] font-bold uppercase tracking-wider text-[#C8102E]">Step 02</div>
                  <div className="font-bold text-[#061133]">Diary &amp; Route Check</div>
                  <p className="text-xs text-slate-600 mt-0.5">{settings.instructor_name || 'Johnny'} checks manual or automatic slots around your postcode.</p>
                </li>
                <li>
                  <div className="text-[11px] font-bold uppercase tracking-wider text-[#C8102E]">Step 03</div>
                  <div className="font-bold text-[#061133]">Direct Confirmation &amp; Rates</div>
                  <p className="text-xs text-slate-600 mt-0.5">We reply via phone, WhatsApp, or email with confirmed times and pricing.</p>
                </li>
              </ol>
            </div>

            <div className="bg-[#061133] text-white rounded-sm p-7 space-y-4">
              <div className="flex items-center gap-1.5 text-[#FACC15]">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-[#FACC15]" />
                ))}
                <span className="text-xs font-bold text-white ml-1">{settings.google_rating} Google Rated</span>
              </div>
              <p className="text-xs italic text-slate-300 leading-relaxed">
                “Really patient and a great teacher. Johnny gave me clear feedback after each lesson and helped me feel more confident driving.” — Harry Young
              </p>
              <div className="grid grid-cols-2 gap-3 pt-2">
                <a
                  href={`tel:${settings.phone_international.replace(/\s+/g, '')}`}
                  className="py-3 px-3 rounded-sm bg-white/10 hover:bg-white/20 text-center text-xs font-bold inline-flex items-center justify-center gap-1.5 tabular-nums"
                >
                  <Phone className="w-3.5 h-3.5 text-[#FACC15]" /> {settings.phone_display}
                </a>
                <a
                  href={`https://wa.me/${settings.whatsapp_number.replace(/[^0-9]/g, '')}`}
                  target="_blank"
                  rel="noreferrer"
                  className="py-3 px-3 rounded-sm bg-emerald-700 hover:bg-emerald-800 text-center text-xs font-bold inline-flex items-center justify-center gap-1.5"
                >
                  <MessageCircle className="w-3.5 h-3.5" /> WhatsApp
                </a>
              </div>
              <div className="pt-3 border-t border-white/10 flex flex-wrap gap-3 text-[11px] text-slate-400">
                <span className="inline-flex items-center gap-1"><ShieldCheck className="w-3.5 h-3.5 text-[#FACC15]" /> No Card Required</span>
                <span className="inline-flex items-center gap-1"><Clock className="w-3.5 h-3.5 text-[#FACC15]" /> Mon–Sat</span>
                <span className="inline-flex items-center gap-1"><CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> Verified Local School</span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
