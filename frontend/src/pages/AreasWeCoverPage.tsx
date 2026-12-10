import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, MapPin, Navigation, Search, SlidersHorizontal, Star } from 'lucide-react';
import { apiRequest } from '../api/client';
import { useSite } from '../context/SiteContext';
import { SEOHead } from '../components/SEOHead';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { RadiusMapSvg } from '../components/RadiusMapSvg';
import { PRIMARY_LOCATIONS, loadFallbackLocations } from '../data/verifiedLocations';
import type { LocationItem } from '../types';

type RingFilter = 'all' | '5' | '10' | '15' | '20';

function getThumbForLocation(loc: LocationItem): string {
  return loc.image_url || `/images/locations/${loc.slug}.jpg`;
}

export function AreasWeCoverPage() {
  const { settings } = useSite();
  const [searchParams, setSearchParams] = useSearchParams();
  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [ring, setRing] = useState<RingFilter>('all');
  const [sortBy, setSortBy] = useState<'distance' | 'name'>('distance');
  const [hoveredSlug, setHoveredSlug] = useState<string | null>(null);
  const [allLocations, setAllLocations] = useState<LocationItem[]>(PRIMARY_LOCATIONS);

  useEffect(() => {
    apiRequest<{ locations: LocationItem[] }>('/api/locations')
      .then((res) => {
        if (res.locations && res.locations.length > 0) {
          setAllLocations(res.locations);
        } else {
          loadFallbackLocations().then((fb) => fb.length && setAllLocations(fb));
        }
      })
      .catch(() => {
        loadFallbackLocations().then((fb) => fb.length && setAllLocations(fb));
      });
  }, []);

  const counts = useMemo(
    () => ({
      all: allLocations.length,
      r5: allLocations.filter((l) => l.distance_km <= 5).length,
      r10: allLocations.filter((l) => l.distance_km <= 10).length,
      r15: allLocations.filter((l) => l.distance_km <= 15).length,
      r20: allLocations.filter((l) => l.distance_km <= 20).length,
    }),
    [allLocations]
  );

  const maxRadius = ring === 'all' ? 20 : Number(ring);

  const locations = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = allLocations.filter((l) => {
      const inRadius = ring === 'all' ? l.distance_km <= 20 : l.distance_km <= Number(ring);
      if (!inRadius) return false;
      if (!q) return true;
      return (
        l.name.toLowerCase().includes(q) ||
        l.postcode.toLowerCase().includes(q) ||
        l.county.toLowerCase().includes(q) ||
        l.location_type.toLowerCase().includes(q)
      );
    });
    return sortBy === 'name'
      ? [...list].sort((a, b) => a.name.localeCompare(b.name))
      : [...list].sort((a, b) => a.distance_km - b.distance_km);
  }, [query, ring, sortBy, allLocations]);

  const breadcrumbs = [
    { name: 'Home', path: '/' },
    { name: 'Areas We Cover', path: '/areas-we-cover' },
  ];

  const filterButtons: { val: RingFilter; label: string; count: number }[] = [
    { val: 'all', label: 'All Areas', count: counts.all },
    { val: '5', label: 'Within 5 km', count: counts.r5 },
    { val: '10', label: 'Within 10 km', count: counts.r10 },
    { val: '15', label: 'Within 15 km', count: counts.r15 },
    { val: '20', label: 'Within 20 km', count: counts.r20 },
  ];

  return (
    <>
      <SEOHead
        title="Areas We Cover (20 km of Harrogate HG2 8AY) | Novus Driving School"
        description="Verified 20 km driving lesson coverage from Leeds Rd, Harrogate HG2 8AY — all 76 Harrogate, Knaresborough, Starbeck, Bilton, Wetherby, Ripon, Otley & North Yorkshire communities."
        canonicalPath="/areas-we-cover"
        breadcrumbs={breadcrumbs}
      />
      <Breadcrumbs items={breadcrumbs} />

      {/* Scenic Cartographic Masthead — Full-Clarity Image (Zero Overlay) */}
      <section className="relative bg-[#03091F] text-white overflow-hidden">
        <img
          src="/images/location-knaresborough-viaduct.jpg"
          alt="North Yorkshire landscape surrounding Harrogate and Knaresborough"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
          <div className="lg:col-span-7 space-y-4 [text-shadow:0_2px_12px_rgba(3,9,31,0.9)]">
            <span className="eyebrow eyebrow-gold">Verified 20 km Local SEO Catchment</span>
            <h1 className="font-display text-4xl sm:text-5xl font-bold leading-[1.08]">
              Areas We Cover Around Harrogate &amp; Knaresborough
            </h1>
            <p className="text-white text-base max-w-2xl leading-relaxed font-medium">
              Every town, suburb, and village below is verified within 20.0 km straight-line distance of our base ({settings.address_line}). Filter by distance ring or select any community for its dedicated local driving guide.
            </p>
          </div>

          <div className="lg:col-span-5 space-y-3">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setSearchParams(e.target.value ? { q: e.target.value } : {});
                }}
                placeholder="Search town, village, or postcode (HG1, HG5, LS22)..."
                className="w-full pl-11 pr-4 py-4 rounded-sm bg-white text-[#061133] text-sm font-medium shadow-xl focus:outline-none focus:ring-2 focus:ring-[#FACC15]"
              />
            </div>
            <div className="flex flex-wrap items-center gap-4 text-xs text-white font-semibold [text-shadow:0_2px_8px_rgba(3,9,31,0.95)]">
              <span><strong className="text-[#FACC15] tabular-nums">{counts.all}</strong> Verified Communities</span>
              <span>·</span>
              <span>Centre: <strong className="text-white">Harrogate HG2 8AY</strong></span>
              <span>·</span>
              <span>Max Radius: <strong className="text-white">20.0 km</strong></span>
            </div>
          </div>
        </div>
      </section>

      {/* Main Interactive Radar + Premium Area Cards Section */}
      <section className="py-14 lg:py-18 bg-[#F5F4F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-9 items-start">
          {/* Left Sticky Dark-Navy Interactive Radar Column */}
          <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-5">
            <RadiusMapSvg
              locations={allLocations}
              activeRadius={maxRadius}
              highlightedSlug={hoveredSlug}
              onHoverSlug={setHoveredSlug}
            />

            {/* Quick Stats + Coverage Transparency Card */}
            <div className="bg-white border border-[#E3E6EC] rounded-sm overflow-hidden shadow-xs">
              <div className="grid grid-cols-4 divide-x divide-white/10 bg-[#061133] text-white text-center">
                {([
                  { val: '5' as RingFilter, count: counts.r5, label: '≤ 5 km' },
                  { val: '10' as RingFilter, count: counts.r10, label: '≤ 10 km' },
                  { val: '15' as RingFilter, count: counts.r15, label: '≤ 15 km' },
                  { val: '20' as RingFilter, count: counts.r20, label: '≤ 20 km' },
                ]).map((item) => (
                  <button
                    key={item.val}
                    type="button"
                    onClick={() => setRing(item.val)}
                    className={`py-3 transition-colors cursor-pointer ${
                      ring === item.val ? 'bg-[#C8102E]' : 'hover:bg-white/5'
                    }`}
                  >
                    <div className="font-display font-bold text-sm text-[#FACC15] tabular-nums">{item.count}</div>
                    <div className="text-[10px] text-slate-200 font-medium">{item.label}</div>
                  </button>
                ))}
              </div>
              <div className="p-5 text-xs text-slate-600 space-y-2">
                <div className="font-display font-bold text-[#061133] flex items-center gap-2 text-sm">
                  <Navigation className="w-4 h-4 text-[#C8102E]" /> Genuine Local Coverage Policy
                </div>
                <p className="leading-relaxed">
                  Operated transparently from <strong>{settings.address_line}</strong> (53.9820° N, 1.5358° W) with zero fake local offices. Hover any area card to spotlight its location live on the radar.
                </p>
              </div>
            </div>
          </div>

          {/* Right Enhanced Filter Bar & Destination Cards */}
          <div className="lg:col-span-7 space-y-6">
            {/* Sleek Filter & Sort Control Bar */}
            <div className="bg-white border border-[#E3E6EC] border-t-3 border-t-[#061133] rounded-sm p-4 sm:p-5 shadow-xs space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-5 gap-2">
                {filterButtons.map((btn) => {
                  const active = ring === btn.val;
                  return (
                    <button
                      key={btn.val}
                      type="button"
                      onClick={() => setRing(btn.val)}
                      className={`px-2.5 py-2.5 rounded-sm text-[11px] font-bold transition-all cursor-pointer tabular-nums inline-flex items-center justify-center gap-1.5 whitespace-nowrap ${
                        active
                          ? 'bg-[#061133] text-white shadow-sm ring-1 ring-[#061133]'
                          : 'bg-[#F5F4F0] text-slate-700 hover:bg-[#061133]/10 hover:text-[#061133]'
                      }`}
                    >
                      <span>{btn.label}</span>
                      <span
                        className={`px-1.5 py-0.5 rounded-xs text-[10px] font-extrabold ${
                          active ? 'bg-[#C8102E] text-white' : 'bg-white text-[#061133]'
                        }`}
                      >
                        {btn.count}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100 text-xs">
                <div className="text-slate-600">
                  Showing <strong className="text-[#061133] tabular-nums">{locations.length}</strong> verified{' '}
                  {locations.length === 1 ? 'community' : 'communities'}
                  {ring !== 'all' ? ` within ${ring} km of Harrogate HQ` : ' within 20 km'}
                </div>
                <div className="inline-flex items-center gap-2">
                  <SlidersHorizontal className="w-3.5 h-3.5 text-slate-400" />
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as 'distance' | 'name')}
                    aria-label="Sort locations"
                    className="bg-[#F5F4F0] border border-slate-200 rounded-sm px-2.5 py-1 text-xs font-semibold text-[#061133] focus:outline-none"
                  >
                    <option value="distance">Sort: Nearest First</option>
                    <option value="name">Sort: A – Z</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Upgraded Rich Location Cards */}
            {locations.length === 0 ? (
              <div className="bg-white border border-[#E3E6EC] p-10 rounded-sm text-center space-y-3">
                <p className="font-display font-bold text-lg text-[#061133]">No locations matched “{query}”.</p>
                <p className="text-sm text-slate-600">
                  Clear your search to browse all {counts.all} verified communities within 20 km, or contact us directly.
                </p>
                <div className="flex justify-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setQuery('');
                      setRing('all');
                      setSearchParams({});
                    }}
                    className="px-5 py-2.5 rounded-sm bg-[#061133] text-white text-xs font-bold cursor-pointer"
                  >
                    Show All {counts.all} Areas
                  </button>
                  <Link to="/contact" className="px-5 py-2.5 rounded-sm bg-[#C8102E] text-white text-xs font-bold">
                    Ask About Your Area
                  </Link>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {locations.map((loc) => {
                  const isPrimary = loc.tier === 'primary';
                  const isSpotlit = hoveredSlug === loc.slug;
                  return (
                    <Link
                      key={loc.slug}
                      to={`/areas-we-cover/${loc.slug}`}
                      onMouseEnter={() => setHoveredSlug(loc.slug)}
                      onMouseLeave={() => setHoveredSlug(null)}
                      className={`group bg-white rounded-sm border overflow-hidden transition-all duration-200 flex items-stretch ${
                        isSpotlit
                          ? 'border-[#C8102E] shadow-[0_14px_32px_-12px_rgba(6,17,51,0.18)] -translate-y-0.5'
                          : 'border-[#E3E6EC] shadow-2xs hover:border-[#061133]/40'
                      }`}
                    >
                      {/* Local HD Micro-Thumbnail */}
                      <div className="relative w-22 shrink-0 bg-slate-100 overflow-hidden">
                        <img
                          src={getThumbForLocation(loc)}
                          alt={`Driving lessons in ${loc.name}`}
                          loading="lazy"
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                        />
                        <div className="absolute inset-x-0 bottom-0 bg-[#03091F]/85 text-[#FACC15] text-[10px] font-extrabold text-center py-0.5 tabular-nums">
                          {loc.distance_km.toFixed(1)} km
                        </div>
                      </div>

                      {/* Rich Structured Metadata Body */}
                      <div className="flex-1 p-3.5 min-w-0 flex flex-col justify-between gap-2">
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <h2 className="font-display font-bold text-[15px] text-[#061133] group-hover:text-[#C8102E] transition-colors truncate">
                              {loc.name}
                            </h2>
                            {isPrimary && (
                              <span
                                title="Primary Service Hub"
                                className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-xs bg-[#FEF7E0] border border-[#FDE68A] text-amber-800 text-[9px] font-extrabold uppercase shrink-0"
                              >
                                <Star className="w-2.5 h-2.5 fill-amber-500 text-amber-500" /> Core
                              </span>
                            )}
                          </div>
                          <div className="flex flex-wrap items-center gap-1.5 mt-1 text-[11px] text-slate-500">
                            <span className="px-1.5 py-0.5 bg-[#061133] text-white font-bold rounded-xs text-[10px]">
                              {loc.postcode}
                            </span>
                            <span>{loc.location_type}</span>
                            <span>·</span>
                            <span className="truncate">{loc.county}</span>
                          </div>
                        </div>

                        <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] font-bold">
                          <span className="text-slate-500 inline-flex items-center gap-1 tabular-nums">
                            <MapPin className="w-3 h-3 text-[#C8102E]" /> {loc.distance_km.toFixed(2)} km {loc.direction}
                          </span>
                          <span className="text-[#061133] group-hover:text-[#C8102E] inline-flex items-center gap-1 transition-colors">
                            Guide <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                          </span>
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
