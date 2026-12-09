import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useSite } from '../context/SiteContext';

interface SEOHeadProps {
  title?: string;
  description?: string;
  canonicalPath?: string;
  ogImage?: string;
  noIndex?: boolean;
  breadcrumbs?: { name: string; path: string }[];
  faqs?: { question: string; answer: string }[];
  extraSchema?: Record<string, any> | null;
}

function setMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

export function SEOHead({
  title,
  description,
  canonicalPath,
  ogImage = '/images/hero-harrogate-driving.jpg',
  noIndex = false,
  breadcrumbs,
  faqs,
  extraSchema,
}: SEOHeadProps) {
  const { pathname } = useLocation();
  const { settings, seoMap } = useSite();

  const routeSeo = seoMap[pathname] || {};
  const finalTitle = title || routeSeo.seo_title || settings.default_seo_title;
  const finalDesc = description || routeSeo.meta_description || settings.default_meta_description;
  const siteUrl = (settings.site_url || 'https://novusdrivingschool.co.uk').replace(/\/+$/, '');
  const pathPart = canonicalPath ?? pathname;
  const canonicalUrl = `${siteUrl}${pathPart === '/' ? '/' : pathPart}`;
  const fullImage = ogImage.startsWith('http') ? ogImage : `${siteUrl}${ogImage}`;

  useEffect(() => {
    document.title = finalTitle;
    setMeta('name', 'description', finalDesc);
    setMeta('name', 'robots', noIndex ? 'noindex,nofollow' : routeSeo.robots || 'index,follow');
    setMeta('property', 'og:type', 'website');
    setMeta('property', 'og:site_name', settings.business_name || 'Novus Driving School');
    setMeta('property', 'og:title', finalTitle);
    setMeta('property', 'og:description', finalDesc);
    setMeta('property', 'og:url', canonicalUrl);
    setMeta('property', 'og:image', fullImage);
    setMeta('name', 'twitter:card', 'summary_large_image');
    setMeta('name', 'twitter:title', finalTitle);
    setMeta('name', 'twitter:description', finalDesc);
    setMeta('name', 'twitter:image', fullImage);

    let link = document.head.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    if (!link) {
      link = document.createElement('link');
      link.rel = 'canonical';
      document.head.appendChild(link);
    }
    link.href = canonicalUrl;

    // Build structured data graph (verified single business address — zero fake local offices)
    const graph: Record<string, any>[] = [
      {
        '@type': 'DrivingSchool',
        '@id': `${siteUrl}/#business`,
        name: settings.business_name || 'Novus Driving School',
        url: siteUrl,
        telephone: settings.phone_international || '+44 7706 900297',
        email: settings.email || undefined,
        image: fullImage,
        address: {
          '@type': 'PostalAddress',
          streetAddress: 'Leeds Rd',
          addressLocality: 'Harrogate',
          addressRegion: 'North Yorkshire',
          postalCode: 'HG2 8AY',
          addressCountry: 'GB',
        },
        geo: {
          '@type': 'GeoCoordinates',
          latitude: Number(settings.latitude || 53.9820173),
          longitude: Number(settings.longitude || -1.5358488),
        },
        areaServed: {
          '@type': 'GeoCircle',
          geoMidpoint: {
            '@type': 'GeoCoordinates',
            latitude: Number(settings.latitude || 53.9820173),
            longitude: Number(settings.longitude || -1.5358488),
          },
          geoRadius: 20000,
        },
        aggregateRating: {
          '@type': 'AggregateRating',
          ratingValue: Number(settings.google_rating || 5.0),
          reviewCount: Number(settings.google_review_count || 7),
          bestRating: 5,
          worstRating: 1,
        },
        sameAs: [settings.google_maps_url, settings.facebook_url].filter(Boolean),
      },
    ];

    if (breadcrumbs && breadcrumbs.length > 0) {
      graph.push({
        '@type': 'BreadcrumbList',
        itemListElement: breadcrumbs.map((b, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          name: b.name,
          item: `${siteUrl}${b.path}`,
        })),
      });
    }

    if (faqs && faqs.length > 0) {
      graph.push({
        '@type': 'FAQPage',
        mainEntity: faqs.map((f) => ({
          '@type': 'Question',
          name: f.question,
          acceptedAnswer: { '@type': 'Answer', text: f.answer },
        })),
      });
    }

    if (extraSchema) {
      graph.push(extraSchema);
    }

    const scriptId = 'novus-jsonld-schema';
    let script = document.getElementById(scriptId) as HTMLScriptElement | null;
    if (!script) {
      script = document.createElement('script');
      script.id = scriptId;
      script.type = 'application/ld+json';
      document.head.appendChild(script);
    }
    script.textContent = JSON.stringify({ '@context': 'https://schema.org', '@graph': graph });
  }, [finalTitle, finalDesc, canonicalUrl, fullImage, noIndex, settings, breadcrumbs, faqs, extraSchema, routeSeo.robots, siteUrl]);

  return null;
}
