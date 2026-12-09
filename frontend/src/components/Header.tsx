import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import {
  CalendarCheck,
  ChevronDown,
  MapPin,
  Menu,
  MessageCircle,
  Phone,
  Star,
  X,
} from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { NovusLogo } from './NovusLogo';

export function Header() {
  const { settings, services, featuredLocations } = useSite();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState<'services' | 'areas' | null>(null);
  const { pathname } = useLocation();

  useEffect(() => {
    setMobileOpen(false);
    setOpenMenu(null);
  }, [pathname]);

  const telHref = `tel:${(settings.phone_international || '+447706900297').replace(/\s+/g, '')}`;
  const waHref = `https://wa.me/${(settings.whatsapp_number || '447706900297').replace(/[^0-9]/g, '')}?text=${encodeURIComponent(
    'Hi Novus Driving School, I would like to enquire about driving lessons.'
  )}`;

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `text-sm font-semibold transition-colors py-2 ${
      isActive ? 'text-[#BB0F0D]' : 'text-slate-700 hover:text-[#020A2E]'
    }`;

  return (
    <>
      {/* Top Verified Utility Bar */}
      <div className="bg-[#020A2E] text-slate-200 text-xs border-b border-white/10">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-2 flex items-center justify-between gap-2 min-w-0">
          <div className="flex items-center gap-3 min-w-0 overflow-hidden">
            <span className="inline-flex items-center gap-1.5 min-w-0">
              <MapPin className="w-3.5 h-3.5 text-[#F87171] shrink-0" />
              <span className="truncate">{settings.address_line}</span>
            </span>
            <span className="hidden md:inline-flex items-center gap-1 text-amber-300 font-semibold shrink-0">
              <Star className="w-3.5 h-3.5 fill-amber-300" />
              {settings.google_rating} Google Rating ({settings.google_review_count} Reviews)
            </span>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <a href={telHref} className="inline-flex items-center gap-1.5 font-semibold text-white hover:text-amber-300 tabular-nums">
              <Phone className="w-3.5 h-3.5 text-[#F87171]" />
              {settings.phone_display}
            </a>
            <a
              href={waHref}
              target="_blank"
              rel="noreferrer"
              className="hidden sm:inline-flex items-center gap-1 text-emerald-300 hover:text-emerald-200 font-medium"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              WhatsApp
            </a>
          </div>
        </div>
      </div>

      {/* Main Sticky Header */}
      <header
        className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/90 shadow-xs"
        onMouseLeave={() => setOpenMenu(null)}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between gap-4">
          <Link to="/" className="shrink-0 flex items-center focus:outline-none max-w-[140px] sm:max-w-none" aria-label="Novus Driving School Home">
            <NovusLogo height={34} className="w-auto h-8 sm:h-9" />
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-6" aria-label="Primary Navigation">
            <NavLink to="/" end className={navLinkClass}>
              Home
            </NavLink>
            <NavLink to="/about" className={navLinkClass}>
              About
            </NavLink>

            {/* Driving Lessons Mega Trigger */}
            <div className="relative" onMouseEnter={() => setOpenMenu('services')}>
              <Link
                to="/driving-lessons"
                className={`inline-flex items-center gap-1 text-sm font-semibold py-2 transition-colors ${
                  pathname.startsWith('/driving-lessons') ? 'text-[#BB0F0D]' : 'text-slate-700 hover:text-[#020A2E]'
                }`}
              >
                Driving Lessons
                <ChevronDown className={`w-4 h-4 transition-transform ${openMenu === 'services' ? 'rotate-180' : ''}`} />
              </Link>
              {openMenu === 'services' && (
                <div className="absolute left-1/2 -translate-x-1/2 top-full pt-2 w-[540px]">
                  <div className="bg-white rounded-2xl shadow-xl border border-slate-200 p-5 grid grid-cols-2 gap-3">
                    {services.map((s) => (
                      <Link
                        key={s.slug}
                        to={`/driving-lessons/${s.slug}`}
                        className="p-3 rounded-xl hover:bg-[#F7F8FA] border border-transparent hover:border-slate-200 transition-all group"
                      >
                        <div className="text-sm font-bold text-[#020A2E] group-hover:text-[#BB0F0D]">{s.name}</div>
                        <div className="text-xs text-slate-500 mt-0.5 line-clamp-2">{s.badge || s.summary}</div>
                      </Link>
                    ))}
                    <div className="col-span-2 pt-2 mt-1 border-t border-slate-100 flex items-center justify-between">
                      <Link to="/driving-lessons" className="text-xs font-bold text-[#BB0F0D] hover:underline">
                        View All Driving Lesson Options →
                      </Link>
                      <Link to="/book-lessons" className="text-xs font-semibold text-[#020A2E] hover:underline">
                        Request Availability
                      </Link>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Areas We Cover Mega Trigger */}
            <div className="relative" onMouseEnter={() => setOpenMenu('areas')}>
              <Link
                to="/areas-we-cover"
                className={`inline-flex items-center gap-1 text-sm font-semibold py-2 transition-colors ${
                  pathname.startsWith('/areas-we-cover') ? 'text-[#BB0F0D]' : 'text-slate-700 hover:text-[#020A2E]'
                }`}
              >
                Areas We Cover
                <ChevronDown className={`w-4 h-4 transition-transform ${openMenu === 'areas' ? 'rotate-180' : ''}`} />
              </Link>
              {openMenu === 'areas' && (
                <div className="absolute left-1/2 -translate-x-1/2 top-full pt-2 w-[520px]">
                  <div className="bg-white rounded-2xl shadow-xl border border-slate-200 p-5">
                    <div className="text-xs font-bold uppercase tracking-wider text-[#BB0F0D] mb-2.5">
                      Verified 20 km Radius from Leeds Rd, Harrogate HG2
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      {featuredLocations.slice(0, 12).map((loc) => (
                        <Link
                          key={loc.slug}
                          to={`/areas-we-cover/${loc.slug}`}
                          className="px-2.5 py-2 rounded-lg text-xs font-semibold text-slate-700 hover:bg-[#F7F8FA] hover:text-[#BB0F0D] flex items-center justify-between"
                        >
                          <span>{loc.name}</span>
                          <span className="text-[10px] text-slate-400 tabular-nums">{loc.distance_km.toFixed(0)}km</span>
                        </Link>
                      ))}
                    </div>
                    <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between">
                      <Link to="/areas-we-cover" className="text-xs font-bold text-[#BB0F0D] hover:underline">
                        Explore Interactive 20 km Coverage Map →
                      </Link>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <NavLink to="/reviews" className={navLinkClass}>
              Reviews
            </NavLink>
            <NavLink to="/faqs" className={navLinkClass}>
              FAQs
            </NavLink>
            <NavLink to="/contact" className={navLinkClass}>
              Contact
            </NavLink>
          </nav>

          {/* Desktop CTAs */}
          <div className="hidden lg:flex items-center gap-2.5">
            <a
              href={telHref}
              className="px-3.5 py-2 rounded-lg border border-slate-300 text-sm font-semibold text-[#020A2E] hover:border-[#020A2E] transition-colors tabular-nums"
            >
              {settings.phone_display}
            </a>
            <Link
              to="/book-lessons"
              className="px-4 py-2.5 rounded-lg bg-[#BB0F0D] hover:bg-[#960B0A] text-white text-sm font-bold shadow-sm transition-all"
            >
              Book Lessons
            </Link>
          </div>

          {/* Mobile Controls */}
          <div className="flex lg:hidden items-center gap-2">
            <Link
              to="/book-lessons"
              className="px-3 py-2 rounded-lg bg-[#BB0F0D] text-white text-xs font-bold"
            >
              Book
            </Link>
            <button
              type="button"
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="p-2 rounded-lg border border-slate-200 text-[#020A2E] hover:bg-slate-50"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Slide-Over Menu */}
        {mobileOpen && (
          <div className="lg:hidden bg-[#020A2E] text-white border-t border-white/10 px-5 py-6 space-y-4 max-h-[82vh] overflow-y-auto">
            <div className="flex flex-col space-y-2.5 text-base font-semibold">
              <Link to="/" className="py-1.5 hover:text-amber-300">Home</Link>
              <Link to="/about" className="py-1.5 hover:text-amber-300">About Novus</Link>
              <Link to="/driving-lessons" className="py-1.5 hover:text-amber-300">Driving Lessons</Link>
              <div className="pl-3 border-l border-white/15 grid grid-cols-1 gap-1.5 text-sm font-normal text-slate-300">
                {services.map((s) => (
                  <Link key={s.slug} to={`/driving-lessons/${s.slug}`} className="py-1 hover:text-white">
                    {s.name}
                  </Link>
                ))}
              </div>
              <Link to="/areas-we-cover" className="py-1.5 hover:text-amber-300">Areas We Cover (20 km)</Link>
              <Link to="/reviews" className="py-1.5 hover:text-amber-300">Student Reviews ({settings.google_rating}★)</Link>
              <Link to="/faqs" className="py-1.5 hover:text-amber-300">FAQs</Link>
              <Link to="/contact" className="py-1.5 hover:text-amber-300">Contact Us</Link>
              <Link to="/get-a-quote" className="py-1.5 hover:text-amber-300">Get a Quote</Link>
            </div>
            <div className="pt-4 border-t border-white/15 grid grid-cols-1 gap-2.5">
              <Link
                to="/book-lessons"
                className="w-full py-3 rounded-xl bg-[#BB0F0D] text-center font-bold text-white"
              >
                Request Driving Lessons →
              </Link>
              <div className="grid grid-cols-2 gap-2">
                <a href={telHref} className="py-2.5 rounded-xl bg-white/10 text-center text-sm font-semibold">
                  📞 Call Now
                </a>
                <a href={waHref} target="_blank" rel="noreferrer" className="py-2.5 rounded-xl bg-emerald-600/90 text-center text-sm font-semibold">
                  💬 WhatsApp
                </a>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Sticky Mobile Conversion Dock */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-[#020A2E]/95 backdrop-blur-md border-t border-white/15 px-3 py-2 grid grid-cols-3 gap-2">
        <a
          href={telHref}
          className="flex items-center justify-center gap-1.5 py-2.5 rounded-lg bg-white/10 text-white text-xs font-bold"
        >
          <Phone className="w-3.5 h-3.5" /> Call
        </a>
        <a
          href={waHref}
          target="_blank"
          rel="noreferrer"
          className="flex items-center justify-center gap-1.5 py-2.5 rounded-lg bg-emerald-600 text-white text-xs font-bold"
        >
          <MessageCircle className="w-3.5 h-3.5" /> WhatsApp
        </a>
        <Link
          to="/book-lessons"
          className="flex items-center justify-center gap-1.5 py-2.5 rounded-lg bg-[#BB0F0D] text-white text-xs font-bold"
        >
          <CalendarCheck className="w-3.5 h-3.5" /> Book Now
        </Link>
      </div>
    </>
  );
}
