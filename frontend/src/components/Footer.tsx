import { Link } from 'react-router-dom';
import { Clock, ExternalLink, MapPin, MessageCircle, Phone, Star } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { NovusLogo } from './NovusLogo';

export function Footer() {
  const { settings, services, featuredLocations } = useSite();
  const telHref = `tel:${(settings.phone_international || '+447706900297').replace(/\s+/g, '')}`;
  const waHref = `https://wa.me/${(settings.whatsapp_number || '447706900297').replace(/[^0-9]/g, '')}`;

  return (
    <footer className="bg-[#03091F] text-slate-300 pb-20 lg:pb-0">
      {/* Top Crimson-Gold Accent Rule */}
      <div className="h-1 w-full bg-gradient-to-r from-[#C8102E] via-[#D4A017] to-[#061133]" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10">
          {/* Brand Column */}
          <div className="lg:col-span-4 space-y-5">
            <NovusLogo darkBg height={52} />
            <p className="text-sm text-slate-400 leading-relaxed max-w-sm">
              Qualified, patient manual and automatic driving tuition based on Leeds Road, Harrogate (HG2 8AY), preparing confident drivers across Harrogate, Knaresborough, and surrounding Yorkshire communities.
            </p>
            <div className="flex flex-wrap gap-2.5">
              <a
                href={settings.google_maps_url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-sm bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-[#FACC15] transition-colors"
              >
                <Star className="w-3.5 h-3.5 fill-[#FACC15]" />
                {settings.google_rating} Google ({settings.google_review_count} Reviews)
              </a>
              <a
                href={settings.facebook_url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-sm bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-medium text-slate-200 transition-colors"
              >
                Facebook <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>

          {/* Driving Lessons */}
          <div className="lg:col-span-2">
            <h3 className="text-white font-display font-bold text-xs uppercase tracking-[0.16em] mb-5">Driving Lessons</h3>
            <ul className="space-y-2.5 text-sm text-slate-400">
              <li>
                <Link to="/driving-lessons" className="hover:text-white transition-colors">
                  All Lesson Options
                </Link>
              </li>
              {services.map((s) => (
                <li key={s.slug}>
                  <Link to={`/driving-lessons/${s.slug}`} className="hover:text-white transition-colors">
                    {s.short_title || s.name}
                  </Link>
                </li>
              ))}
              <li>
                <Link to="/book-lessons" className="text-[#FACC15] hover:text-white font-semibold transition-colors">
                  Book a Lesson →
                </Link>
              </li>
            </ul>
          </div>

          {/* Verified Local Coverage */}
          <div className="lg:col-span-3">
            <h3 className="text-white font-display font-bold text-xs uppercase tracking-[0.16em] mb-5">Areas We Cover</h3>
            <ul className="grid grid-cols-2 gap-x-3 gap-y-2 text-sm text-slate-400">
              {featuredLocations.slice(0, 12).map((loc) => (
                <li key={loc.slug}>
                  <Link to={`/areas-we-cover/${loc.slug}`} className="hover:text-white transition-colors">
                    {loc.name}
                  </Link>
                </li>
              ))}
            </ul>
            <Link to="/areas-we-cover" className="inline-block mt-4 text-xs font-bold text-white hover:text-[#FACC15] transition-colors">
              Explore All 76 Covered Areas →
            </Link>
          </div>

          {/* Contact & Hours */}
          <div className="lg:col-span-3 space-y-3 text-sm text-slate-400">
            <h3 className="text-white font-display font-bold text-xs uppercase tracking-[0.16em] mb-5">Harrogate Base &amp; Hours</h3>
            <div className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-[#C8102E] shrink-0 mt-0.5" />
              <span className="text-slate-200">{settings.address_line}</span>
            </div>
            <div className="flex items-center gap-2.5">
              <Phone className="w-4 h-4 text-[#C8102E] shrink-0" />
              <a href={telHref} className="font-semibold text-white hover:text-[#FACC15] tabular-nums">
                {settings.phone_international}
              </a>
            </div>
            <div className="flex items-center gap-2.5">
              <MessageCircle className="w-4 h-4 text-emerald-400 shrink-0" />
              <a href={waHref} target="_blank" rel="noreferrer" className="hover:text-white transition-colors">
                WhatsApp {settings.phone_display}
              </a>
            </div>
            <div className="pt-3 mt-3 border-t border-white/10 text-xs space-y-1.5">
              <div className="flex items-center gap-1.5 text-slate-200 font-semibold mb-1.5">
                <Clock className="w-3.5 h-3.5 text-[#FACC15]" /> Operating Hours
              </div>
              <div className="flex justify-between"><span>Mon – Wed</span><span className="tabular-nums text-slate-300">{settings.hours_monday}</span></div>
              <div className="flex justify-between"><span>Thursday</span><span className="tabular-nums text-slate-300">{settings.hours_thursday}</span></div>
              <div className="flex justify-between"><span>Friday</span><span className="tabular-nums text-slate-300">{settings.hours_friday}</span></div>
              <div className="flex justify-between"><span>Saturday</span><span className="tabular-nums text-slate-300">{settings.hours_saturday}</span></div>
              <div className="flex justify-between"><span>Sunday</span><span className="text-slate-500">{settings.hours_sunday}</span></div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Legal Bar */}
      <div className="border-t border-white/10 bg-[#020617]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <div>
            © {new Date().getFullYear()} {settings.business_name}. All rights reserved. Leeds Rd, Harrogate HG2 8AY.
          </div>
          <div className="flex flex-wrap items-center gap-5">
            <Link to="/privacy-policy" className="hover:text-slate-200 transition-colors">Privacy Policy</Link>
            <Link to="/terms-and-conditions" className="hover:text-slate-200 transition-colors">Terms &amp; Conditions</Link>
            <Link to="/cookie-policy" className="hover:text-slate-200 transition-colors">Cookie Policy</Link>
            <a href="/sitemap.xml" className="hover:text-slate-200 transition-colors">Sitemap</a>
            <Link to="/admin/login" className="hover:text-slate-300 transition-colors">Admin</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
