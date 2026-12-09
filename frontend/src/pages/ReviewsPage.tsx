import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink, MessageSquareQuote, ShieldCheck, Star } from 'lucide-react';
import { apiRequest } from '../api/client';
import { useSite } from '../context/SiteContext';
import { SEOHead } from '../components/SEOHead';
import { Breadcrumbs } from '../components/Breadcrumbs';
import type { ReviewItem } from '../types';

export function ReviewsPage() {
  const { settings } = useSite();
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [filter, setFilter] = useState<'all' | 'Google Maps' | 'Facebook'>('all');

  useEffect(() => {
    apiRequest<{ reviews: ReviewItem[] }>('/api/reviews')
      .then((d) => setReviews(d.reviews))
      .catch(() => {});
  }, []);

  const filtered = filter === 'all' ? reviews : reviews.filter((r) => r.source === filter);
  const breadcrumbs = [
    { name: 'Home', path: '/' },
    { name: 'Reviews', path: '/reviews' },
  ];

  return (
    <>
      <SEOHead
        title="Verified 5.0★ Student Reviews | Novus Driving School Harrogate"
        description="Read genuine 5-star Google Maps and Facebook reviews from Novus Driving School students across Harrogate and Knaresborough."
        canonicalPath="/reviews"
        breadcrumbs={breadcrumbs}
      />
      <Breadcrumbs items={breadcrumbs} />

      <section className="bg-[#020A2E] text-white py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <span className="inline-block px-3 py-1 rounded-full bg-white/10 text-amber-300 text-xs font-extrabold uppercase tracking-wider">
              100% Genuine Student Feedback
            </span>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold">
              Rated {settings.google_rating} Stars by Harrogate &amp; Knaresborough Learners
            </h1>
            <p className="text-slate-300 text-base leading-relaxed max-w-2xl">
              Every testimonial below comes directly from verified Google Maps and Facebook student reviews — never fabricated, never edited to exaggerate.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <a
                href={settings.google_maps_url}
                target="_blank"
                rel="noreferrer"
                className="px-5 py-3 rounded-xl bg-[#BB0F0D] hover:bg-[#960B0A] text-white text-sm font-bold inline-flex items-center gap-2"
              >
                View &amp; Leave a Google Review <ExternalLink className="w-4 h-4" />
              </a>
              <Link to="/book-lessons" className="px-5 py-3 rounded-xl bg-white/10 hover:bg-white/15 text-white text-sm font-bold">
                Book Your First Lesson
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-2xl bg-white text-[#020A2E] p-7 shadow-xl space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-4xl font-extrabold leading-none">{settings.google_rating}</div>
                  <div className="flex gap-0.5 text-amber-500 mt-1.5">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className="w-5 h-5 fill-amber-500" />
                    ))}
                  </div>
                  <div className="text-xs text-slate-500 mt-1">
                    {settings.google_review_count} Google Maps Reviews · {settings.facebook_followers} FB Followers
                  </div>
                </div>
                <span className="px-3 py-1.5 rounded-full bg-emerald-50 text-emerald-700 text-xs font-extrabold">
                  100% 5-Star
                </span>
              </div>
              <div className="space-y-1.5 text-xs">
                {[5, 4, 3, 2, 1].map((stars) => (
                  <div key={stars} className="flex items-center gap-2.5">
                    <span className="w-10 font-bold text-slate-600">{stars} star</span>
                    <div className="flex-1 h-2 rounded-full bg-slate-100 overflow-hidden">
                      <div className={`h-full rounded-full ${stars === 5 ? 'bg-amber-500 w-full' : 'w-0'}`} />
                    </div>
                    <span className="w-8 text-right font-semibold text-slate-500 tabular-nums">
                      {stars === 5 ? '100%' : '0%'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-14 bg-[#F7F8FA]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex gap-2 flex-wrap">
              {(['all', 'Google Maps', 'Facebook'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setFilter(tab)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                    filter === tab ? 'bg-[#020A2E] text-white' : 'bg-white border border-slate-200 text-slate-700 hover:border-[#020A2E]'
                  }`}
                >
                  {tab === 'all' ? `All Verified (${reviews.length})` : tab}
                </button>
              ))}
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
              <ShieldCheck className="w-4 h-4" /> Published &amp; moderated via Novus Admin CMS
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filtered.map((r) => (
              <article key={r.id} className="bg-white rounded-2xl border border-slate-200 p-7 shadow-xs flex flex-col justify-between space-y-5">
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="w-11 h-11 rounded-full bg-[#020A2E] text-white font-extrabold flex items-center justify-center">
                        {r.author_name.charAt(0)}
                      </div>
                      <div>
                        <h2 className="font-extrabold text-[#020A2E] text-base">{r.author_name}</h2>
                        <div className="text-xs text-slate-500">
                          {r.source} · {r.location_tag || 'Harrogate'}
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-0.5 text-amber-500">
                      {Array.from({ length: r.rating }).map((_, i) => (
                        <Star key={i} className="w-4 h-4 fill-amber-500" />
                      ))}
                    </div>
                  </div>

                  <p className="text-slate-700 text-sm sm:text-base leading-relaxed">“{r.review_text}”</p>

                  {r.owner_reply && (
                    <div className="rounded-xl bg-[#F7F8FA] border-l-4 border-[#020A2E] p-4 text-xs text-slate-600 space-y-1">
                      <div className="font-bold text-[#020A2E] flex items-center gap-1.5">
                        <MessageSquareQuote className="w-3.5 h-3.5 text-[#BB0F0D]" /> Response from Novus Driving School
                      </div>
                      <p className="leading-relaxed">“{r.owner_reply}”</p>
                    </div>
                  )}
                </div>

                {r.service_tag && (
                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                    <span className="px-2.5 py-1 rounded-full bg-[#EEF1F6] text-[#020A2E] font-bold">{r.service_tag}</span>
                    <span className="text-slate-400">{r.review_date_label}</span>
                  </div>
                )}
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
