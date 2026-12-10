import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown, MessageCircle, Phone, Search } from 'lucide-react';
import { apiRequest } from '../api/client';
import { useSite } from '../context/SiteContext';
import { SEOHead } from '../components/SEOHead';
import { Breadcrumbs } from '../components/Breadcrumbs';
import type { FaqItem } from '../types';

export function FaqsPage() {
  const { settings } = useSite();
  const [faqs, setFaqs] = useState<FaqItem[]>([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [openId, setOpenId] = useState<number | null>(null);

  useEffect(() => {
    apiRequest<FaqItem[]>('/api/faqs')
      .then((rows) => {
        setFaqs(rows);
        if (rows[0]) setOpenId(rows[0].id);
      })
      .catch(() => {});
  }, []);

  const categories = ['All', ...Array.from(new Set(faqs.map((f) => f.category)))];
  const filtered = faqs.filter((f) => {
    const matchCat = category === 'All' || f.category === category;
    const q = search.trim().toLowerCase();
    const matchQ = !q || f.question.toLowerCase().includes(q) || f.answer.toLowerCase().includes(q);
    return matchCat && matchQ;
  });

  const breadcrumbs = [
    { name: 'Home', path: '/' },
    { name: 'FAQs', path: '/faqs' },
  ];

  return (
    <>
      <SEOHead
        title="Driving Lesson FAQs Harrogate & Knaresborough | Novus Driving School"
        description="Answers to common questions about manual and automatic driving lessons, Knaresborough Driving Test Centre, areas covered, and booking with Novus Driving School."
        canonicalPath="/faqs"
        breadcrumbs={breadcrumbs}
        faqs={faqs.map((f) => ({ question: f.question, answer: f.answer }))}
      />
      <Breadcrumbs items={breadcrumbs} />

      {/* Warm Stone Editorial Help Header */}
      <section className="bg-[#F5F4F0] bg-stone-grid border-b border-[#E3E6EC] py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
          <div className="lg:col-span-7 space-y-4">
            <span className="eyebrow">Learner Help Centre</span>
            <h1 className="font-display text-4xl sm:text-5xl font-bold text-[#061133]">
              Frequently Asked Questions
            </h1>
            <p className="text-slate-600 text-base max-w-2xl">
              Clear, honest answers about manual vs. automatic tuition, provisional licences, Knaresborough Driving Test Centre, and local pickups.
            </p>
          </div>
          <div className="lg:col-span-5 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search questions (e.g. automatic, test centre, licence)..."
              className="w-full pl-11 pr-4 py-3.5 rounded-sm bg-white border border-slate-300 text-sm text-[#061133] focus:outline-none focus:border-[#061133]"
            />
          </div>
        </div>
      </section>

      {/* Split Category Sidebar + Numbered Accordion */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <aside className="lg:col-span-4 lg:sticky lg:top-24 space-y-6">
            <div className="bg-[#F5F4F0] border border-[#E3E6EC] p-5 rounded-sm space-y-2">
              <div className="text-[11px] font-bold uppercase tracking-widest text-slate-500 mb-3">Categories</div>
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`w-full text-left px-3.5 py-2.5 rounded-sm text-sm font-semibold transition-colors cursor-pointer ${
                    category === cat
                      ? 'bg-[#061133] text-[#FACC15]'
                      : 'text-slate-700 hover:bg-white hover:text-[#061133]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="bg-[#061133] text-white p-6 rounded-sm space-y-4">
              <h2 className="font-display text-lg font-bold">Still Need Advice?</h2>
              <p className="text-xs text-slate-300 leading-relaxed">
                Call or WhatsApp Novus Driving School directly during operating hours (Mon–Sat).
              </p>
              <div className="space-y-2">
                <a
                  href={`tel:${settings.phone_international.replace(/\s+/g, '')}`}
                  className="w-full py-2.5 px-4 rounded-sm bg-white/10 hover:bg-white/20 text-white text-xs font-bold inline-flex items-center justify-center gap-2 tabular-nums"
                >
                  <Phone className="w-3.5 h-3.5 text-[#FACC15]" /> {settings.phone_display}
                </a>
                <a
                  href={`https://wa.me/${settings.whatsapp_number.replace(/[^0-9]/g, '')}`}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full py-2.5 px-4 rounded-sm bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold inline-flex items-center justify-center gap-2"
                >
                  <MessageCircle className="w-3.5 h-3.5" /> WhatsApp Us
                </a>
                <Link
                  to="/contact"
                  className="w-full py-2.5 px-4 rounded-sm bg-[#C8102E] hover:bg-[#A00C24] text-white text-xs font-bold block text-center"
                >
                  Send Online Enquiry
                </Link>
              </div>
            </div>
          </aside>

          <div className="lg:col-span-8 divide-y divide-slate-200 border-y border-slate-200">
            {filtered.map((faq, idx) => {
              const isOpen = openId === faq.id;
              return (
                <div key={faq.id}>
                  <button
                    type="button"
                    onClick={() => setOpenId(isOpen ? null : faq.id)}
                    className="w-full py-5 text-left flex items-start justify-between gap-4 cursor-pointer group"
                  >
                    <div className="flex items-start gap-4">
                      <span className="font-display text-xs font-bold text-[#C8102E] tabular-nums mt-1">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400 block mb-0.5">
                          {faq.category}
                        </span>
                        <span className="font-display font-bold text-base sm:text-lg text-[#061133] group-hover:text-[#C8102E] transition-colors">
                          {faq.question}
                        </span>
                      </div>
                    </div>
                    <ChevronDown
                      className={`w-5 h-5 text-slate-400 shrink-0 mt-1 transition-transform ${
                        isOpen ? 'rotate-180 text-[#C8102E]' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="pl-9 pr-4 pb-6 text-sm sm:text-base text-slate-600 leading-relaxed">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
            {filtered.length === 0 && (
              <div className="py-12 text-center text-sm text-slate-500">
                No FAQs matched “{search}”. Try another term or send us a direct message.
              </div>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
