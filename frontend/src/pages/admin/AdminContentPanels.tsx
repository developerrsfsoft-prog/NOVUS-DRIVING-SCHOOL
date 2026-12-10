import React, { useEffect, useState } from 'react';
import { Copy, Edit3, Eye, Plus, Save, Star, Trash2, Upload, X } from 'lucide-react';
import { apiRequest } from '../../api/client';
import type { DetailPayload } from '../../components/admin/DetailDrawer';
import type { FaqItem, PageRecord, ReviewItem, ServiceItem } from '../../types';

// ================= SERVICES MANAGER =================
export function AdminServicesPanel({
  onChanged,
  onViewDetail,
}: {
  onChanged: () => void;
  onViewDetail: (detail: DetailPayload) => void;
}) {
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [editing, setEditing] = useState<Partial<ServiceItem> | null>(null);
  const [msg, setMsg] = useState('');

  const load = () => apiRequest<ServiceItem[]>('/api/admin/services').then(setServices);
  useEffect(() => { load().catch(() => {}); }, []);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    if (editing.id) {
      await apiRequest(`/api/admin/services/${editing.id}`, { method: 'PUT', body: JSON.stringify(editing) });
      setMsg('Service updated.');
    } else {
      await apiRequest('/api/admin/services', { method: 'POST', body: JSON.stringify(editing) });
      setMsg('Service created.');
    }
    setEditing(null);
    await load();
    onChanged();
  };

  const togglePub = async (s: ServiceItem) => {
    await apiRequest(`/api/admin/services/${s.id}`, { method: 'PUT', body: JSON.stringify({ is_published: !s.is_published }) });
    await load();
    onChanged();
  };

  const remove = async (s: ServiceItem) => {
    if (!window.confirm(`Delete service "${s.name}"?`)) return;
    await apiRequest(`/api/admin/services/${s.id}`, { method: 'DELETE' });
    await load();
    onChanged();
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-extrabold text-[#020A2E]">Services Manager</h2>
          <p className="text-xs text-slate-500">Add, edit, publish/unpublish driving lesson services and SEO metadata.</p>
        </div>
        <button
          type="button"
          onClick={() =>
            setEditing({
              name: '',
              short_title: '',
              category: 'Driving Lessons',
              badge: '',
              summary: '',
              description: '',
              vehicle_info: '',
              price_note: 'Enquire for current rates',
              image_url: '/images/hero-harrogate-driving.jpg',
              seo_title: '',
              meta_description: '',
              is_published: 1,
            })
          }
          className="px-4 py-2.5 rounded-xl bg-[#BB0F0D] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Add Service
        </button>
      </div>
      {msg && <div className="p-3 rounded-xl bg-emerald-50 text-emerald-800 text-xs font-bold">{msg}</div>}

      {editing && (
        <form onSubmit={save} className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3 text-xs">
          <div className="flex justify-between items-center">
            <h3 className="font-extrabold text-sm text-[#020A2E]">{editing.id ? `Edit ${editing.name}` : 'New Driving Lesson Service'}</h3>
            <button type="button" onClick={() => setEditing(null)}><X className="w-4 h-4" /></button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input required placeholder="Service Name" value={editing.name || ''} onChange={(e) => setEditing({ ...editing, name: e.target.value })} className="px-3 py-2 rounded-lg border border-slate-300" />
            <input placeholder="URL Slug (auto if blank)" value={editing.slug || ''} onChange={(e) => setEditing({ ...editing, slug: e.target.value })} className="px-3 py-2 rounded-lg border border-slate-300" />
            <input placeholder="Badge (e.g. Renault Captur · Manual)" value={editing.badge || ''} onChange={(e) => setEditing({ ...editing, badge: e.target.value })} className="px-3 py-2 rounded-lg border border-slate-300" />
            <input placeholder="Image URL (/uploads/...)" value={editing.image_url || ''} onChange={(e) => setEditing({ ...editing, image_url: e.target.value })} className="px-3 py-2 rounded-lg border border-slate-300" />
            <input placeholder="SEO Title" value={editing.seo_title || ''} onChange={(e) => setEditing({ ...editing, seo_title: e.target.value })} className="px-3 py-2 rounded-lg border border-slate-300" />
            <input placeholder="Price Note" value={editing.price_note || ''} onChange={(e) => setEditing({ ...editing, price_note: e.target.value })} className="px-3 py-2 rounded-lg border border-slate-300" />
          </div>
          <textarea rows={2} placeholder="Short Summary" value={editing.summary || ''} onChange={(e) => setEditing({ ...editing, summary: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300" />
          <textarea rows={3} placeholder="Full Service Description" value={editing.description || ''} onChange={(e) => setEditing({ ...editing, description: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300" />
          <textarea rows={2} placeholder="Meta Description" value={editing.meta_description || ''} onChange={(e) => setEditing({ ...editing, meta_description: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300" />
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setEditing(null)} className="px-3 py-2 rounded-lg border border-slate-300 font-bold">Cancel</button>
            <button type="submit" className="px-4 py-2 rounded-lg bg-[#020A2E] text-white font-bold inline-flex items-center gap-1.5"><Save className="w-3.5 h-3.5" /> Save Service</button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {services.map((s) => (
          <div key={s.id} className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-col justify-between gap-3">
            <div className="flex justify-between gap-2">
              <div>
                <div className="font-extrabold text-sm text-[#020A2E]">{s.name}</div>
                <div className="text-[11px] text-slate-400">/driving-lessons/{s.slug}</div>
                <p className="text-xs text-slate-600 mt-1.5">{s.summary}</p>
              </div>
              <button
                type="button"
                onClick={() => togglePub(s)}
                className={`h-fit px-2.5 py-1 rounded-full text-[11px] font-bold cursor-pointer ${s.is_published ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-600'}`}
              >
                {s.is_published ? 'Published' : 'Hidden'}
              </button>
            </div>
            <div className="flex flex-wrap justify-end gap-2 pt-2 border-t border-slate-100 text-xs">
              <button
                type="button"
                onClick={() =>
                  onViewDetail({
                    badge: `Service · ${s.category}`,
                    title: s.name,
                    subtitle: `/driving-lessons/${s.slug}`,
                    statusLabel: s.is_published ? 'Published' : 'Hidden',
                    statusTone: s.is_published ? 'emerald' : 'slate',
                    imageUrl: s.image_url,
                    imageAlt: s.image_alt || s.name,
                    liveUrl: s.is_published ? `/driving-lessons/${s.slug}` : undefined,
                    fields: [
                      { label: 'Service Name', value: s.name },
                      { label: 'Short Title', value: s.short_title },
                      { label: 'Category', value: s.category },
                      { label: 'Badge', value: s.badge },
                      { label: 'Vehicle Info', value: s.vehicle_info },
                      { label: 'Pricing Note', value: s.price_note },
                      { label: 'URL Slug', value: `/driving-lessons/${s.slug}`, mono: true },
                      { label: 'Display Order', value: String(s.display_order) },
                      { label: 'SEO Title', value: s.seo_title, fullWidth: true },
                      { label: 'Meta Description', value: s.meta_description, fullWidth: true },
                    ],
                    sections: [
                      { title: 'Summary', content: s.summary },
                      { title: 'Full Service Description', content: s.description },
                      ...(s.highlights?.length ? [{ title: 'Key Highlights', items: s.highlights }] : []),
                      ...(s.curriculum?.length ? [{ title: 'Lesson Curriculum', items: s.curriculum.map((c) => `${c.stage}: ${c.detail}`) }] : []),
                      ...(s.faqs?.length ? [{ title: 'Service FAQs', faqs: s.faqs }] : []),
                    ],
                    actions: [{ label: 'Edit Service', tone: 'primary', onClick: () => setEditing(s) }],
                  })
                }
                className="px-3 py-1.5 rounded-lg bg-[#F5F4F0] hover:bg-[#C8102E] hover:text-white text-[#020A2E] font-bold inline-flex items-center gap-1 transition-colors cursor-pointer"
              >
                <Eye className="w-3.5 h-3.5" /> View Details
              </button>
              <button type="button" onClick={() => setEditing(s)} className="px-3 py-1.5 rounded-lg bg-[#020A2E] text-white font-bold inline-flex items-center gap-1 cursor-pointer"><Edit3 className="w-3.5 h-3.5" /> Edit</button>
              <button type="button" onClick={() => remove(s)} className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-red-600 hover:bg-red-50 cursor-pointer"><Trash2 className="w-3.5 h-3.5" /></button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ================= PAGES MANAGER (Homepage, About, Legal) =================
export function AdminPagesPanel({
  onChanged,
  onViewDetail,
}: {
  onChanged: () => void;
  onViewDetail: (detail: DetailPayload) => void;
}) {
  const [pages, setPages] = useState<PageRecord[]>([]);
  const [selected, setSelected] = useState<PageRecord | null>(null);
  const [msg, setMsg] = useState('');

  const load = async () => {
    const rows = await apiRequest<PageRecord[]>('/api/admin/pages');
    setPages(rows);
    if (!selected && rows[0]) setSelected(rows[0]);
  };
  useEffect(() => { load().catch(() => {}); }, []);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    await apiRequest(`/api/admin/pages/${selected.id}`, { method: 'PUT', body: JSON.stringify(selected) });
    setMsg(`Saved "${selected.slug}" page content immediately.`);
    await load();
    onChanged();
  };

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-extrabold text-[#020A2E]">Homepage, About &amp; Legal Page Manager</h2>
      {msg && <div className="p-3 rounded-xl bg-emerald-50 text-emerald-800 text-xs font-bold">{msg}</div>}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-2">
          {pages.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setSelected(p)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer transition-all ${selected?.id === p.id ? 'bg-[#020A2E] text-white shadow-sm' : 'bg-white border border-slate-200 text-slate-700 hover:border-[#020A2E]'}`}
            >
              /{p.slug}
            </button>
          ))}
        </div>
        {selected && (
          <button
            type="button"
            onClick={() =>
              onViewDetail({
                badge: 'CMS Page',
                title: selected.title,
                subtitle: selected.slug === 'home' ? '/' : `/${selected.slug}`,
                statusLabel: selected.is_published ? 'Published' : 'Draft',
                statusTone: selected.is_published ? 'emerald' : 'amber',
                imageUrl: selected.hero_image || undefined,
                liveUrl: selected.slug === 'home' ? '/' : `/${selected.slug}`,
                fields: [
                  { label: 'Page Slug', value: `/${selected.slug}`, mono: true },
                  { label: 'Hero Badge', value: selected.hero_badge || 'None' },
                  { label: 'SEO Title', value: selected.seo_title || '', fullWidth: true },
                  { label: 'Meta Description', value: selected.meta_description || '', fullWidth: true },
                  { label: 'Hero Image Path', value: selected.hero_image || 'None', mono: true, fullWidth: true },
                ],
                sections: [
                  ...(selected.subtitle ? [{ title: 'Subtitle / Lead Copy', content: selected.subtitle }] : []),
                  ...(selected.body_html ? [{ title: 'Page Body HTML Source', html: selected.body_html }] : []),
                ],
              })
            }
            className="px-3.5 py-2 rounded-xl bg-[#F5F4F0] hover:bg-[#C8102E] hover:text-white text-[#020A2E] text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5" /> View Page Details
          </button>
        )}
      </div>
      {selected && (
        <form onSubmit={save} className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="font-bold text-[#020A2E] block mb-1">Hero / Page Heading (H1)</label>
              <input value={selected.title} onChange={(e) => setSelected({ ...selected, title: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300" />
            </div>
            <div>
              <label className="font-bold text-[#020A2E] block mb-1">Hero Badge</label>
              <input value={selected.hero_badge || ''} onChange={(e) => setSelected({ ...selected, hero_badge: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300" />
            </div>
          </div>
          <div>
            <label className="font-bold text-[#020A2E] block mb-1">Subtitle / Intro Copy</label>
            <textarea rows={2} value={selected.subtitle || ''} onChange={(e) => setSelected({ ...selected, subtitle: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="font-bold text-[#020A2E] block mb-1">SEO Title</label>
              <input value={selected.seo_title || ''} onChange={(e) => setSelected({ ...selected, seo_title: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300" />
            </div>
            <div>
              <label className="font-bold text-[#020A2E] block mb-1">Hero Image URL</label>
              <input value={selected.hero_image || ''} onChange={(e) => setSelected({ ...selected, hero_image: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300" />
            </div>
          </div>
          <div>
            <label className="font-bold text-[#020A2E] block mb-1">Meta Description</label>
            <textarea rows={2} value={selected.meta_description || ''} onChange={(e) => setSelected({ ...selected, meta_description: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300" />
          </div>
          {selected.body_html !== undefined && selected.slug !== 'home' && selected.slug !== 'about' && (
            <div>
              <label className="font-bold text-[#020A2E] block mb-1">Page Body HTML (Sanitised Server-Side)</label>
              <textarea rows={8} value={selected.body_html || ''} onChange={(e) => setSelected({ ...selected, body_html: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono" />
            </div>
          )}
          <button type="submit" className="px-5 py-2.5 rounded-xl bg-[#BB0F0D] text-white font-bold inline-flex items-center gap-1.5 cursor-pointer">
            <Save className="w-4 h-4" /> Save Changes
          </button>
        </form>
      )}
    </div>
  );
}

// ================= REVIEWS MANAGER =================
export function AdminReviewsPanel({ onViewDetail }: { onViewDetail: (detail: DetailPayload) => void }) {
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [form, setForm] = useState({ author_name: '', source: 'Google Maps', rating: 5, review_text: '', owner_reply: '', location_tag: 'Harrogate' });
  const [showAdd, setShowAdd] = useState(false);

  const load = () => apiRequest<ReviewItem[]>('/api/admin/reviews').then(setReviews);
  useEffect(() => { load().catch(() => {}); }, []);

  const addReview = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiRequest('/api/admin/reviews', { method: 'POST', body: JSON.stringify(form) });
    setShowAdd(false);
    setForm({ author_name: '', source: 'Google Maps', rating: 5, review_text: '', owner_reply: '', location_tag: 'Harrogate' });
    await load();
  };

  const toggle = async (r: ReviewItem) => {
    await apiRequest(`/api/admin/reviews/${r.id}`, { method: 'PUT', body: JSON.stringify({ is_published: !r.is_published }) });
    await load();
  };

  const del = async (id: number) => {
    if (!window.confirm('Delete this review?')) return;
    await apiRequest(`/api/admin/reviews/${id}`, { method: 'DELETE' });
    await load();
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-xl font-extrabold text-[#020A2E]">Reviews Manager</h2>
          <p className="text-xs text-slate-500">Add genuine customer reviews, manage owner replies, and moderate publication.</p>
        </div>
        <button type="button" onClick={() => setShowAdd(!showAdd)} className="px-4 py-2 rounded-xl bg-[#BB0F0D] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer">
          <Plus className="w-4 h-4" /> Add Genuine Review
        </button>
      </div>

      {showAdd && (
        <form onSubmit={addReview} className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input required placeholder="Reviewer Name" value={form.author_name} onChange={(e) => setForm({ ...form, author_name: e.target.value })} className="px-3 py-2 rounded-lg border border-slate-300" />
            <select value={form.source} onChange={(e) => setForm({ ...form, source: e.target.value })} className="px-3 py-2 rounded-lg border border-slate-300">
              <option>Google Maps</option><option>Facebook</option><option>Direct Verified</option>
            </select>
            <select value={form.rating} onChange={(e) => setForm({ ...form, rating: Number(e.target.value) })} className="px-3 py-2 rounded-lg border border-slate-300">
              {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} Stars</option>)}
            </select>
          </div>
          <textarea required rows={3} placeholder="Genuine review text..." value={form.review_text} onChange={(e) => setForm({ ...form, review_text: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300" />
          <textarea rows={2} placeholder="Optional owner reply..." value={form.owner_reply} onChange={(e) => setForm({ ...form, owner_reply: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300" />
          <button type="submit" className="px-4 py-2 rounded-lg bg-[#020A2E] text-white font-bold">Save Review</button>
        </form>
      )}

      <div className="space-y-3">
        {reviews.map((r) => (
          <div key={r.id} className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-col sm:flex-row justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-sm text-[#020A2E]">{r.author_name}</span>
                <span className="text-xs text-slate-400">({r.source})</span>
                <span className="inline-flex text-amber-500">{Array.from({ length: r.rating }).map((_, i) => <Star key={i} className="w-3.5 h-3.5 fill-amber-500" />)}</span>
              </div>
              <p className="text-xs text-slate-600">{r.review_text}</p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() =>
                  onViewDetail({
                    badge: `Verified Review · ${r.source}`,
                    title: r.author_name,
                    subtitle: `${r.rating} / 5 Stars · ${r.location_tag || 'Harrogate'}`,
                    statusLabel: r.is_published ? 'Approved & Live' : 'Unpublished',
                    statusTone: r.is_published ? 'emerald' : 'slate',
                    liveUrl: '/reviews',
                    fields: [
                      { label: 'Reviewer Name', value: r.author_name },
                      { label: 'Source Platform', value: r.source },
                      { label: 'Star Rating', value: `${'★'.repeat(r.rating)} (${r.rating}/5)` },
                      { label: 'Date / Label', value: r.review_date_label || 'Verified Review' },
                      { label: 'Service Tag', value: r.service_tag || 'General Tuition' },
                      { label: 'Location Tag', value: r.location_tag || 'Harrogate' },
                    ],
                    sections: [
                      { title: 'Customer Review Text', content: r.review_text },
                      ...(r.owner_reply ? [{ title: 'Instructor / Owner Reply', content: r.owner_reply }] : []),
                    ],
                  })
                }
                className="px-2.5 py-1.5 rounded-lg bg-[#F5F4F0] hover:bg-[#020A2E] hover:text-white text-[#020A2E] text-[11px] font-bold inline-flex items-center gap-1 transition-colors cursor-pointer"
              >
                <Eye className="w-3.5 h-3.5" /> View Details
              </button>
              <button type="button" onClick={() => toggle(r)} className={`px-3 py-1 rounded-full text-[11px] font-bold cursor-pointer ${r.is_published ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-600'}`}>
                {r.is_published ? 'Approved' : 'Unpublished'}
              </button>
              <button type="button" onClick={() => del(r.id)} className="p-1.5 rounded-lg border border-slate-200 text-red-600 cursor-pointer"><Trash2 className="w-3.5 h-3.5" /></button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ================= FAQ MANAGER =================
export function AdminFaqsPanel({ onViewDetail }: { onViewDetail: (detail: DetailPayload) => void }) {
  const [faqs, setFaqs] = useState<FaqItem[]>([]);
  const [form, setForm] = useState({ category: 'Getting Started', question: '', answer: '', is_featured: true });
  const [showAdd, setShowAdd] = useState(false);

  const load = () => apiRequest<FaqItem[]>('/api/admin/faqs').then(setFaqs);
  useEffect(() => { load().catch(() => {}); }, []);

  const addFaq = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiRequest('/api/admin/faqs', { method: 'POST', body: JSON.stringify(form) });
    setShowAdd(false);
    setForm({ category: 'Getting Started', question: '', answer: '', is_featured: true });
    await load();
  };

  const toggle = async (f: FaqItem) => {
    await apiRequest(`/api/admin/faqs/${f.id}`, { method: 'PUT', body: JSON.stringify({ is_published: !f.is_published }) });
    await load();
  };

  const del = async (id: number) => {
    await apiRequest(`/api/admin/faqs/${id}`, { method: 'DELETE' });
    await load();
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-extrabold text-[#020A2E]">FAQ Manager</h2>
        <button type="button" onClick={() => setShowAdd(!showAdd)} className="px-4 py-2 rounded-xl bg-[#BB0F0D] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer">
          <Plus className="w-4 h-4" /> Add FAQ
        </button>
      </div>
      {showAdd && (
        <form onSubmit={addFaq} className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3 text-xs">
          <input required placeholder="Category" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300" />
          <input required placeholder="Question" value={form.question} onChange={(e) => setForm({ ...form, question: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300" />
          <textarea required rows={3} placeholder="Answer" value={form.answer} onChange={(e) => setForm({ ...form, answer: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300" />
          <button type="submit" className="px-4 py-2 rounded-lg bg-[#020A2E] text-white font-bold">Save FAQ</button>
        </form>
      )}
      <div className="space-y-2.5">
        {faqs.map((f) => (
          <div key={f.id} className="bg-white rounded-xl border border-slate-200 p-4 flex justify-between gap-4">
            <div>
              <span className="text-[10px] font-bold uppercase text-[#BB0F0D]">{f.category}</span>
              <div className="font-bold text-sm text-[#020A2E]">{f.question}</div>
              <div className="text-xs text-slate-600 mt-1">{f.answer}</div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() =>
                  onViewDetail({
                    badge: `FAQ · ${f.category}`,
                    title: f.question,
                    statusLabel: f.is_published ? 'Live' : 'Hidden',
                    statusTone: f.is_published ? 'emerald' : 'slate',
                    liveUrl: '/faqs',
                    fields: [
                      { label: 'FAQ ID', value: `#${f.id}`, mono: true },
                      { label: 'Category', value: f.category },
                      { label: 'Featured on Homepage', value: f.is_featured ? 'Yes (Featured)' : 'No' },
                      { label: 'Display Order', value: String(f.display_order) },
                    ],
                    sections: [
                      { title: 'Question', content: f.question },
                      { title: 'Complete Answer', content: f.answer },
                    ],
                  })
                }
                className="px-2.5 py-1.5 rounded-lg bg-[#F5F4F0] hover:bg-[#020A2E] hover:text-white text-[#020A2E] text-[11px] font-bold inline-flex items-center gap-1 transition-colors cursor-pointer"
              >
                <Eye className="w-3.5 h-3.5" /> View Details
              </button>
              <button type="button" onClick={() => toggle(f)} className={`px-2.5 py-1 rounded-full text-[11px] font-bold cursor-pointer ${f.is_published ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-600'}`}>
                {f.is_published ? 'Live' : 'Hidden'}
              </button>
              <button type="button" onClick={() => del(f.id)} className="p-1.5 rounded-lg border border-slate-200 text-red-600 cursor-pointer"><Trash2 className="w-3.5 h-3.5" /></button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ================= MEDIA LIBRARY =================
export function AdminMediaPanel({ onViewDetail }: { onViewDetail: (detail: DetailPayload) => void }) {
  const [items, setItems] = useState<any[]>([]);
  const [altText, setAltText] = useState('');
  const [uploading, setUploading] = useState(false);
  const [msg, setMsg] = useState('');

  const load = () => apiRequest<any[]>('/api/admin/media').then(setItems);
  useEffect(() => { load().catch(() => {}); }, []);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('image', file);
      fd.append('alt_text', altText || file.name);
      await apiRequest('/api/admin/media', { method: 'POST', body: fd });
      setAltText('');
      setMsg(`Uploaded ${file.name}`);
      await load();
    } catch (err: any) {
      setMsg(err.message);
    } finally {
      setUploading(false);
    }
  };

  const del = async (id: number) => {
    if (!window.confirm('Delete this image from disk and library?')) return;
    await apiRequest(`/api/admin/media/${id}`, { method: 'DELETE' });
    await load();
  };

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-extrabold text-[#020A2E]">Image &amp; Media Library</h2>
      {msg && <div className="p-3 rounded-xl bg-blue-50 text-blue-900 text-xs font-bold">{msg}</div>}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-wrap items-center gap-3">
        <input
          value={altText}
          onChange={(e) => setAltText(e.target.value)}
          placeholder="Descriptive alt text for uploaded image..."
          className="flex-1 min-w-[200px] px-3 py-2 rounded-lg border border-slate-300 text-xs"
        />
        <label className="px-4 py-2.5 rounded-xl bg-[#BB0F0D] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer">
          <Upload className="w-4 h-4" /> {uploading ? 'Uploading...' : 'Upload Image (JPG/PNG/WebP)'}
          <input type="file" accept="image/*" onChange={handleUpload} className="hidden" />
        </label>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {items.map((m) => (
          <div key={m.id} className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
            <img src={m.url} alt={m.alt_text} className="w-full h-36 object-cover bg-slate-100" />
            <div className="p-3 text-xs space-y-2">
              <div className="font-bold text-[#020A2E] truncate">{m.original_name}</div>
              <div className="text-[11px] text-slate-500 font-mono truncate">{m.url}</div>
              <div className="flex justify-between items-center pt-1 gap-2">
                <button
                  type="button"
                  onClick={() =>
                    onViewDetail({
                      badge: `Media · ${m.category || 'general'}`,
                      title: m.original_name,
                      subtitle: m.url,
                      statusLabel: m.mime_type,
                      statusTone: 'navy',
                      imageUrl: m.url,
                      imageAlt: m.alt_text,
                      liveUrl: m.url.startsWith('/') ? m.url : undefined,
                      fields: [
                        { label: 'Media ID', value: `#${m.id}`, mono: true },
                        { label: 'Filename', value: m.filename, mono: true },
                        { label: 'MIME Type', value: m.mime_type, mono: true },
                        { label: 'File Size', value: m.size_bytes ? `${Math.round(m.size_bytes / 1024)} KB (${m.size_bytes.toLocaleString()} bytes)` : 'Static CDN Asset' },
                        { label: 'Category', value: m.category || 'general' },
                        { label: 'Uploaded / Synced', value: m.created_at || '' },
                        { label: 'Public URL', value: m.url, mono: true, fullWidth: true },
                        { label: 'Alt Attribute', value: m.alt_text || '', fullWidth: true },
                      ],
                    })
                  }
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-[#F5F4F0] hover:bg-[#020A2E] hover:text-white text-[#020A2E] font-bold transition-colors cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5" /> View Details
                </button>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => { navigator.clipboard?.writeText(m.url); setMsg(`Copied ${m.url}`); }}
                    className="inline-flex items-center gap-1 text-[#020A2E] font-bold hover:text-[#BB0F0D] cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" /> Copy
                  </button>
                  <button type="button" onClick={() => del(m.id)} className="text-red-600 cursor-pointer"><Trash2 className="w-3.5 h-3.5" /></button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
