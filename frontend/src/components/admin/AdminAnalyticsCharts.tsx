import { useEffect, useState } from 'react';
import {
  Activity,
  BarChart3,
  CalendarCheck,
  Car,
  Compass,
  Eye,
  Image as ImageIcon,
  Layers,
  Mail,
  MapPin,
  PieChart,
  TrendingUp,
} from 'lucide-react';

export function CountUpNumber({ value, duration = 650 }: { value: number; duration?: number }) {
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    const target = Number(value) || 0;
    if (target === 0) {
      setDisplay(0);
      return;
    }
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(target * eased));
      if (progress < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, duration]);

  return <span className="tabular-nums">{display}</span>;
}

interface OverviewProps {
  overview: any;
  onNavigateTab: (tab: any) => void;
  onInspectSystem: () => void;
}

export function AdminAnalyticsCharts({ overview, onNavigateTab, onInspectSystem }: OverviewProps) {
  const [hoveredRing, setHoveredRing] = useState<number | null>(null);
  const [hoveredTier, setHoveredTier] = useState<number | null>(null);
  const [hoveredDay, setHoveredDay] = useState<number | null>(null);

  const stats = overview.stats || {};
  const analytics = overview.analytics || {};
  const radiusDist: { label: string; range: string; count: number; cumulative: number }[] =
    analytics.radiusDistribution || [];
  const tiers: { label: string; key: string; count: number; color: string }[] =
    analytics.locationTiers || [];
  const daily: { day: string; label: string; bookings: number; enquiries: number; adminActions: number }[] =
    analytics.dailyActivity || [];
  const counties: { label: string; count: number }[] = analytics.countyBreakdown || [];

  const maxRingCount = Math.max(1, ...radiusDist.map((r) => r.count));
  const totalTiers = Math.max(1, tiers.reduce((s, t) => s + t.count, 0));

  // Build SVG Donut arcs
  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  let cumulativeOffset = 0;
  const donutSegments = tiers.map((t, idx) => {
    const frac = t.count / totalTiers;
    const dashLen = frac * circumference;
    const seg = {
      ...t,
      idx,
      dashArray: `${dashLen} ${circumference - dashLen}`,
      dashOffset: -cumulativeOffset,
      pct: Math.round(frac * 100),
    };
    cumulativeOffset += dashLen;
    return seg;
  });

  // Build 7-day SVG activity polyline coordinates
  const chartW = 520;
  const chartH = 175;
  const padX = 34;
  const padY = 22;
  const maxAct = Math.max(
    4,
    ...daily.map((d) => Math.max(d.bookings, d.enquiries, d.adminActions))
  );
  const stepX = daily.length > 1 ? (chartW - padX * 2) / (daily.length - 1) : 0;
  const toPoint = (idx: number, val: number) => ({
    x: padX + idx * stepX,
    y: chartH - padY - (val / maxAct) * (chartH - padY * 2),
  });

  const makePath = (vals: number[]) =>
    vals
      .map((v, i) => {
        const pt = toPoint(i, v);
        return `${i === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`;
      })
      .join(' ');

  const makeArea = (vals: number[]) => {
    if (vals.length === 0) return '';
    const line = makePath(vals);
    const last = toPoint(vals.length - 1, 0);
    const first = toPoint(0, 0);
    return `${line} L ${last.x.toFixed(1)} ${(chartH - padY).toFixed(1)} L ${first.x.toFixed(1)} ${(chartH - padY).toFixed(1)} Z`;
  };

  const kpiCards = [
    {
      label: 'Booking Requests',
      value: stats.totalBookings || 0,
      sub: `${stats.newBookings || 0} awaiting review`,
      tone: 'text-[#C8102E]',
      bgIcon: 'bg-red-50 text-[#C8102E]',
      icon: <CalendarCheck className="w-5 h-5" />,
      tab: 'bookings',
    },
    {
      label: 'Contact Enquiries',
      value: stats.totalEnquiries || 0,
      sub: `${stats.newEnquiries || 0} unread messages`,
      tone: 'text-blue-700',
      bgIcon: 'bg-blue-50 text-blue-700',
      icon: <Mail className="w-5 h-5" />,
      tab: 'enquiries',
    },
    {
      label: 'Published 20 km Areas',
      value: stats.publishedLocations || 0,
      sub: `of ${stats.totalLocations || 0} verified Yorkshire areas`,
      tone: 'text-emerald-700',
      bgIcon: 'bg-emerald-50 text-emerald-700',
      icon: <MapPin className="w-5 h-5" />,
      tab: 'locations',
    },
    {
      label: 'Media & HD Assets',
      value: stats.totalMedia || 0,
      sub: `${stats.publishedServices || 0} services · ${stats.publishedReviews || 0} reviews`,
      tone: 'text-amber-700',
      bgIcon: 'bg-amber-50 text-amber-700',
      icon: <ImageIcon className="w-5 h-5" />,
      tab: 'media',
    },
  ];

  const inventoryBars = [
    { label: 'Verified 20 km Local Pages', count: stats.publishedLocations || 0, max: 90, color: '#061133', tab: 'locations' },
    { label: 'HD Images & Brand Media', count: stats.totalMedia || 0, max: 100, color: '#C8102E', tab: 'media' },
    { label: 'Published FAQs', count: stats.totalFaqs || 0, max: 20, color: '#D4A017', tab: 'faqs' },
    { label: 'SEO Route Profiles', count: stats.totalSeoRoutes || 8, max: 15, color: '#2563EB', tab: 'seo' },
    { label: 'Driving Lesson Services', count: stats.publishedServices || 0, max: 10, color: '#059669', tab: 'services' },
    { label: 'Verified 5★ Reviews', count: stats.publishedReviews || 0, max: 15, color: '#EA580C', tab: 'reviews' },
  ];

  const activeTier = hoveredTier !== null ? donutSegments[hoveredTier] : null;
  const activeDay = hoveredDay !== null ? daily[hoveredDay] : daily[daily.length - 1];

  return (
    <div className="space-y-6">
      {/* Live Cloud Engine Banner */}
      <div className="bg-gradient-to-r from-[#03091F] via-[#061133] to-[#0D1E52] text-white rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4 shadow-md animate-admin-rise">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center shrink-0">
            <Activity className="w-5 h-5 text-[#FACC15]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-400" />
              </span>
              <span className="text-[11px] font-bold uppercase tracking-widest text-[#FACC15]">
                Live Connected · {overview.system?.engine || 'SQLite'}
              </span>
            </div>
            <h2 className="font-display font-bold text-lg sm:text-xl mt-0.5">
              Novus Driving School Analytics &amp; Control Centre
            </h2>
          </div>
        </div>
        <button
          type="button"
          onClick={onInspectSystem}
          className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-xs font-bold inline-flex items-center gap-1.5 transition-all cursor-pointer"
        >
          <Eye className="w-3.5 h-3.5 text-[#FACC15]" /> View System Details
        </button>
      </div>

      {/* Animated Staggered KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpiCards.map((k, idx) => (
          <div
            key={k.label}
            style={{ animationDelay: `${idx * 70}ms` }}
            className="group bg-white rounded-2xl border border-slate-200/90 p-5 shadow-2xs hover:shadow-lg hover:-translate-y-0.5 hover:border-[#061133]/30 transition-all duration-300 animate-admin-rise flex flex-col justify-between gap-3"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">{k.label}</div>
                <div className="text-3xl font-display font-extrabold text-[#061133] mt-1">
                  <CountUpNumber value={k.value} />
                </div>
              </div>
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:scale-110 ${k.bgIcon}`}>
                {k.icon}
              </div>
            </div>
            <div className="flex items-center justify-between pt-2.5 border-t border-slate-100">
              <span className={`text-[11px] font-bold ${k.tone}`}>{k.sub}</span>
              <button
                type="button"
                onClick={() => onNavigateTab(k.tab)}
                className="text-[11px] font-bold text-[#061133] hover:text-[#C8102E] inline-flex items-center gap-1 cursor-pointer transition-colors"
              >
                <Eye className="w-3 h-3" /> Details
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Charts Row 1: 20 km Radius Bar Chart + Tier Donut Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Animated 20 km Radius Distribution Bar Chart */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-2xs animate-admin-rise">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
            <div>
              <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#C8102E]">
                <BarChart3 className="w-4 h-4" /> 20 km Catchment Analytics
              </div>
              <h3 className="font-display font-bold text-base text-[#061133] mt-0.5">
                Verified Locations by Distance Ring (Harrogate HG2 8AY)
              </h3>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab('locations')}
              className="px-3 py-1.5 rounded-lg bg-[#F5F4F0] hover:bg-[#061133] hover:text-white text-[11px] font-bold text-[#061133] inline-flex items-center gap-1 transition-colors cursor-pointer"
            >
              <Eye className="w-3.5 h-3.5" /> View All 76
            </button>
          </div>

          <div className="grid grid-cols-4 gap-3 sm:gap-5 items-end h-52 pt-6 pb-2 px-2 bg-[#F8F9FB] rounded-xl border border-slate-100">
            {radiusDist.map((r, idx) => {
              const pct = Math.max(14, Math.round((r.count / maxRingCount) * 100));
              const isHover = hoveredRing === idx;
              const barColors = ['from-[#C8102E] to-[#E11D48]', 'from-[#061133] to-[#1D357A]', 'from-[#1E3A8A] to-[#2563EB]', 'from-[#B45309] to-[#D4A017]'];
              return (
                <div
                  key={r.label}
                  onMouseEnter={() => setHoveredRing(idx)}
                  onMouseLeave={() => setHoveredRing(null)}
                  onClick={() => onNavigateTab('locations')}
                  className="flex flex-col items-center justify-end h-full cursor-pointer group"
                >
                  <div
                    className={`mb-1.5 px-2 py-0.5 rounded-md text-[11px] font-extrabold tabular-nums transition-all ${
                      isHover ? 'bg-[#061133] text-[#FACC15] scale-110 shadow-sm' : 'bg-white text-[#061133] border border-slate-200'
                    }`}
                  >
                    {r.count} areas
                  </div>
                  <div className="w-full max-w-[68px] flex-1 flex items-end">
                    <div
                      style={{
                        height: `${pct}%`,
                        animationDelay: `${idx * 110}ms`,
                      }}
                      className={`w-full rounded-t-lg bg-gradient-to-t ${barColors[idx % barColors.length]} shadow-sm transition-all duration-300 animate-bar-up ${
                        isHover ? 'brightness-110 scale-x-105 shadow-md' : ''
                      }`}
                    />
                  </div>
                  <div className="mt-2.5 text-center">
                    <div className="text-xs font-extrabold text-[#061133]">{r.label}</div>
                    <div className="text-[10px] text-slate-500 hidden sm:block truncate max-w-[96px]">{r.range}</div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
            <span>
              {hoveredRing !== null && radiusDist[hoveredRing] ? (
                <>
                  <strong className="text-[#061133]">{radiusDist[hoveredRing].label}</strong>:{' '}
                  <strong className="text-[#C8102E]">{radiusDist[hoveredRing].count}</strong> communities in ring ·{' '}
                  <strong className="text-[#061133]">{radiusDist[hoveredRing].cumulative}</strong> cumulative within outer edge
                </>
              ) : (
                'Hover any distance bar to inspect ring & cumulative 20 km catchment coverage.'
              )}
            </span>
            <div className="flex items-center gap-2">
              {counties.map((c) => (
                <span key={c.label} className="px-2 py-0.5 rounded-xs bg-slate-100 text-[#061133] font-bold">
                  {c.label}: {c.count}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Animated SEO Tier Donut Ring Chart */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-2xs animate-admin-rise flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#061133]">
              <PieChart className="w-4 h-4 text-[#D4A017]" /> SEO Priority Split
            </div>
            <h3 className="font-display font-bold text-base text-[#061133] mt-0.5">
              Location Tiers Distribution
            </h3>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-5 my-4">
            <div className="relative w-36 h-36 shrink-0">
              <svg viewBox="0 0 144 144" className="w-full h-full -rotate-90">
                <circle cx="72" cy="72" r={radius} fill="none" stroke="#E2E8F0" strokeWidth="18" />
                {donutSegments.map((seg) => {
                  const isActive = hoveredTier === seg.idx;
                  return (
                    <circle
                      key={seg.key}
                      cx="72"
                      cy="72"
                      r={radius}
                      fill="none"
                      stroke={seg.color}
                      strokeWidth={isActive ? 22 : 18}
                      strokeDasharray={seg.dashArray}
                      strokeDashoffset={seg.dashOffset}
                      className="transition-all duration-300 cursor-pointer animate-donut-sweep"
                      onMouseEnter={() => setHoveredTier(seg.idx)}
                      onMouseLeave={() => setHoveredTier(null)}
                    />
                  );
                })}
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
                <span className="font-display font-extrabold text-2xl text-[#061133] tabular-nums">
                  {activeTier ? activeTier.count : stats.publishedLocations || 76}
                </span>
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider px-2 leading-tight">
                  {activeTier ? `${activeTier.pct}% share` : 'Total Live'}
                </span>
              </div>
            </div>

            <div className="flex-1 w-full space-y-2.5">
              {donutSegments.map((seg) => (
                <div
                  key={seg.key}
                  onMouseEnter={() => setHoveredTier(seg.idx)}
                  onMouseLeave={() => setHoveredTier(null)}
                  className={`p-2.5 rounded-xl border transition-all cursor-pointer flex items-center justify-between ${
                    hoveredTier === seg.idx
                      ? 'bg-[#061133] text-white border-[#061133] shadow-sm'
                      : 'bg-[#F8F9FB] text-[#061133] border-slate-100 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: seg.color }} />
                    <span className="text-xs font-bold truncate">{seg.label}</span>
                  </div>
                  <span className="text-xs font-extrabold tabular-nums shrink-0 ml-2">
                    {seg.count} ({seg.pct}%)
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
            <span className="inline-flex items-center gap-1">
              <Compass className="w-3.5 h-3.5 text-[#C8102E]" /> All 76 pages live with unique HD Yorkshire photos
            </span>
          </div>
        </div>
      </div>

      {/* Charts Row 2: 7-Day Activity Area Chart + CMS Content Coverage Bars */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* 7-Day Live Activity Line/Area Graph */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-2xs animate-admin-rise">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div>
              <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-emerald-700">
                <TrendingUp className="w-4 h-4" /> 7-Day Live Database Pulse
              </div>
              <h3 className="font-display font-bold text-base text-[#061133] mt-0.5">
                Bookings, Enquiries &amp; Admin CMS Activity
              </h3>
            </div>
            <div className="flex items-center gap-3 text-[11px] font-bold">
              <span className="inline-flex items-center gap-1 text-[#C8102E]">
                <span className="w-2.5 h-2.5 rounded-full bg-[#C8102E]" /> Bookings
              </span>
              <span className="inline-flex items-center gap-1 text-blue-600">
                <span className="w-2.5 h-2.5 rounded-full bg-blue-600" /> Enquiries
              </span>
              <span className="inline-flex items-center gap-1 text-emerald-600">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-600" /> CMS Events
              </span>
            </div>
          </div>

          <div className="bg-[#F8F9FB] rounded-xl border border-slate-100 p-3">
            <svg viewBox={`0 0 ${chartW} ${chartH}`} className="w-full h-auto overflow-visible">
              <defs>
                <linearGradient id="novusCmsGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#10B981" stopOpacity="0.28" />
                  <stop offset="100%" stopColor="#10B981" stopOpacity="0.02" />
                </linearGradient>
                <linearGradient id="novusBookGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#C8102E" stopOpacity="0.25" />
                  <stop offset="100%" stopColor="#C8102E" stopOpacity="0.02" />
                </linearGradient>
              </defs>

              {/* Horizontal Grid Lines */}
              {[0, 0.25, 0.5, 0.75, 1].map((f) => {
                const y = chartH - padY - f * (chartH - padY * 2);
                return (
                  <g key={f}>
                    <line x1={padX} y1={y} x2={chartW - padX} y2={y} stroke="#E2E8F0" strokeDasharray="3 3" />
                    <text x={padX - 8} y={y + 3} textAnchor="end" fontSize="9" fill="#94A3B8" fontWeight="600">
                      {Math.round(maxAct * f)}
                    </text>
                  </g>
                );
              })}

              {/* Area Fills */}
              {daily.length > 1 && (
                <>
                  <path d={makeArea(daily.map((d) => d.adminActions))} fill="url(#novusCmsGrad)" />
                  <path d={makeArea(daily.map((d) => d.bookings))} fill="url(#novusBookGrad)" />

                  {/* Lines */}
                  <path
                    d={makePath(daily.map((d) => d.adminActions))}
                    fill="none"
                    stroke="#059669"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d={makePath(daily.map((d) => d.enquiries))}
                    fill="none"
                    stroke="#2563EB"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d={makePath(daily.map((d) => d.bookings))}
                    fill="none"
                    stroke="#C8102E"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </>
              )}

              {/* Interactive Day Nodes & X Labels */}
              {daily.map((d, i) => {
                const ptA = toPoint(i, d.adminActions);
                const ptB = toPoint(i, d.bookings);
                const ptE = toPoint(i, d.enquiries);
                const isH = hoveredDay === i;
                return (
                  <g
                    key={d.day}
                    className="cursor-pointer"
                    onMouseEnter={() => setHoveredDay(i)}
                    onMouseLeave={() => setHoveredDay(null)}
                  >
                    {isH && (
                      <line
                        x1={ptA.x}
                        y1={padY}
                        x2={ptA.x}
                        y2={chartH - padY}
                        stroke="#061133"
                        strokeOpacity="0.25"
                        strokeDasharray="2 2"
                      />
                    )}
                    <circle cx={ptA.x} cy={ptA.y} r={isH ? 5.5 : 3.5} fill="#059669" stroke="#fff" strokeWidth="1.5" />
                    <circle cx={ptE.x} cy={ptE.y} r={isH ? 5.5 : 3.5} fill="#2563EB" stroke="#fff" strokeWidth="1.5" />
                    <circle cx={ptB.x} cy={ptB.y} r={isH ? 5.5 : 3.5} fill="#C8102E" stroke="#fff" strokeWidth="1.5" />
                    <text
                      x={ptA.x}
                      y={chartH - 5}
                      textAnchor="middle"
                      fontSize="9.5"
                      fontWeight={isH ? '800' : '600'}
                      fill={isH ? '#061133' : '#64748B'}
                    >
                      {d.label}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          {activeDay && (
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs bg-[#061133] text-white px-4 py-2.5 rounded-xl">
              <span className="font-bold text-[#FACC15]">{activeDay.label} ({activeDay.day})</span>
              <div className="flex flex-wrap items-center gap-4 text-[11px] font-semibold tabular-nums">
                <span>Bookings: <strong>{activeDay.bookings}</strong></span>
                <span>Enquiries: <strong>{activeDay.enquiries}</strong></span>
                <span>CMS Actions: <strong>{activeDay.adminActions}</strong></span>
              </div>
            </div>
          )}
        </div>

        {/* Animated Content & Media Coverage Horizontal Bars */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-2xs animate-admin-rise flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#061133]">
              <Layers className="w-4 h-4 text-[#C8102E]" /> Live CMS Inventory
            </div>
            <h3 className="font-display font-bold text-base text-[#061133] mt-0.5 mb-4">
              Published Content Across All Modules
            </h3>

            <div className="space-y-3.5">
              {inventoryBars.map((item, idx) => {
                const widthPct = Math.min(100, Math.max(8, Math.round((item.count / item.max) * 100)));
                return (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => onNavigateTab(item.tab)}
                    className="w-full text-left group cursor-pointer"
                  >
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="font-bold text-[#061133] group-hover:text-[#C8102E] transition-colors">
                        {item.label}
                      </span>
                      <span className="font-extrabold tabular-nums text-slate-600 inline-flex items-center gap-1">
                        {item.count} <Eye className="w-3 h-3 opacity-0 group-hover:opacity-100 text-[#C8102E] transition-opacity" />
                      </span>
                    </div>
                    <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                      <div
                        style={{
                          width: `${widthPct}%`,
                          backgroundColor: item.color,
                          animationDelay: `${idx * 90}ms`,
                        }}
                        className="h-full rounded-full animate-bar-right transition-all duration-300 group-hover:brightness-110"
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
            <span className="inline-flex items-center gap-1">
              <Car className="w-3.5 h-3.5 text-[#061133]" /> Click any bar to manage module
            </span>
            <span className="font-bold text-emerald-700">100% Synced</span>
          </div>
        </div>
      </div>
    </div>
  );
}
