import React, { useState } from 'react';
import { CheckCircle2, AlertCircle, Send } from 'lucide-react';
import { apiRequest, ApiError } from '../api/client';
import { useSite } from '../context/SiteContext';

interface ContactFormProps {
  defaultService?: string;
  defaultLocation?: string;
  sourcePage?: string;
  compact?: boolean;
}

export function ContactForm({
  defaultService = '',
  defaultLocation = '',
  sourcePage = '/contact',
  compact = false,
}: ContactFormProps) {
  const { services } = useSite();
  const [form, setForm] = useState({
    full_name: '',
    email: '',
    phone: '',
    interested_service: defaultService,
    location: defaultLocation,
    message: '',
    website_hp: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [successMsg, setSuccessMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setFieldErrors({});
    setSubmitting(true);
    try {
      const res = await apiRequest<{ success: boolean; message: string }>('/api/enquiries', {
        method: 'POST',
        body: JSON.stringify({ ...form, source_page: sourcePage }),
      });
      setSuccessMsg(res.message);
      setForm({
        full_name: '',
        email: '',
        phone: '',
        interested_service: defaultService,
        location: defaultLocation,
        message: '',
        website_hp: '',
      });
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
        if (err.fieldErrors) setFieldErrors(err.fieldErrors);
      } else {
        setError('Unable to send enquiry right now. Please try again or call 07706 900297.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (successMsg) {
    return (
      <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-6 text-emerald-900 space-y-3">
        <div className="flex items-center gap-2 font-bold text-lg">
          <CheckCircle2 className="w-6 h-6 text-emerald-600" /> Enquiry Sent Successfully
        </div>
        <p className="text-sm leading-relaxed">{successMsg}</p>
        <button
          type="button"
          onClick={() => setSuccessMsg('')}
          className="text-xs font-bold text-emerald-800 underline hover:no-underline"
        >
          Send another message
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      {/* Hidden Honeypot Anti-Spam Field */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor="contact-website-hp">Website</label>
        <input
          id="contact-website-hp"
          tabIndex={-1}
          autoComplete="off"
          value={form.website_hp}
          onChange={(e) => setForm({ ...form, website_hp: e.target.value })}
        />
      </div>

      {error && (
        <div className="rounded-xl bg-red-50 border border-red-200 p-3.5 text-sm text-red-800 flex items-start gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      <div className={`grid grid-cols-1 ${compact ? '' : 'sm:grid-cols-2'} gap-4`}>
        <div className={compact ? '' : 'sm:col-span-2'}>
          <label className="block text-xs font-bold text-[#020A2E] mb-1.5">Full Name *</label>
          <input
            type="text"
            required
            placeholder="Your full name"
            value={form.full_name}
            onChange={(e) => setForm({ ...form, full_name: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#BB0F0D]/25 focus:border-[#BB0F0D]"
          />
          {fieldErrors.full_name && <p className="text-xs text-red-600 mt-1">{fieldErrors.full_name[0]}</p>}
        </div>

        <div>
          <label className="block text-xs font-bold text-[#020A2E] mb-1.5">Email Address *</label>
          <input
            type="email"
            required
            placeholder="you@example.co.uk"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#BB0F0D]/25 focus:border-[#BB0F0D]"
          />
          {fieldErrors.email && <p className="text-xs text-red-600 mt-1">{fieldErrors.email[0]}</p>}
        </div>

        <div>
          <label className="block text-xs font-bold text-[#020A2E] mb-1.5">Phone / WhatsApp *</label>
          <input
            type="tel"
            required
            placeholder="07700 900000"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#BB0F0D]/25 focus:border-[#BB0F0D]"
          />
          {fieldErrors.phone && <p className="text-xs text-red-600 mt-1">{fieldErrors.phone[0]}</p>}
        </div>

        <div>
          <label className="block text-xs font-bold text-[#020A2E] mb-1.5">Interested Service</label>
          <select
            value={form.interested_service}
            onChange={(e) => setForm({ ...form, interested_service: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#BB0F0D]/25 focus:border-[#BB0F0D]"
          >
            <option value="">Select a lesson type...</option>
            {services.map((s) => (
              <option key={s.slug} value={s.name}>
                {s.name}
              </option>
            ))}
            <option value="General Enquiry">General Enquiry</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-bold text-[#020A2E] mb-1.5">Your Town / Postcode</label>
          <input
            type="text"
            placeholder="e.g. Harrogate HG2 or Knaresborough HG5"
            value={form.location}
            onChange={(e) => setForm({ ...form, location: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#BB0F0D]/25 focus:border-[#BB0F0D]"
          />
        </div>

        <div className={compact ? '' : 'sm:col-span-2'}>
          <label className="block text-xs font-bold text-[#020A2E] mb-1.5">Message *</label>
          <textarea
            rows={compact ? 3 : 4}
            required
            placeholder="Tell us about your driving experience, preferred days, or any questions..."
            value={form.message}
            onChange={(e) => setForm({ ...form, message: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#BB0F0D]/25 focus:border-[#BB0F0D]"
          />
          {fieldErrors.message && <p className="text-xs text-red-600 mt-1">{fieldErrors.message[0]}</p>}
        </div>
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="w-full py-3.5 px-5 rounded-xl bg-[#BB0F0D] hover:bg-[#960B0A] disabled:opacity-60 text-white font-bold text-sm inline-flex items-center justify-center gap-2 shadow-sm transition-all cursor-pointer"
      >
        <Send className="w-4 h-4" />
        {submitting ? 'Sending Enquiry...' : 'Send Enquiry'}
      </button>
    </form>
  );
}
