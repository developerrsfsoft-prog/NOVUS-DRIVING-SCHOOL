import { Link } from 'react-router-dom';
import { Clock, ExternalLink, MapPin, MessageCircle, Phone, Star } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { NovusLogo } from './NovusLogo';

export function Footer() {
  const { settings, services, featuredLocations } = useSite();
  const telHref = `tel:${(settings.phone_international || '+447706900297').replace(/\s+/g, '')}`;
  const waHref = `https://wa.me/${(settings.whatsapp_number || '447706900297').replace(/[^0-9]/g, '')}`;

  return (
    <footer className="bg-[#020A2E] text-slate-300 pb-20 lg:pb-0">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Column 1: Brand & Trust */}
          <div className="space-y-4">
            <NovusLogo darkBg height={42} />
            <p className="text-sm text-slate-300 leading-relaxed">
              Qualified and experienced driving school in the Harrogate and Knaresborough area, offering manual and automatic driving lessons from new learners to refresher tuition.
            </p>
            <div className="flex flex-wrap gap-2">
              <a
                href={settings.google_maps_url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/15 text-xs font-bold text-amber-300 transition-colors"
              >
                <Star className="w-3.5 h-3.5 fill-amber-300" />
                {settings.google_rating} Google ({settings.google_review_count})
              </a>
              <a
                href={settings.facebook_url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/15 text-xs font-semibold text-white transition-colors"
              >
                Facebook <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>

          {/* Column 2: Driving Lessons */}
          <div>
            <h3 className="text-white font-bold text-sm uppercase tracking-wider mb-4">Driving Lessons</h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/driving-lessons" className="hover:text-white transition-colors">
                  All Driving Lessons
                </Link>
              </li>
              {services.map((s) => (
                <li key={s.slug}>
                  <Link to={`/driving-lessons/${s.slug}`} className="hover:text-white transition-colors">
                    {s.name}
                  </Link>
                </li>
              ))}
              <li>
                <Link to="/book-lessons" className="text-[#FCA5A5] hover:text-white font-semibold transition-colors">
                  Book Lessons / Get a Quote →
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Verified Local Coverage */}
          <div>
            <h3 className="text-white font-bold text-sm uppercase tracking-wider mb-4">Areas We Cover (20 km)</h3>
            <ul className="grid grid-cols-2 gap-x-3 gap-y-2 text-sm">
              {featuredLocations.slice(0, 12).map((loc) => (
                <li key={loc.slug}>
                  <Link to={`/areas-we-cover/${loc.slug}`} className="hover:text-white transition-colors">
                    {loc.name}
                  </Link>
                </li>
              ))}
            </ul>
            <Link to="/areas-we-cover" className="inline-block mt-3 text-xs font-bold text-[#FCA5A5] hover:text-white">
              View All Covered Communities →
            </Link>
          </div>

          {/* Column 4: Verified NAP & Hours */}
          <div className="space-y-3 text-sm">
            <h3 className="text-white font-bold text-sm uppercase tracking-wider mb-4">Contact &amp; Hours</h3>
            <div className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-[#F87171] shrink-0 mt-0.5" />
              <span>{settings.address_line}</span>
            </div>
            <div className="flex items-center gap-2.5">
              <Phone className="w-4 h-4 text-[#F87171] shrink-0" />
              <a href={telHref} className="font-semibold text-white hover:text-amber-300 tabular-nums">
                {settings.phone_international}
              </a>
            </div>
            <div className="flex items-center gap-2.5">
              <MessageCircle className="w-4 h-4 text-emerald-400 shrink-0" />
              <a href={waHref} target="_blank" rel="noreferrer" className="hover:text-white">
                WhatsApp {settings.phone_display}
              </a>
            </div>
            <div className="pt-2 border-t border-white/10 text-xs text-slate-400 space-y-1">
              <div className="flex items-center gap-1.5 text-slate-200 font-semibold mb-1">
                <Clock className="w-3.5 h-3.5 text-[#F87171]" /> Operating Hours
              </div>
              <div className="flex justify-between"><span>Mon – Wed</span><span className="tabular-nums">{settings.hours_monday}</span></div>
              <div className="flex justify-between"><span>Thursday</span><span className="tabular-nums">{settings.hours_thursday}</span></div>
              <div className="flex justify-between"><span>Friday</span><span className="tabular-nums">{settings.hours_friday}</span></div>
              <div className="flex justify-between"><span>Saturday</span><span className="tabular-nums">{settings.hours_saturday}</span></div>
              <div className="flex justify-between"><span>Sunday</span><span>{settings.hours_sunday}</span></div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Legal Bar */}
      <div className="border-t border-white/10 bg-[#01061E]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400">
          <div>
            © {new Date().getFullYear()} {settings.business_name}. All rights reserved. Operated from Harrogate HG2 8AY.
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <Link to="/privacy-policy" className="hover:text-white">Privacy Policy</Link>
            <Link to="/terms-and-conditions" className="hover:text-white">Terms &amp; Conditions</Link>
            <Link to="/cookie-policy" className="hover:text-white">Cookie Policy</Link>
            <a href="/sitemap.xml" className="hover:text-white">XML Sitemap</a>
            <Link to="/admin/login" className="text-slate-500 hover:text-slate-300">Admin</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
