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

      <section className="bg-[#020A2E] text-white py-14">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-4">
          <span className="inline-block px-3 py-1 rounded-full bg-white/10 text-[#FCA5A5] text-xs font-extrabold uppercase tracking-wider">
            Learner Help Centre
          </span>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold">Frequently Asked Questions</h1>
          <p className="text-slate-300 text-base max-w-2xl mx-auto">
            Everything you need to know about starting manual or automatic lessons in Harrogate, Knaresborough, and surrounding Yorkshire areas.
          </p>
          <div className="max-w-xl mx-auto pt-2 relative">
            <Search className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 mt-1" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search questions (e.g. automatic, provisional licence, Knaresborough)..."
              className="w-full pl-12 pr-4 py-3.5 rounded-xl bg-white text-[#020A2E] text-sm focus:outline-none focus:ring-2 focus:ring-[#BB0F0D]"
            />
          </div>
        </div>
      </section>

      <section className="py-14 bg-[#F7F8FA]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="flex flex-wrap gap-2 justify-center">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                  category === cat
                    ? 'bg-[#020A2E] text-white'
                    : 'bg-white border border-slate-200 text-slate-700 hover:border-[#020A2E]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="space-y-3">
            {filtered.map((faq) => {
              const isOpen = openId === faq.id;
              return (
                <div key={faq.id} className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs">
                  <button
                    type="button"
                    onClick={() => setOpenId(isOpen ? null : faq.id)}
                    className="w-full px-6 py-5 text-left flex items-center justify-between gap-4 hover:bg-slate-50 cursor-pointer"
                  >
                    <div>
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#BB0F0D] block mb-0.5">
                        {faq.category}
                      </span>
                      <span className="font-extrabold text-sm sm:text-base text-[#020A2E]">{faq.question}</span>
                    </div>
                    <ChevronDown className={`w-5 h-5 text-slate-400 shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                  </button>
                  {isOpen && (
                    <div className="px-6 pb-6 pt-2 text-sm sm:text-base text-slate-600 leading-relaxed border-t border-slate-100">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
            {filtered.length === 0 && (
              <div className="rounded-2xl bg-white border border-slate-200 p-8 text-center text-sm text-slate-600">
                No FAQs matched “{search}”. Try another keyword or contact us directly below.
              </div>
            )}
          </div>

          <div className="rounded-2xl bg-[#020A2E] text-white p-8 flex flex-col sm:flex-row items-center justify-between gap-5">
            <div>
              <h2 className="text-xl font-extrabold">Still Have a Question?</h2>
              <p className="text-sm text-slate-300 mt-1">Speak directly with Novus Driving School or send us an enquiry.</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <a
                href={`tel:${settings.phone_international.replace(/\s+/g, '')}`}
                className="px-4 py-3 rounded-xl bg-white/10 hover:bg-white/15 text-white text-sm font-bold inline-flex items-center gap-2 tabular-nums"
              >
                <Phone className="w-4 h-4" /> {settings.phone_display}
              </a>
              <a
                href={`https://wa.me/${settings.whatsapp_number.replace(/[^0-9]/g, '')}`}
                target="_blank"
                rel="noreferrer"
                className="px-4 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold inline-flex items-center gap-2"
              >
                <MessageCircle className="w-4 h-4" /> WhatsApp
              </a>
              <Link to="/contact" className="px-5 py-3 rounded-xl bg-[#BB0F0D] hover:bg-[#960B0A] text-white text-sm font-bold">
                Contact Us
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
