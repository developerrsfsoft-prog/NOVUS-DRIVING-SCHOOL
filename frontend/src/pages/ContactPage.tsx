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

      <section className="bg-[#020A2E] text-white py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3">
          <span className="text-xs font-extrabold uppercase tracking-widest text-[#FCA5A5]">Get In Touch</span>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold">Contact Novus Driving School</h1>
          <p className="text-slate-300 text-base max-w-2xl">
            Questions about manual or automatic lessons, pickup availability around Harrogate &amp; Knaresborough, or current rates? Message us below or call directly.
          </p>
        </div>
      </section>

      <section className="py-14 bg-[#F7F8FA]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Contact Info & Hours */}
          <div className="lg:col-span-5 space-y-6">
            <div className="rounded-2xl bg-[#020A2E] text-white p-7 space-y-5">
              <h2 className="text-xl font-extrabold">Verified Contact Information</h2>
              <div className="space-y-4 text-sm">
                <div className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-[#F87171] shrink-0 mt-0.5" />
                  <div>
                    <div className="font-bold text-white">Business Location</div>
                    <div className="text-slate-300">{settings.address_line}</div>
                    <div className="text-xs text-slate-400 mt-0.5">Plus Code: {settings.plus_code}</div>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Phone className="w-5 h-5 text-[#F87171] shrink-0 mt-0.5" />
                  <div>
                    <div className="font-bold text-white">Telephone</div>
                    <a href={telHref} className="text-amber-300 font-bold hover:underline tabular-nums">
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
                    <Mail className="w-5 h-5 text-[#F87171] shrink-0 mt-0.5" />
                    <div>
                      <div className="font-bold text-white">Email</div>
                      <a href={`mailto:${settings.email}`} className="text-slate-300 hover:text-white break-all">
                        {settings.email}
                      </a>
                    </div>
                  </div>
                )}
              </div>
              <div className="pt-4 border-t border-white/10 flex flex-wrap gap-3 text-xs">
                <a
                  href={settings.google_maps_url}
                  target="_blank"
                  rel="noreferrer"
                  className="px-3.5 py-2 rounded-lg bg-white/10 hover:bg-white/15 font-bold inline-flex items-center gap-1.5"
                >
                  Open in Google Maps <ExternalLink className="w-3.5 h-3.5" />
                </a>
                <a
                  href={settings.facebook_url}
                  target="_blank"
                  rel="noreferrer"
                  className="px-3.5 py-2 rounded-lg bg-white/10 hover:bg-white/15 font-bold inline-flex items-center gap-1.5"
                >
                  Facebook Page <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>

            <div className="rounded-2xl bg-white border border-slate-200 p-7 space-y-4">
              <h2 className="text-lg font-extrabold text-[#020A2E] flex items-center gap-2">
                <Clock className="w-5 h-5 text-[#BB0F0D]" /> Operating Hours
              </h2>
              <dl className="divide-y divide-slate-100 text-sm">
                {hours.map(([day, val]) => (
                  <div key={day} className="py-2.5 flex justify-between">
                    <dt className="font-semibold text-slate-700">{day}</dt>
                    <dd className={`tabular-nums font-medium ${val === 'Closed' ? 'text-slate-400' : 'text-[#020A2E]'}`}>
                      {val}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>

          {/* Contact Enquiry Form + Location Map Card */}
          <div className="lg:col-span-7 space-y-6">
            <div className="rounded-2xl bg-white border border-slate-200 p-7 sm:p-8 shadow-xs">
              <h2 className="text-2xl font-extrabold text-[#020A2E] mb-1">Send an Online Enquiry</h2>
              <p className="text-sm text-slate-600 mb-6">
                Fill in the form below and we will get back to you promptly during operating hours.
              </p>
              <ContactForm sourcePage="/contact" />
            </div>

            <div className="rounded-2xl bg-white border border-slate-200 overflow-hidden shadow-xs">
              <iframe
                title="Novus Driving School Harrogate HG2 8AY Map"
                src="https://www.openstreetmap.org/export/embed.html?bbox=-1.565%2C53.968%2C-1.505%2C53.996&layer=mapnik&marker=53.9820173%2C-1.5358488"
                className="w-full h-64 border-0"
                loading="lazy"
              />
              <div className="px-5 py-3 bg-[#F7F8FA] text-xs text-slate-600 flex items-center justify-between">
                <span>Leeds Rd, Harrogate HG2 8AY (53.9820° N, 1.5358° W)</span>
                <a href={settings.google_maps_url} target="_blank" rel="noreferrer" className="font-bold text-[#BB0F0D] hover:underline">
                  Get Directions →
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
