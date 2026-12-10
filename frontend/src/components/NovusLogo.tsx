import { useSite } from '../context/SiteContext';

interface NovusLogoProps {
  darkBg?: boolean;
  className?: string;
  height?: number;
}

export function NovusLogo({ darkBg = false, className = '', height = 44 }: NovusLogoProps) {
  const { settings } = useSite();
  const logoSrc = settings.logo_url || '/images/novus-logo.png';

  if (darkBg) {
    return (
      <span className="inline-flex items-center bg-white px-3 py-1.5 rounded-sm shadow-sm">
        <img
          src={logoSrc}
          alt={settings.business_name || 'Novus Driving School'}
          style={{ height }}
          className={`w-auto object-contain ${className}`}
        />
      </span>
    );
  }

  return (
    <img
      src={logoSrc}
      alt={settings.business_name || 'Novus Driving School'}
      style={{ height }}
      className={`w-auto object-contain ${className}`}
    />
  );
}
