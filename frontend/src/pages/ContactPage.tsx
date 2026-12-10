import { Clock, ExternalLink, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { SEOHead } from '../components/SEOHead';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { ContactForm } from '../components/ContactForm';

export function ContactPage() {
  const { settings } = useSite();
  const telHref = `tel:${(settings.phone_international || '+447706900297').replace(/\s+/g, '')}`;
  const waHref = `https://wa.me/${(settings.whatsapp_number || '447706900297').replace(/[^0-9]/g, '')}`;

  const breadcrumbs = [
    { name: 'Home', path: '/' },
    { name: 'Contact Us', path: '/contact' },
  ];

  const hours = [
    ['Monday', settings.hours_monday],
    ['Tuesday', settings.hours_tuesday],
    ['Wednesday', settings.hours_wednesday],
    ['Thursday', settings.hours_thursday],
    ['Friday', settings.hours_friday],
    ['Saturday', settings.hours_saturday],
    ['Sunday', settings.hours_sunday],
  ];

  return (
    <>
      <SEOHead
        title="Contact Novus Driving School | Leeds Rd, Harrogate HG2 8AY | 07706 900297"
        description="Get in touch with Novus Driving School on Leeds Rd, Harrogate HG2 8AY. Call or WhatsApp +44 7706 900297 or submit an online enquiry Mon–Sat."
        canonicalPath="/contact"
        breadcrumbs={breadcrumbs}
      />
      <Breadcrumbs items={breadcrumbs} />

      {/* Clean Asymmetric Split Contact Section */}
      <section className="py-16 lg:py-20 bg-[#F5F4F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="max-w-2xl space-y-3">
            <span className="eyebrow">Direct Communication</span>
            <h1 className="font-display text-4xl sm:text-5xl font-bold text-[#061133]">
              Contact Novus Driving School
            </h1>
            <p className="text-slate-600 text-base">
              Questions about manual or automatic tuition, pickup areas around Harrogate &amp; Knaresborough, or lesson rates? Send an enquiry or contact us directly.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Deep Navy Directory & Hours */}
            <div className="lg:col-span-5 space-y-6">
              <div className="bg-[#061133] text-white p-8 rounded-sm border-t-4 border-[#FACC15] space-y-6">
                <h2 className="font-display text-xl font-bold">Harrogate Headquarters</h2>
                <div className="space-y-4 text-sm">
                  <div className="flex items-start gap-3">
                    <MapPin className="w-5 h-5 text-[#FACC15] shrink-0 mt-0.5" />
                    <div>
                      <div className="font-bold text-white">Verified Address</div>
                      <div className="text-slate-300">{settings.address_line}</div>
                      <div className="text-xs text-slate-400 mt-0.5">Plus Code: {settings.plus_code}</div>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Phone className="w-5 h-5 text-[#C8102E] shrink-0 mt-0.5" />
                    <div>
                      <div className="font-bold text-white">Telephone</div>
                      <a href={telHref} className="text-[#FACC15] font-bold hover:underline tabular-nums">
                        {settings.phone_international}
                      </a>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <MessageCircle className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                    <div>
                      <div className="font-bold text-white">WhatsApp</div>
                      <a href={waHref} target="_blank" rel="noreferrer" className="text-emerald-300 font-semibold hover:underline">
                        Message {settings.phone_display} on WhatsApp →
                      </a>
                    </div>
                  </div>
                  {settings.email && (
                    <div className="flex items-start gap-3">
                      <Mail className="w-5 h-5 text-[#FACC15] shrink-0 mt-0.5" />
                      <div>
                        <div className="font-bold text-white">Email</div>
                        <a href={`mailto:${settings.email}`} className="text-slate-300 hover:text-white break-all">
                          {settings.email}
                        </a>
                      </div>
                    </div>
                  )}
                </div>

                <div className="pt-5 border-t border-white/10 flex flex-wrap gap-3 text-xs">
                  <a
                    href={settings.google_maps_url}
                    target="_blank"
                    rel="noreferrer"
                    className="px-4 py-2 rounded-sm bg-white/10 hover:bg-white/20 font-bold inline-flex items-center gap-1.5"
                  >
                    Google Maps <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                  <a
                    href={settings.facebook_url}
                    target="_blank"
                    rel="noreferrer"
                    className="px-4 py-2 rounded-sm bg-white/10 hover:bg-white/20 font-bold inline-flex items-center gap-1.5"
                  >
                    Facebook <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>

              <div className="bg-white border border-[#E3E6EC] rounded-sm p-7 space-y-4">
                <h2 className="font-display text-lg font-bold text-[#061133] flex items-center gap-2">
                  <Clock className="w-5 h-5 text-[#C8102E]" /> Operating Hours
                </h2>
                <dl className="divide-y divide-slate-100 text-sm">
                  {hours.map(([day, val]) => (
                    <div key={day} className="py-2.5 flex justify-between">
                      <dt className="font-semibold text-slate-700">{day}</dt>
                      <dd className={`tabular-nums font-medium ${val === 'Closed' ? 'text-slate-400' : 'text-[#061133]'}`}>
                        {val}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>

            {/* Right Crisp Architectural Contact Form */}
            <div className="lg:col-span-7 bg-white border border-[#E3E6EC] border-t-4 border-t-[#C8102E] rounded-sm p-7 sm:p-10 shadow-sm">
              <h2 className="font-display text-2xl font-bold text-[#061133] mb-1">Send an Online Enquiry</h2>
              <p className="text-sm text-slate-500 mb-7">
                Complete the form below and your message will be saved directly to our instructor inbox.
              </p>
              <ContactForm sourcePage="/contact" />
            </div>
          </div>

          {/* Full-Width Harrogate Map Band */}
          <div className="bg-white border border-[#E3E6EC] rounded-sm overflow-hidden shadow-xs">
            <iframe
              title="Novus Driving School Harrogate HG2 8AY Map"
              src="https://www.openstreetmap.org/export/embed.html?bbox=-1.565%2C53.968%2C-1.505%2C53.996&layer=mapnik&marker=53.9820173%2C-1.5358488"
              className="w-full h-72 border-0"
              loading="lazy"
            />
            <div className="px-6 py-3.5 bg-[#061133] text-slate-200 text-xs flex flex-wrap items-center justify-between gap-2">
              <span>Leeds Rd, Harrogate HG2 8AY (53.9820° N, 1.5358° W)</span>
              <a href={settings.google_maps_url} target="_blank" rel="noreferrer" className="font-bold text-[#FACC15] hover:underline">
                Open Directions in Google Maps →
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
