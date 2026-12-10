import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Compass, MapPin } from 'lucide-react';
import type { LocationItem } from '../types';

const CENTRE_LAT = 53.9820173;
const CENTRE_LNG = -1.5358488;

interface RadiusMapSvgProps {
  locations: LocationItem[];
  activeRadius?: number; // 5 | 10 | 15 | 20
  highlightedSlug?: string | null;
  onHoverSlug?: (slug: string | null) => void;
}

export function RadiusMapSvg({
  locations,
  activeRadius = 20,
  highlightedSlug = null,
  onHoverSlug,
}: RadiusMapSvgProps) {
  const navigate = useNavigate();
  const [internalHover, setInternalHover] = useState<string | null>(null);
  const activeSlug = highlightedSlug || internalHover;
  const activeLoc = locations.find((l) => l.slug === activeSlug) || null;

  const W = 520;
  const H = 450;
  const cx = W / 2;
  const cy = H / 2 + 4;
  const scale = 9.4; // 20 km = 188px

  const toXY = (lat: number, lng: number) => {
    const dyKm = (lat - CENTRE_LAT) * 111.32;
    const dxKm = (lng - CENTRE_LNG) * (111.32 * Math.cos((CENTRE_LAT * Math.PI) / 180));
    return { x: cx + dxKm * scale, y: cy - dyKm * scale };
  };

  // Curated well-spaced landmark labels so there is ZERO text collision
  const cleanLabels: Record<string, { dx: number; dy: number; anchor?: 'start' | 'end' | 'middle' }> = {
    Ripon: { dx: 8, dy: 4, anchor: 'start' },
    Boroughbridge: { dx: 8, dy: 4, anchor: 'start' },
    'Pateley Bridge': { dx: -8, dy: -4, anchor: 'end' },
    Ilkley: { dx: -8, dy: -4, anchor: 'end' },
    Otley: { dx: -8, dy: 12, anchor: 'end' },
    Wetherby: { dx: 8, dy: 4, anchor: 'start' },
    'Boston Spa': { dx: 8, dy: 12, anchor: 'start' },
    Knaresborough: { dx: 9, dy: -5, anchor: 'start' },
    'Green Hammerton': { dx: 8, dy: -3, anchor: 'start' },
    Horsforth: { dx: -8, dy: 12, anchor: 'end' },
  };

  const rings = [20, 15, 10, 5];
  const inRadiusCount = locations.filter((l) => l.distance_km <= activeRadius).length;

  return (
    <div className="w-full overflow-hidden rounded-sm border border-[#1B2B5C] bg-[#061133] text-white shadow-[0_24px_55px_-16px_rgba(3,9,31,0.45)]">
      {/* Top Cartographic Radar Header */}
      <div className="px-5 py-3.5 bg-[#03091F] border-b border-white/10 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="relative flex h-2.5 w-2.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#C8102E] opacity-75" />
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#C8102E]" />
          </span>
          <span className="font-display text-xs font-bold uppercase tracking-[0.14em] text-white">
            Live {activeRadius} km Coverage Radar
          </span>
        </div>
        <span className="text-[11px] font-semibold text-[#FACC15] tabular-nums">
          {inRadiusCount} Active Areas
        </span>
      </div>

      {/* Deep Navy Cartographic SVG Canvas */}
      <div className="relative">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="w-full h-auto block"
          role="img"
          aria-label="Interactive 20 km driving lesson coverage radar centred on Harrogate HG2 8AY"
        >
          <defs>
            <radialGradient id="radarGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#C8102E" stopOpacity="0.28" />
              <stop offset="45%" stopColor="#1D4ED8" stopOpacity="0.14" />
              <stop offset="100%" stopColor="#061133" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="activeZone" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FACC15" stopOpacity="0.14" />
              <stop offset="70%" stopColor="#C8102E" stopOpacity="0.10" />
              <stop offset="100%" stopColor="#C8102E" stopOpacity="0.03" />
            </radialGradient>
          </defs>

          {/* Subtle blueprint coordinate grid */}
          {[80, 160, 240, 320, 400, 480].map((gx) => (
            <line key={`vx-${gx}`} x1={gx} y1="0" x2={gx} y2={H} stroke="rgba(255,255,255,0.04)" />
          ))}
          {[75, 150, 225, 300, 375].map((gy) => (
            <line key={`hy-${gy}`} x1="0" y1={gy} x2={W} y2={gy} stroke="rgba(255,255,255,0.04)" />
          ))}

          {/* Cardinal Crosshairs */}
          <line x1={cx} y1="18" x2={cx} y2={H - 18} stroke="rgba(255,255,255,0.12)" strokeDasharray="3,4" />
          <line x1="18" y1={cy} x2={W - 18} y2={cy} stroke="rgba(255,255,255,0.12)" strokeDasharray="3,4" />

          {/* Ambient glow + active highlighted ring fill */}
          <circle cx={cx} cy={cy} r={20 * scale} fill="url(#radarGlow)" />
          <circle cx={cx} cy={cy} r={activeRadius * scale} fill="url(#activeZone)" />

          {/* Concentric Distance Rings */}
          {rings.map((rKm) => {
            const isActive = activeRadius === rKm;
            return (
              <circle
                key={rKm}
                cx={cx}
                cy={cy}
                r={rKm * scale}
                fill="none"
                stroke={isActive ? '#FACC15' : 'rgba(255,255,255,0.22)'}
                strokeWidth={isActive ? 2 : 1}
                strokeDasharray={isActive ? '6,3' : '3,4'}
              />
            );
          })}

          {/* Ring Distance Badges along North Axis */}
          {rings.map((rKm) => {
            const isActive = activeRadius === rKm;
            const yPos = cy - rKm * scale;
            return (
              <g key={`lbl-${rKm}`} transform={`translate(${cx + 6}, ${yPos + 11})`}>
                <rect
                  x="-3"
                  y="-8.5"
                  width={rKm === 20 ? 38 : 30}
                  height="12"
                  rx="2"
                  fill={isActive ? '#FACC15' : 'rgba(3,9,31,0.85)'}
                />
                <text
                  x="0"
                  y="0.5"
                  fontSize="7.8"
                  fontWeight="800"
                  fill={isActive ? '#03091F' : '#CBD5E1'}
                >
                  {rKm} km
                </text>
              </g>
            );
          })}

          {/* Compass Bearings */}
          <text x={cx} y="14" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#94A3B8">N</text>
          <text x={cx} y={H - 6} textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#94A3B8">S</text>
          <text x="11" y={cy + 3} textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#94A3B8">W</text>
          <text x={W - 11} y={cy + 3} textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#94A3B8">E</text>

          {/* Plotted Locations */}
          {locations.map((loc) => {
            const p = toXY(loc.latitude, loc.longitude);
            const isTier1 = loc.tier === 'primary';
            const inActive = loc.distance_km <= activeRadius;
            const isHovered = activeSlug === loc.slug;
            const lbl = cleanLabels[loc.name];

            return (
              <g
                key={loc.slug}
                className="cursor-pointer"
                opacity={isHovered ? 1 : inActive ? 0.95 : 0.22}
                onMouseEnter={() => {
                  setInternalHover(loc.slug);
                  onHoverSlug?.(loc.slug);
                }}
                onMouseLeave={() => {
                  setInternalHover(null);
                  onHoverSlug?.(null);
                }}
                onClick={() => navigate(`/areas-we-cover/${loc.slug}`)}
              >
                <title>{`${loc.name} (${loc.postcode}) — ${loc.distance_km.toFixed(2)} km ${loc.direction}`}</title>
                {isHovered && (
                  <circle cx={p.x} cy={p.y} r="11" fill="#FACC15" opacity="0.28" />
                )}
                <circle
                  cx={p.x}
                  cy={p.y}
                  r={isHovered ? 6.5 : isTier1 ? 4.8 : 3.1}
                  fill={isHovered ? '#FACC15' : isTier1 ? '#C8102E' : '#93C5FD'}
                  stroke="#FFFFFF"
                  strokeWidth={isHovered ? 2 : 1.1}
                />
                {lbl && inActive && (
                  <text
                    x={p.x + lbl.dx}
                    y={p.y + lbl.dy}
                    textAnchor={lbl.anchor || 'start'}
                    fontSize={isHovered ? '10' : '8.8'}
                    fontWeight={isHovered || isTier1 ? '700' : '500'}
                    fill={isHovered ? '#FACC15' : '#E2E8F0'}
                    style={{ textShadow: '0 1px 4px rgba(3,9,31,0.95)' }}
                  >
                    {loc.name}
                  </text>
                )}
              </g>
            );
          })}

          {/* Harrogate HQ Glowing Center Beacon */}
          <circle cx={cx} cy={cy} r="13" fill="#C8102E" opacity="0.25" />
          <circle cx={cx} cy={cy} r="6" fill="#C8102E" stroke="#FACC15" strokeWidth="2" />
        </svg>

        {/* Interactive HUD Footer Bar (updates live on dot/card hover!) */}
        <div className="px-5 py-3.5 bg-[#03091F]/95 border-t border-white/10 flex items-center justify-between gap-3 min-h-[54px]">
          {activeLoc ? (
            <div className="flex items-center justify-between w-full gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <MapPin className="w-4 h-4 text-[#FACC15] shrink-0" />
                <div className="min-w-0">
                  <div className="font-display font-bold text-sm text-white truncate">
                    {activeLoc.name}{' '}
                    <span className="text-xs font-normal text-slate-400">({activeLoc.postcode})</span>
                  </div>
                  <div className="text-[11px] text-slate-300 tabular-nums">
                    {activeLoc.distance_km.toFixed(2)} km {activeLoc.direction} · {activeLoc.location_type} · {activeLoc.county}
                  </div>
                </div>
              </div>
              <span className="text-[11px] font-bold text-[#FACC15] shrink-0">Click to open →</span>
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-between w-full gap-2 text-xs">
              <div className="flex items-center gap-4">
                <span className="inline-flex items-center gap-1.5 text-slate-200 font-semibold">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#C8102E] ring-1 ring-white" /> Primary Towns
                </span>
                <span className="inline-flex items-center gap-1.5 text-slate-300">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#93C5FD]" /> Local Villages
                </span>
              </div>
              <span className="inline-flex items-center gap-1 text-[11px] text-slate-400">
                <Compass className="w-3.5 h-3.5 text-[#FACC15]" /> Hover or click any dot
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
