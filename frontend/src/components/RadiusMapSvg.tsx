import { useNavigate } from 'react-router-dom';
import type { LocationItem } from '../types';

const CENTRE_LAT = 53.9820173;
const CENTRE_LNG = -1.5358488;

interface RadiusMapSvgProps {
  locations: LocationItem[];
  activeRadius?: number; // 5 | 10 | 15 | 20
}

export function RadiusMapSvg({ locations, activeRadius = 20 }: RadiusMapSvgProps) {
  const navigate = useNavigate();
  const W = 520;
  const H = 440;
  const cx = W / 2;
  const cy = H / 2 + 4;
  const scale = 9.2; // 20 km = 184px

  const toXY = (lat: number, lng: number) => {
    const dyKm = (lat - CENTRE_LAT) * 111.32;
    const dxKm = (lng - CENTRE_LNG) * (111.32 * Math.cos((CENTRE_LAT * Math.PI) / 180));
    return { x: cx + dxKm * scale, y: cy - dyKm * scale };
  };

  const labelSet = new Set([
    'Harrogate', 'Knaresborough', 'Starbeck', 'Bilton', 'Pannal', 'Killinghall',
    'Wetherby', 'Boston Spa', 'Otley', 'Ripon', 'Boroughbridge', 'Pateley Bridge',
    'Ripley', 'Spofforth', 'Green Hammerton', 'Collingham', 'Pool-in-Wharfedale', 'Ilkley',
  ]);

  const rings = [20, 15, 10, 5];

  return (
    <div className="w-full overflow-hidden rounded-2xl border border-slate-200 bg-[#F8FAFC] shadow-xs">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto block" role="img" aria-label="20 km driving lesson coverage map centred on Harrogate HG2 8AY">
        <defs>
          <radialGradient id="novusMapGrad" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#BB0F0D" stopOpacity="0.16" />
            <stop offset="65%" stopColor="#020A2E" stopOpacity="0.06" />
            <stop offset="100%" stopColor="#020A2E" stopOpacity="0.015" />
          </radialGradient>
        </defs>

        <line x1={cx} y1="16" x2={cx} y2={H - 16} stroke="#E2E8F0" strokeDasharray="4,4" />
        <line x1="16" y1={cy} x2={W - 16} y2={cy} stroke="#E2E8F0" strokeDasharray="4,4" />

        {/* Active highlighted coverage disc */}
        <circle cx={cx} cy={cy} r={activeRadius * scale} fill="url(#novusMapGrad)" />

        {rings.map((rKm) => {
          const isActive = activeRadius === rKm;
          return (
            <circle
              key={rKm}
              cx={cx}
              cy={cy}
              r={rKm * scale}
              fill="none"
              stroke={isActive ? '#BB0F0D' : '#94A3B8'}
              strokeWidth={isActive ? 2.2 : 1}
              strokeDasharray={isActive ? '6,3' : '3,3'}
              strokeOpacity={isActive ? 1 : 0.65}
            />
          );
        })}

        <text x={cx + 5} y={cy - 5 * scale + 12} fontSize="9" fontWeight={activeRadius === 5 ? '800' : '700'} fill={activeRadius === 5 ? '#BB0F0D' : '#020A2E'}>5 km</text>
        <text x={cx + 5} y={cy - 10 * scale + 12} fontSize="9" fontWeight={activeRadius === 10 ? '800' : '700'} fill={activeRadius === 10 ? '#BB0F0D' : '#475569'}>10 km</text>
        <text x={cx + 5} y={cy - 15 * scale + 12} fontSize="9" fontWeight={activeRadius === 15 ? '800' : '700'} fill={activeRadius === 15 ? '#BB0F0D' : '#64748B'}>15 km</text>
        <text x={cx + 5} y={cy - 20 * scale + 13} fontSize="9.5" fontWeight="800" fill={activeRadius === 20 ? '#BB0F0D' : '#64748B'}>20 KM RADIUS</text>

        <text x={cx} y="13" textAnchor="middle" fontSize="10" fontWeight="800" fill="#64748B">N</text>
        <text x={cx} y={H - 5} textAnchor="middle" fontSize="10" fontWeight="800" fill="#64748B">S</text>
        <text x="12" y={cy + 3} textAnchor="middle" fontSize="10" fontWeight="800" fill="#64748B">W</text>
        <text x={W - 12} y={cy + 3} textAnchor="middle" fontSize="10" fontWeight="800" fill="#64748B">E</text>

        {locations.map((loc) => {
          const p = toXY(loc.latitude, loc.longitude);
          const isTier1 = loc.tier === 'primary';
          const inActive = loc.distance_km <= activeRadius;
          return (
            <g
              key={loc.slug}
              className="cursor-pointer"
              opacity={inActive ? 1 : 0.22}
              onClick={() => navigate(`/areas-we-cover/${loc.slug}`)}
            >
              <title>{`${loc.name} (${loc.postcode}) — ${loc.distance_km.toFixed(2)} km ${loc.direction}`}</title>
              <circle
                cx={p.x}
                cy={p.y}
                r={isTier1 ? 5.2 : 3.4}
                fill={isTier1 ? '#BB0F0D' : '#020A2E'}
                stroke="#FFFFFF"
                strokeWidth="1.4"
              />
              {labelSet.has(loc.name) && inActive && (
                <text
                  x={p.x + (loc.longitude < CENTRE_LNG - 0.08 ? -8 : 7)}
                  y={p.y + (loc.name === 'Starbeck' ? 11 : -4)}
                  textAnchor={loc.longitude < CENTRE_LNG - 0.08 ? 'end' : 'start'}
                  fontSize={isTier1 ? '9.5' : '8.2'}
                  fontWeight={isTier1 ? '700' : '600'}
                  fill={isTier1 ? '#020A2E' : '#475569'}
                >
                  {loc.name}
                </text>
              )}
            </g>
          );
        })}

        {/* Business HQ Pin */}
        <circle cx={cx} cy={cy} r="9" fill="#BB0F0D" opacity="0.22" />
        <circle cx={cx} cy={cy} r="4.5" fill="#BB0F0D" stroke="#FFFFFF" strokeWidth="1.8" />
      </svg>
      <div className="px-4 py-2.5 bg-white border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
        <div className="flex items-center gap-4">
          <span className="inline-flex items-center gap-1.5 font-semibold text-[#020A2E]">
            <span className="w-2.5 h-2.5 rounded-full bg-[#BB0F0D]" /> Primary Towns &amp; Suburbs
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#020A2E]" /> Local Villages
          </span>
        </div>
        <span className="text-[11px] text-slate-500">Click any dot to open its local driving lessons page</span>
      </div>
    </div>
  );
}
