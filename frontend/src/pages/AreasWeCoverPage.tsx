import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, MapPin, Navigation, Search } from 'lucide-react';
import { apiRequest } from '../api/client';
import { useSite } from '../context/SiteContext';
import { SEOHead } from '../components/SEOHead';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { RadiusMapSvg } from '../components/RadiusMapSvg';
import { PRIMARY_LOCATIONS, loadFallbackLocations } from '../data/verifiedLocations';
import type { LocationItem } from '../types';

type RingFilter = 'all' | '5' | '10' | '15' | '20';

export function AreasWeCoverPage() {
  const { settings } = useSite();
  const [searchParams, setSearchParams] = useSearchParams();
  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [ring, setRing] = useState<RingFilter>('all');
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

  const counts = useMemo(() => {
    return {
      all: allLocations.length,
      r5: allLocations.filter((l) => l.distance_km <= 5).length,
      r10: allLocations.filter((l) => l.distance_km <= 10).length,
      r15: allLocations.filter((l) => l.distance_km <= 15).length,
      r20: allLocations.filter((l) => l.distance_km <= 20).length,
    };
  }, [allLocations]);

  const maxRadius = ring === 'all' ? 20 : Number(ring);

  const locations = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allLocations.filter((l) => {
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
  }, [query, ring, allLocations]);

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

      <section className="bg-[#020A2E] text-white py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
          <span className="inline-block px-3 py-1 rounded-full bg-white/10 text-[#FCA5A5] text-xs font-extrabold uppercase tracking-wider">
            Verified 20 km Straight-Line Catchment · {counts.all} Communities
          </span>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold max-w-3xl">
            Driving Lessons Across Harrogate, Knaresborough &amp; Surrounding Yorkshire Communities
          </h1>
          <p className="text-slate-300 max-w-2xl text-base leading-relaxed">
            Every location below is independently verified within 20.0 km of our Harrogate base ({settings.address_line}) using exact Haversine straight-line distance calculations. Select a distance radius or click any area to view its full local guide.
          </p>

          <div className="max-w-xl pt-2">
            <div className="relative">
              <Search className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setSearchParams(e.target.value ? { q: e.target.value } : {});
                }}
                placeholder="Search by town, village, or postcode (e.g. Knaresborough, HG5, LS22)..."
                className="w-full pl-12 pr-4 py-3.5 rounded-xl bg-white text-[#020A2E] text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#BB0F0D]"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="py-12 lg:py-16 bg-[#F7F8FA]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Interactive Map Column */}
          <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-4">
            <RadiusMapSvg locations={allLocations} activeRadius={maxRadius} />
            <div className="rounded-xl bg-white border border-slate-200 p-4 text-xs text-slate-600 space-y-1.5">
              <div className="font-bold text-[#020A2E] flex items-center gap-1.5">
                <Navigation className="w-3.5 h-3.5 text-[#BB0F0D]" /> Transparent Service Coverage
              </div>
              <p className="leading-relaxed">
                Novus Driving School operates genuinely from <strong>{settings.address_line}</strong> (53.9820° N, 1.5358° W) with zero fake local branch addresses. Exact door-to-door pickup availability in outer-ring towns is confirmed when you enquire.
              </p>
            </div>
          </div>

          {/* Directory Column */}
          <div className="lg:col-span-7 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-2">
                {filterButtons.map((btn) => (
                  <button
                    key={btn.val}
                    type="button"
                    onClick={() => setRing(btn.val)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer tabular-nums ${
                      ring === btn.val
                        ? 'bg-[#020A2E] text-white shadow-sm'
                        : 'bg-white border border-slate-200 text-slate-700 hover:border-[#BB0F0D] hover:text-[#BB0F0D]'
                    }`}
                  >
                    {btn.label} ({btn.count})
                  </button>
                ))}
              </div>
              <span className="text-xs font-semibold text-slate-500 tabular-nums">
                Showing {locations.length} {locations.length === 1 ? 'community' : 'communities'}
                {ring !== 'all' ? ` within ${ring} km` : ' within 20 km'}
              </span>
            </div>

            {locations.length === 0 ? (
              <div className="rounded-2xl bg-white border border-slate-200 p-8 text-center space-y-3">
                <p className="font-bold text-[#020A2E]">No locations matched “{query}”.</p>
                <p className="text-sm text-slate-600">
                  Clear the search filter to browse all {counts.all} verified communities within 20 km, or send a quick enquiry about your postcode.
                </p>
                <div className="flex justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setQuery('');
                      setRing('all');
                      setSearchParams({});
                    }}
                    className="px-4 py-2.5 rounded-xl bg-[#020A2E] text-white text-xs font-bold cursor-pointer"
                  >
                    Show All {counts.all} Areas
                  </button>
                  <Link to="/contact" className="px-4 py-2.5 rounded-xl bg-[#BB0F0D] text-white text-xs font-bold">
                    Ask About Your Area
                  </Link>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {locations.map((loc) => (
                  <Link
                    key={loc.slug}
                    to={`/areas-we-cover/${loc.slug}`}
                    className="group bg-white rounded-xl border border-slate-200 p-4 hover:border-[#BB0F0D] hover:shadow-md transition-all flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <MapPin className={`w-4 h-4 shrink-0 ${loc.tier === 'primary' ? 'text-[#BB0F0D]' : 'text-[#020A2E]'}`} />
                        <h2 className="font-extrabold text-sm text-[#020A2E] group-hover:text-[#BB0F0D] transition-colors truncate">
                          {loc.name}
                        </h2>
                      </div>
                      <div className="text-xs text-slate-500 mt-1 flex flex-wrap gap-1.5 tabular-nums">
                        <span className="font-semibold text-slate-700">{loc.postcode}</span>
                        <span>·</span>
                        <span className="font-semibold text-[#BB0F0D]">{loc.distance_km.toFixed(2)} km {loc.direction}</span>
                        <span>·</span>
                        <span>{loc.location_type}</span>
                      </div>
                      <div className="text-[11px] text-slate-400 mt-0.5">{loc.county} · View local guide</div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-[#BB0F0D] group-hover:translate-x-0.5 transition-all shrink-0" />
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
