import { useEffect, useState } from 'react';
import { apiRequest } from '../api/client';
import { SEOHead } from '../components/SEOHead';
import { Breadcrumbs } from '../components/Breadcrumbs';
import type { PageRecord } from '../types';

export function LegalPage({ slug }: { slug: 'privacy-policy' | 'terms-and-conditions' | 'cookie-policy' }) {
  const [page, setPage] = useState<PageRecord | null>(null);

  useEffect(() => {
    apiRequest<PageRecord>(`/api/pages/${slug}`).then(setPage).catch(() => {});
  }, [slug]);

  const title =
    page?.title ||
    (slug === 'privacy-policy'
      ? 'Privacy Policy'
      : slug === 'terms-and-conditions'
      ? 'Terms and Conditions'
      : 'Cookie Policy');

  const breadcrumbs = [
    { name: 'Home', path: '/' },
    { name: title, path: `/${slug}` },
  ];

  return (
    <>
      <SEOHead
        title={page?.seo_title || `${title} | Novus Driving School`}
        description={page?.meta_description || `${title} for Novus Driving School, Harrogate HG2 8AY.`}
        canonicalPath={`/${slug}`}
        breadcrumbs={breadcrumbs}
      />
      <Breadcrumbs items={breadcrumbs} />

      <section className="bg-[#020A2E] text-white py-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-2">
          <span className="text-xs font-extrabold uppercase tracking-widest text-[#FCA5A5]">
            {page?.hero_badge || 'Legal Information'}
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold">{title}</h1>
          {page?.subtitle && <p className="text-slate-300 text-sm sm:text-base">{page.subtitle}</p>}
        </div>
      </section>

      <section className="py-14 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div
            className="legal-prose"
            dangerouslySetInnerHTML={{ __html: page?.body_html || '<p>Loading policy document...</p>' }}
          />
        </div>
      </section>
    </>
  );
}
