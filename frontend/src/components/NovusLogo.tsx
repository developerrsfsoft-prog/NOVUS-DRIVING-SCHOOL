import { useSite } from '../context/SiteContext';

interface NovusLogoProps {
  darkBg?: boolean;
  className?: string;
  height?: number;
}

export function NovusLogo({ darkBg = false, className = '', height = 40 }: NovusLogoProps) {
  const { settings } = useSite();

  if (settings.logo_url) {
    return (
      <img
        src={settings.logo_url}
        alt={settings.business_name || 'Novus Driving School'}
        style={{ height }}
        className={`w-auto object-contain ${className}`}
      />
    );
  }

  const primary = darkBg ? '#FFFFFF' : '#020A2E';
  const subColor = darkBg ? '#CBD5E1' : '#020A2E';
  const width = Math.round(height * 2.95);

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 320 108"
      width={width}
      height={height}
      className={className}
      role="img"
      aria-label="Novus Driving School"
    >
      <g transform="skewX(-12) translate(16, 4)">
        <path
          d="M6 66 L16 6 L32 6 L50 42 L56 6 L72 6 L62 66 L46 66 L28 30 L22 66 Z"
          fill="#BB0F0D"
        />
        <polygon
          points="10,20 26,20 24,26 8,26"
          fill={darkBg ? '#020A2E' : '#FFFFFF'}
          opacity="0.22"
        />
        <text
          x="74"
          y="64"
          fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
          fontWeight="800"
          fontSize="70"
          letterSpacing="-1.5"
          fill={primary}
        >
          OVUS
        </text>
      </g>
      <text
        x="160"
        y="96"
        textAnchor="middle"
        fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
        fontWeight="700"
        fontSize="16.5"
        letterSpacing="6.8"
        fill={subColor}
      >
        DRIVING SCHOOL
      </text>
    </svg>
  );
}
