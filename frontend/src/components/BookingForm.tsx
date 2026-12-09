import React, { useState } from 'react';
import { AlertCircle, CalendarCheck, CheckCircle2, Info } from 'lucide-react';
import { apiRequest, ApiError } from '../api/client';
import { useSite } from '../context/SiteContext';

interface BookingFormProps {
  defaultLessonType?: string;
  defaultPickup?: string;
  sourcePage?: string;
}

export function BookingForm({
  defaultLessonType = '',
  defaultPickup = '',
  sourcePage = '/book-lessons',
}: BookingFormProps) {
  const { services } = useSite();
  const [form, setForm] = useState({
    full_name: '',
    phone: '',
    email: '',
    lesson_type: defaultLessonType || 'Manual Driving Lessons',
    preferred_date: '',
    preferred_time: 'Flexible (Mon–Sat)',
    pickup_location: defaultPickup,
    additional_info: '',
    website_hp: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [success, setSuccess] = useState<{ ref: string; message: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setFieldErrors({});
    setSubmitting(true);
    try {
      const res = await apiRequest<{ success: boolean; reference_code: string; message: string }>(
        '/api/booking-requests',
        {
          method: 'POST',
          body: JSON.stringify({ ...form, source_page: sourcePage }),
        }
      );
      setSuccess({ ref: res.reference_code, message: res.message });
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
        if (err.fieldErrors) setFieldErrors(err.fieldErrors);
      } else {
        setError('Could not submit booking request. Please call or WhatsApp 07706 900297.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (success) {
    return (
      <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-7 text-emerald-950 space-y-4">
        <div className="flex items-center gap-2.5">
          <CheckCircle2 className="w-7 h-7 text-emerald-600" />
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-emerald-700">Request Reference: {success.ref}</div>
            <h3 className="text-xl font-extrabold text-[#020A2E]">Booking Request Submitted</h3>
          </div>
        </div>
        <p className="text-sm text-emerald-900 leading-relaxed">{success.message}</p>
        <button
          type="button"
          onClick={() => {
            setSuccess(null);
            setForm({
              full_name: '',
              phone: '',
              email: '',
              lesson_type: defaultLessonType || 'Manual Driving Lessons',
              preferred_date: '',
              preferred_time: 'Flexible (Mon–Sat)',
              pickup_location: defaultPickup,
              additional_info: '',
              website_hp: '',
            });
          }}
          className="px-4 py-2 rounded-lg bg-[#020A2E] text-white text-xs font-bold"
        >
          Submit Another Request
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <div className="hidden" aria-hidden="true">
        <label htmlFor="booking-website-hp">Website</label>
        <input
          id="booking-website-hp"
          tabIndex={-1}
          autoComplete="off"
          value={form.website_hp}
          onChange={(e) => setForm({ ...form, website_hp: e.target.value })}
        />
      </div>

      <div className="rounded-xl bg-blue-50 border border-blue-200/80 px-4 py-3 text-xs text-blue-950 flex items-start gap-2.5">
        <Info className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" />
        <span>
          <strong>Booking Request Only:</strong> Submitting this form requests availability — your driving lesson is confirmed once Johnny checks the diary and replies directly.
        </span>
      </div>

      {error && (
        <div className="rounded-xl bg-red-50 border border-red-200 p-3.5 text-sm text-red-800 flex items-start gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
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
          <label className="block text-xs font-bold text-[#020A2E] mb-1.5">Phone / WhatsApp Number *</label>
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
          <label className="block text-xs font-bold text-[#020A2E] mb-1.5">Preferred Lesson Type *</label>
          <select
            required
            value={form.lesson_type}
            onChange={(e) => setForm({ ...form, lesson_type: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#BB0F0D]/25 focus:border-[#BB0F0D]"
          >
            {services.length > 0 ? (
              services.map((s) => (
                <option key={s.slug} value={s.name}>
                  {s.name}
                </option>
              ))
            ) : (
              <>
                <option value="Manual Driving Lessons">Manual Driving Lessons</option>
                <option value="Automatic Driving Lessons">Automatic Driving Lessons</option>
                <option value="Beginner Driving Lessons">Beginner Driving Lessons</option>
                <option value="Refresher Driving Lessons">Refresher Driving Lessons</option>
              </>
            )}
          </select>
          {fieldErrors.lesson_type && <p className="text-xs text-red-600 mt-1">{fieldErrors.lesson_type[0]}</p>}
        </div>

        <div>
          <label className="block text-xs font-bold text-[#020A2E] mb-1.5">Preferred Start Date</label>
          <input
            type="date"
            value={form.preferred_date}
            onChange={(e) => setForm({ ...form, preferred_date: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#BB0F0D]/25 focus:border-[#BB0F0D]"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-[#020A2E] mb-1.5">Preferred Time of Day</label>
          <select
            value={form.preferred_time}
            onChange={(e) => setForm({ ...form, preferred_time: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#BB0F0D]/25 focus:border-[#BB0F0D]"
          >
            <option value="Flexible (Mon–Sat)">Flexible (Mon–Sat)</option>
            <option value="Morning (9:30 AM – 12:30 PM)">Morning (9:30 AM – 12:30 PM)</option>
            <option value="Afternoon (12:30 PM – 5:00 PM)">Afternoon (12:30 PM – 5:00 PM)</option>
            <option value="Early Evening (Mon–Thu until 6:30/7:00 PM)">Early Evening (Mon–Thu)</option>
            <option value="Saturday Morning (9:00 AM – 12:30 PM)">Saturday Morning (9:00 AM – 12:30 PM)</option>
          </select>
        </div>

        <div className="sm:col-span-2">
          <label className="block text-xs font-bold text-[#020A2E] mb-1.5">Pickup Location &amp; Postcode *</label>
          <input
            type="text"
            required
            placeholder="e.g. Oatlands, Harrogate HG2 8AY or Knaresborough HG5"
            value={form.pickup_location}
            onChange={(e) => setForm({ ...form, pickup_location: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#BB0F0D]/25 focus:border-[#BB0F0D]"
          />
          {fieldErrors.pickup_location && (
            <p className="text-xs text-red-600 mt-1">{fieldErrors.pickup_location[0]}</p>
          )}
        </div>

        <div className="sm:col-span-2">
          <label className="block text-xs font-bold text-[#020A2E] mb-1.5">
            Additional Information (Previous experience, provisional licence, test date)
          </label>
          <textarea
            rows={3}
            placeholder="Let us know if you are a complete beginner, have previous hours, or are preparing for Knaresborough Driving Test Centre..."
            value={form.additional_info}
            onChange={(e) => setForm({ ...form, additional_info: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#BB0F0D]/25 focus:border-[#BB0F0D]"
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="w-full py-3.5 px-6 rounded-xl bg-[#BB0F0D] hover:bg-[#960B0A] disabled:opacity-60 text-white font-bold text-sm inline-flex items-center justify-center gap-2 shadow-sm transition-all cursor-pointer"
      >
        <CalendarCheck className="w-4 h-4" />
        {submitting ? 'Submitting Booking Request...' : 'Submit Lesson Booking Request'}
      </button>
    </form>
  );
}
