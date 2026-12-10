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

      {/* Editorial Dark Navy 5.0★ Masthead */}
      <section className="bg-[#061133] bg-navy-grid text-white py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-5">
            <span className="eyebrow eyebrow-gold">100% Genuine Student Feedback</span>
            <h1 className="font-display text-4xl sm:text-5xl font-bold leading-[1.08]">
              Rated {settings.google_rating} Stars Across Harrogate &amp; Knaresborough.
            </h1>
            <p className="text-slate-300 text-base leading-relaxed max-w-xl">
              Every review below comes directly from verified Google Maps and Facebook student feedback — zero fabricated testimonials.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <a
                href={settings.google_maps_url}
                target="_blank"
                rel="noreferrer"
                className="px-6 py-3.5 rounded-sm bg-[#C8102E] hover:bg-[#A00C24] text-white text-sm font-bold inline-flex items-center gap-2 transition-colors"
              >
                Leave a Google Review <ExternalLink className="w-4 h-4" />
              </a>
              <Link
                to="/book-lessons"
                className="px-6 py-3.5 rounded-sm bg-white/10 hover:bg-white/20 text-white text-sm font-semibold transition-colors"
              >
                Book Your First Lesson
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="bg-white text-[#061133] p-7 rounded-sm border-t-4 border-[#FACC15] shadow-2xl space-y-5">
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-display text-5xl font-bold leading-none">{settings.google_rating}</div>
                  <div className="flex gap-0.5 text-[#D4A017] mt-2">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-[#D4A017]" />
                    ))}
                  </div>
                  <div className="text-xs text-slate-500 mt-1">
                    {settings.google_review_count} Google Reviews · {settings.facebook_followers} FB Followers
                  </div>
                </div>
                <span className="px-3 py-1 bg-[#FEF7E0] text-amber-800 border border-[#FDE68A] text-xs font-bold rounded-sm">
                  100% 5-Star
                </span>
              </div>
              <div className="space-y-2 text-xs">
                {[5, 4, 3, 2, 1].map((stars) => (
                  <div key={stars} className="flex items-center gap-3">
                    <span className="w-11 font-bold text-slate-600">{stars} star</span>
                    <div className="flex-1 h-2 bg-slate-100 rounded-xs overflow-hidden">
                      <div className={`h-full ${stars === 5 ? 'bg-[#D4A017] w-full' : 'w-0'}`} />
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

      {/* Reviews Grid */}
      <section className="py-16 lg:py-20 bg-[#F5F4F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-5">
            <div className="flex gap-2 flex-wrap">
              {(['all', 'Google Maps', 'Facebook'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setFilter(tab)}
                  className={`px-4 py-2 rounded-sm text-xs font-bold transition-colors cursor-pointer ${
                    filter === tab
                      ? 'bg-[#061133] text-[#FACC15]'
                      : 'bg-white border border-slate-200 text-slate-700 hover:border-[#061133]'
                  }`}
                >
                  {tab === 'all' ? `All Verified (${reviews.length})` : tab}
                </button>
              ))}
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#061133]">
              <ShieldCheck className="w-4 h-4 text-[#C8102E]" /> Verified &amp; Moderated in Novus CMS
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-7">
            {filtered.map((r) => (
              <article key={r.id} className="novus-card rounded-sm p-7 flex flex-col justify-between space-y-5">
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="w-11 h-11 rounded-sm bg-[#061133] text-[#FACC15] font-display font-bold text-lg flex items-center justify-center">
                        {r.author_name.charAt(0)}
                      </div>
                      <div>
                        <h2 className="font-display font-bold text-[#061133] text-base">{r.author_name}</h2>
                        <div className="text-xs text-slate-500">
                          {r.source} · {r.location_tag || 'Harrogate'}
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-0.5 text-[#D4A017]">
                      {Array.from({ length: r.rating }).map((_, i) => (
                        <Star key={i} className="w-4 h-4 fill-[#D4A017]" />
                      ))}
                    </div>
                  </div>

                  <p className="text-slate-700 text-sm sm:text-base leading-relaxed">“{r.review_text}”</p>

                  {r.owner_reply && (
                    <div className="bg-[#F5F4F0] border-l-3 border-[#061133] p-4 text-xs text-slate-600 space-y-1">
                      <div className="font-bold text-[#061133] flex items-center gap-1.5">
                        <MessageSquareQuote className="w-3.5 h-3.5 text-[#C8102E]" /> Reply from Novus Driving School
                      </div>
                      <p className="leading-relaxed">“{r.owner_reply}”</p>
                    </div>
                  )}
                </div>

                {r.service_tag && (
                  <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs">
                    <span className="px-2.5 py-1 bg-[#F5F4F0] text-[#061133] font-bold rounded-xs">{r.service_tag}</span>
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
