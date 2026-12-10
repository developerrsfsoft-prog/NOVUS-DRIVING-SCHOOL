import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import {
  ArrowRight,
  CalendarCheck,
  ChevronDown,
  Clock,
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
  const [scrolled, setScrolled] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    setMobileOpen(false);
    setOpenMenu(null);
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const telHref = `tel:${(settings.phone_international || '+447706900297').replace(/\s+/g, '')}`;
  const waHref = `https://wa.me/${(settings.whatsapp_number || '447706900297').replace(/[^0-9]/g, '')}?text=${encodeURIComponent(
    'Hi Novus Driving School, I would like to enquire about driving lessons.'
  )}`;

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `relative py-2 text-[14px] font-medium transition-colors ${
      isActive
        ? 'text-[#061133] font-semibold after:absolute after:bottom-0 after:left-0 after:right-0 after:h-[2px] after:bg-[#C8102E]'
        : 'text-slate-600 hover:text-[#061133]'
    }`;

  return (
    <>
      {/* Top Executive Utility Bar */}
      <div className="bg-[#03091F] text-slate-300 text-xs border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-10 flex items-center justify-between gap-4 min-w-0">
          <div className="flex items-center gap-5 min-w-0 overflow-hidden">
            <span className="inline-flex items-center gap-1.5 min-w-0">
              <MapPin className="w-3.5 h-3.5 text-[#EAB308] shrink-0" />
              <span className="truncate text-slate-200">{settings.address_line}</span>
            </span>
            <span className="hidden lg:inline-flex items-center gap-1.5 text-slate-400 shrink-0">
              <Clock className="w-3.5 h-3.5 text-slate-400" />
              Mon–Sat Open · Thu until 7:00 PM
            </span>
          </div>
          <div className="flex items-center gap-5 shrink-0">
            <span className="hidden md:inline-flex items-center gap-1.5 text-[#FACC15] font-semibold">
              <Star className="w-3.5 h-3.5 fill-[#FACC15]" />
              {settings.google_rating} Google ({settings.google_review_count})
            </span>
            <a
              href={waHref}
              target="_blank"
              rel="noreferrer"
              className="hidden sm:inline-flex items-center gap-1.5 text-emerald-300 hover:text-white font-medium transition-colors"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              WhatsApp
            </a>
            <a
              href={telHref}
              className="inline-flex items-center gap-1.5 font-semibold text-white hover:text-[#FACC15] transition-colors tabular-nums"
            >
              <Phone className="w-3.5 h-3.5 text-[#C8102E]" />
              {settings.phone_display}
            </a>
          </div>
        </div>
      </div>

      {/* Main Architectural Header */}
      <header
        className={`sticky top-0 z-40 transition-all duration-300 ${
          scrolled
            ? 'bg-white/95 backdrop-blur-md shadow-[0_8px_30px_rgba(6,17,51,0.08)] border-b border-slate-200'
            : 'bg-white border-b border-slate-200/80'
        }`}
        onMouseLeave={() => setOpenMenu(null)}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-[78px] flex items-center justify-between gap-6">
          <Link
            to="/"
            className="shrink-0 flex items-center focus:outline-none max-w-[190px] sm:max-w-none"
            aria-label="Novus Driving School Home"
          >
            <NovusLogo height={58} className="w-auto h-12 sm:h-14" />
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-7" aria-label="Primary Navigation">
            <NavLink to="/" end className={navLinkClass}>
              Home
            </NavLink>
            <NavLink to="/about" className={navLinkClass}>
              About
            </NavLink>

            {/* Driving Lessons Mega Menu */}
            <div className="relative" onMouseEnter={() => setOpenMenu('services')}>
              <Link
                to="/driving-lessons"
                className={`relative inline-flex items-center gap-1 py-2 text-[14px] font-medium transition-colors ${
                  pathname.startsWith('/driving-lessons')
                    ? 'text-[#061133] font-semibold after:absolute after:bottom-0 after:left-0 after:right-0 after:h-[2px] after:bg-[#C8102E]'
                    : 'text-slate-600 hover:text-[#061133]'
                }`}
              >
                Driving Lessons
                <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${openMenu === 'services' ? 'rotate-180 text-[#C8102E]' : ''}`} />
              </Link>
              {openMenu === 'services' && (
                <div className="absolute left-1/2 -translate-x-1/2 top-full pt-3 w-[640px]">
                  <div className="bg-white rounded-md shadow-[0_24px_60px_-12px_rgba(6,17,51,0.22)] border border-slate-200 overflow-hidden grid grid-cols-12">
                    <div className="col-span-8 p-5 grid grid-cols-2 gap-2">
                      {services.map((s) => (
                        <Link
                          key={s.slug}
                          to={`/driving-lessons/${s.slug}`}
                          className="p-3 rounded hover:bg-[#F5F4F0] transition-colors group"
                        >
                          <div className="text-[13.5px] font-bold text-[#061133] group-hover:text-[#C8102E] transition-colors">
                            {s.name}
                          </div>
                          <div className="text-xs text-slate-500 mt-0.5 line-clamp-1">{s.badge || s.summary}</div>
                        </Link>
                      ))}
                    </div>
                    <div className="col-span-4 bg-[#061133] text-white p-5 flex flex-col justify-between">
                      <div>
                        <div className="text-[10px] font-bold uppercase tracking-widest text-[#FACC15]">Dual Fleet</div>
                        <div className="font-display font-bold text-base mt-1 leading-snug">Manual or Automatic?</div>
                        <p className="text-xs text-slate-300 mt-2 leading-relaxed">
                          Learn in our Renault Captur manual or Vauxhall Corsa automatic.
                        </p>
                      </div>
                      <Link
                        to="/driving-lessons"
                        className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-white hover:text-[#FACC15]"
                      >
                        Compare All Options <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Areas We Cover Mega Menu */}
            <div className="relative" onMouseEnter={() => setOpenMenu('areas')}>
              <Link
                to="/areas-we-cover"
                className={`relative inline-flex items-center gap-1 py-2 text-[14px] font-medium transition-colors ${
                  pathname.startsWith('/areas-we-cover')
                    ? 'text-[#061133] font-semibold after:absolute after:bottom-0 after:left-0 after:right-0 after:h-[2px] after:bg-[#C8102E]'
                    : 'text-slate-600 hover:text-[#061133]'
                }`}
              >
                Areas We Cover
                <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${openMenu === 'areas' ? 'rotate-180 text-[#C8102E]' : ''}`} />
              </Link>
              {openMenu === 'areas' && (
                <div className="absolute left-1/2 -translate-x-1/2 top-full pt-3 w-[560px]">
                  <div className="bg-white rounded-md shadow-[0_24px_60px_-12px_rgba(6,17,51,0.22)] border border-slate-200 p-5">
                    <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-100">
                      <span className="text-[11px] font-bold uppercase tracking-widest text-[#C8102E]">
                        20 km Harrogate HG2 Coverage
                      </span>
                      <span className="text-xs font-semibold text-[#061133]">76 Verified Areas</span>
                    </div>
                    <div className="grid grid-cols-3 gap-1.5">
                      {featuredLocations.slice(0, 12).map((loc) => (
                        <Link
                          key={loc.slug}
                          to={`/areas-we-cover/${loc.slug}`}
                          className="px-2.5 py-2 rounded text-xs font-semibold text-slate-700 hover:bg-[#F5F4F0] hover:text-[#C8102E] flex items-center justify-between transition-colors"
                        >
                          <span className="truncate">{loc.name}</span>
                          <span className="text-[10px] text-slate-400 tabular-nums">{loc.distance_km.toFixed(0)}km</span>
                        </Link>
                      ))}
                    </div>
                    <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                      <Link
                        to="/areas-we-cover"
                        className="text-xs font-bold text-[#061133] hover:text-[#C8102E] inline-flex items-center gap-1.5"
                      >
                        Explore Interactive 20 km Map &amp; All 76 Areas <ArrowRight className="w-3.5 h-3.5" />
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

          {/* Desktop Action Buttons */}
          <div className="hidden lg:flex items-center gap-3">
            <Link
              to="/get-a-quote"
              className="px-4 py-2.5 rounded-sm border border-[#061133]/20 text-[13.5px] font-semibold text-[#061133] hover:border-[#061133] hover:bg-slate-50 transition-all"
            >
              Get a Quote
            </Link>
            <Link
              to="/book-lessons"
              className="px-5 py-2.5 rounded-sm bg-[#C8102E] hover:bg-[#A00C24] text-white text-[13.5px] font-semibold shadow-sm transition-all inline-flex items-center gap-1.5"
            >
              Book a Lesson <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* Mobile Controls */}
          <div className="flex lg:hidden items-center gap-2">
            <Link
              to="/book-lessons"
              className="px-3.5 py-2 rounded-sm bg-[#C8102E] text-white text-xs font-bold"
            >
              Book Now
            </Link>
            <button
              type="button"
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
              className="p-2 rounded-sm border border-slate-200 text-[#061133] hover:bg-slate-50"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Full-Height Drawer */}
        {mobileOpen && (
          <div className="lg:hidden bg-[#061133] text-white border-t border-white/10 px-5 py-6 space-y-5 max-h-[82vh] overflow-y-auto shadow-2xl">
            <div className="flex flex-col divide-y divide-white/10 text-[15px] font-semibold">
              <Link to="/" className="py-3 hover:text-[#FACC15]">Home</Link>
              <Link to="/about" className="py-3 hover:text-[#FACC15]">About Novus</Link>
              <div className="py-3 space-y-2">
                <Link to="/driving-lessons" className="block hover:text-[#FACC15]">Driving Lessons</Link>
                <div className="pl-3 border-l-2 border-[#C8102E] grid grid-cols-1 gap-1.5 text-sm font-normal text-slate-300">
                  {services.map((s) => (
                    <Link key={s.slug} to={`/driving-lessons/${s.slug}`} className="py-1 hover:text-white">
                      {s.name}
                    </Link>
                  ))}
                </div>
              </div>
              <Link to="/areas-we-cover" className="py-3 hover:text-[#FACC15]">Areas We Cover (76 Areas)</Link>
              <Link to="/reviews" className="py-3 hover:text-[#FACC15]">Student Reviews ({settings.google_rating}★)</Link>
              <Link to="/faqs" className="py-3 hover:text-[#FACC15]">FAQs</Link>
              <Link to="/contact" className="py-3 hover:text-[#FACC15]">Contact Us</Link>
              <Link to="/get-a-quote" className="py-3 hover:text-[#FACC15]">Get a Quote</Link>
            </div>
            <div className="grid grid-cols-1 gap-2.5 pt-2">
              <Link to="/book-lessons" className="w-full py-3.5 rounded-sm bg-[#C8102E] text-center font-bold text-white text-sm">
                Book Driving Lessons →
              </Link>
              <div className="grid grid-cols-2 gap-2.5">
                <a href={telHref} className="py-2.5 rounded-sm bg-white/10 text-center text-xs font-bold">
                  Call {settings.phone_display}
                </a>
                <a href={waHref} target="_blank" rel="noreferrer" className="py-2.5 rounded-sm bg-emerald-700 text-center text-xs font-bold">
                  WhatsApp
                </a>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Mobile Sticky Conversion Bar */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-[#03091F]/95 backdrop-blur-md border-t border-white/15 px-3 py-2 grid grid-cols-3 gap-2">
        <a
          href={telHref}
          className="flex items-center justify-center gap-1.5 py-2.5 rounded-sm bg-white/10 text-white text-xs font-bold"
        >
          <Phone className="w-3.5 h-3.5 text-[#FACC15]" /> Call
        </a>
        <a
          href={waHref}
          target="_blank"
          rel="noreferrer"
          className="flex items-center justify-center gap-1.5 py-2.5 rounded-sm bg-emerald-700 text-white text-xs font-bold"
        >
          <MessageCircle className="w-3.5 h-3.5" /> WhatsApp
        </a>
        <Link
          to="/book-lessons"
          className="flex items-center justify-center gap-1.5 py-2.5 rounded-sm bg-[#C8102E] text-white text-xs font-bold"
        >
          <CalendarCheck className="w-3.5 h-3.5" /> Book
        </Link>
      </div>
    </>
  );
}
