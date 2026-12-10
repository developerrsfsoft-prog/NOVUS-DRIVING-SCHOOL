import React, { useEffect, useState } from 'react';
import { Edit3, ExternalLink, Eye, Plus, Save, Search, Trash2, X } from 'lucide-react';
import { apiRequest } from '../../api/client';
import type { DetailPayload } from '../../components/admin/DetailDrawer';
import type { LocationItem } from '../../types';

export function AdminLocationsPanel({
  onChanged,
  onViewDetail,
}: {
  onChanged: () => void;
  onViewDetail: (detail: DetailPayload) => void;
}) {
  const [locations, setLocations] = useState<LocationItem[]>([]);
  const [search, setSearch] = useState('');
  const [tierFilter, setTierFilter] = useState<'all' | 'primary' | 'secondary' | 'review'>('all');
  const [showAdd, setShowAdd] = useState(false);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  const [newLoc, setNewLoc] = useState({
    name: '',
    location_type: 'Village',
    county: 'North Yorkshire',
    postcode: 'HG3',
    latitude: '53.9900',
    longitude: '-1.5100',
    direction: 'NE',
    tier: 'secondary',
    main_keyword: '',
    is_published: true,
  });

  // Location SEO Content Editor state
  const [editingLoc, setEditingLoc] = useState<LocationItem | null>(null);
  const [seoForm, setSeoForm] = useState({
    h1_heading: '',
    seo_title: '',
    meta_description: '',
    intro_paragraph: '',
    local_driving_info: '',
    local_area_guide: '',
    test_centre_notes: '',
    landmarksText: '',
    image_url: '',
    image_alt: '',
  });

  const load = async () => {
    const rows = await apiRequest<LocationItem[]>('/api/admin/locations');
    setLocations(rows);
  };

  useEffect(() => {
    load().catch(() => {});
  }, []);

  const flash = (text: string, isErr = false) => {
    if (isErr) {
      setErr(text);
      setMsg('');
    } else {
      setMsg(text);
      setErr('');
    }
    setTimeout(() => {
      setMsg('');
      setErr('');
    }, 4000);
  };

  const togglePublish = async (loc: LocationItem) => {
    try {
      await apiRequest(`/api/admin/locations/${loc.id}`, {
        method: 'PUT',
        body: JSON.stringify({ is_published: !loc.is_published }),
      });
      await load();
      onChanged();
      flash(`${loc.name} ${loc.is_published ? 'unpublished' : 'published'} immediately.`);
    } catch (e: any) {
      flash(e.message, true);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiRequest('/api/admin/locations', {
        method: 'POST',
        body: JSON.stringify({
          ...newLoc,
          latitude: Number(newLoc.latitude),
          longitude: Number(newLoc.longitude),
        }),
      });
      setShowAdd(false);
      setNewLoc({
        name: '',
        location_type: 'Village',
        county: 'North Yorkshire',
        postcode: 'HG3',
        latitude: '53.9900',
        longitude: '-1.5100',
        direction: 'NE',
        tier: 'secondary',
        main_keyword: '',
        is_published: true,
      });
      await load();
      onChanged();
      flash('New 20 km location added with unique SEO page content.');
    } catch (e: any) {
      flash(e.message, true);
    }
  };

  const openLocationDetails = async (loc: LocationItem) => {
    try {
      const res = await apiRequest<{ location: LocationItem; content: any }>(`/api/admin/locations/${loc.id}/content`);
      const l = res.location || loc;
      const c = res.content || {};
      onViewDetail({
        badge: `20 km Location · ${l.location_code}`,
        title: `${l.name} (${l.postcode})`,
        subtitle: `/areas-we-cover/${l.slug}`,
        statusLabel: l.is_published ? 'Published' : 'Draft',
        statusTone: l.is_published ? 'emerald' : 'amber',
        imageUrl: c.image_url || `/images/locations/${l.slug}.jpg`,
        imageAlt: c.image_alt || `Driving lessons in ${l.name}`,
        liveUrl: l.is_published ? `/areas-we-cover/${l.slug}` : undefined,
        fields: [
          { label: 'Location Name', value: l.name },
          { label: 'Location Code', value: l.location_code, mono: true },
          { label: 'Type & County', value: `${l.location_type} · ${l.county}` },
          { label: 'Postcode', value: l.postcode },
          { label: 'Haversine Distance', value: `${l.distance_km.toFixed(2)} km ${l.direction} of Harrogate HQ` },
          { label: 'Coordinates', value: `${l.latitude}, ${l.longitude}`, mono: true },
          { label: 'SEO Priority Tier', value: l.tier.toUpperCase() },
          { label: 'Primary SEO Keyword', value: l.main_keyword },
          { label: 'H1 Heading', value: c.h1_heading || `Driving Lessons in ${l.name}`, fullWidth: true },
          { label: 'SEO Title Tag', value: c.seo_title || '', fullWidth: true },
          { label: 'Meta Description', value: c.meta_description || '', fullWidth: true },
          { label: 'Supporting Keywords', value: l.supporting_keywords || '', fullWidth: true },
        ],
        sections: [
          ...(c.intro_paragraph ? [{ title: 'Unique Introduction', content: c.intro_paragraph }] : []),
          ...(c.local_driving_info ? [{ title: 'Local Driving Lesson Information', content: c.local_driving_info }] : []),
          ...(c.local_area_guide ? [{ title: 'Local Area & Road Character', content: c.local_area_guide }] : []),
          ...(Array.isArray(c.landmarks) && c.landmarks.length > 0 ? [{ title: 'Verified Local Landmarks & Roads', items: c.landmarks }] : []),
          ...(c.test_centre_notes ? [{ title: 'Knaresborough Test Centre Relevance', content: c.test_centre_notes }] : []),
          ...(Array.isArray(c.faqs) && c.faqs.length > 0 ? [{ title: 'Location-Specific FAQs', faqs: c.faqs }] : []),
        ],
        actions: [
          {
            label: 'Edit SEO Content',
            tone: 'primary',
            onClick: () => openContentEditor(l),
          },
        ],
      });
    } catch (e: any) {
      flash(e.message, true);
    }
  };

  const openContentEditor = async (loc: LocationItem) => {
    try {
      const res = await apiRequest<{ location: LocationItem; content: any }>(`/api/admin/locations/${loc.id}/content`);
      setEditingLoc(res.location);
      const c = res.content || {};
      setSeoForm({
        h1_heading: c.h1_heading || `Driving Lessons in ${loc.name}`,
        seo_title: c.seo_title || '',
        meta_description: c.meta_description || '',
        intro_paragraph: c.intro_paragraph || '',
        local_driving_info: c.local_driving_info || '',
        local_area_guide: c.local_area_guide || '',
        test_centre_notes: c.test_centre_notes || '',
        landmarksText: Array.isArray(c.landmarks) ? c.landmarks.join('\n') : '',
        image_url: c.image_url || '/images/about-harrogate-town.jpg',
        image_alt: c.image_alt || '',
      });
    } catch (e: any) {
      flash(e.message, true);
    }
  };

  const saveContent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingLoc) return;
    try {
      await apiRequest(`/api/admin/locations/${editingLoc.id}/content`, {
        method: 'PUT',
        body: JSON.stringify({
          ...seoForm,
          landmarks: seoForm.landmarksText
            .split('\n')
            .map((s) => s.trim())
            .filter(Boolean),
        }),
      });
      setEditingLoc(null);
      await load();
      onChanged();
      flash(`Saved SEO content for ${editingLoc.name}.`);
    } catch (e: any) {
      flash(e.message, true);
    }
  };

  const deleteLoc = async (loc: LocationItem) => {
    if (!window.confirm(`Delete ${loc.name} and its linked SEO landing page?`)) return;
    await apiRequest(`/api/admin/locations/${loc.id}`, { method: 'DELETE' });
    await load();
    onChanged();
    flash(`Deleted ${loc.name}.`);
  };

  const filtered = locations.filter((l) => {
    const q = search.trim().toLowerCase();
    const mQ = !q || l.name.toLowerCase().includes(q) || l.postcode.toLowerCase().includes(q);
    const mT = tierFilter === 'all' || l.tier === tierFilter;
    return mQ && mT;
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-extrabold text-[#020A2E]">20 km Locations &amp; Local SEO Manager</h2>
          <p className="text-xs text-slate-500">
            All coordinates validated strictly within 20.0 km straight-line of Leeds Rd, Harrogate HG2 8AY.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowAdd(!showAdd)}
          className="px-4 py-2.5 rounded-xl bg-[#BB0F0D] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Add 20 km Location
        </button>
      </div>

      {msg && <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-800">{msg}</div>}
      {err && <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-semibold text-red-800">{err}</div>}

      {showAdd && (
        <form onSubmit={handleCreate} className="bg-white rounded-2xl border border-slate-200 p-5 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <input required placeholder="Location Name" value={newLoc.name} onChange={(e) => setNewLoc({ ...newLoc, name: e.target.value })} className="px-3 py-2 rounded-lg border border-slate-300" />
          <input placeholder="Postcode (e.g. HG3)" value={newLoc.postcode} onChange={(e) => setNewLoc({ ...newLoc, postcode: e.target.value })} className="px-3 py-2 rounded-lg border border-slate-300" />
          <input placeholder="County" value={newLoc.county} onChange={(e) => setNewLoc({ ...newLoc, county: e.target.value })} className="px-3 py-2 rounded-lg border border-slate-300" />
          <input required placeholder="Latitude (e.g. 53.99)" value={newLoc.latitude} onChange={(e) => setNewLoc({ ...newLoc, latitude: e.target.value })} className="px-3 py-2 rounded-lg border border-slate-300" />
          <input required placeholder="Longitude (e.g. -1.51)" value={newLoc.longitude} onChange={(e) => setNewLoc({ ...newLoc, longitude: e.target.value })} className="px-3 py-2 rounded-lg border border-slate-300" />
          <select value={newLoc.tier} onChange={(e) => setNewLoc({ ...newLoc, tier: e.target.value })} className="px-3 py-2 rounded-lg border border-slate-300">
            <option value="primary">Tier 1 (Primary)</option>
            <option value="secondary">Tier 2 (Village)</option>
            <option value="review">Tier 3 (Outer Review)</option>
          </select>
          <div className="sm:col-span-3 flex items-center justify-between pt-2">
            <label className="inline-flex items-center gap-2 font-semibold text-slate-700">
              <input type="checkbox" checked={newLoc.is_published} onChange={(e) => setNewLoc({ ...newLoc, is_published: e.target.checked })} />
              Publish immediately to website &amp; sitemap
            </label>
            <div className="flex gap-2">
              <button type="button" onClick={() => setShowAdd(false)} className="px-3 py-2 rounded-lg border border-slate-300 font-bold">Cancel</button>
              <button type="submit" className="px-4 py-2 rounded-lg bg-[#020A2E] text-white font-bold">Verify Distance &amp; Save</button>
            </div>
          </div>
        </form>
      )}

      {/* Content Editor Modal */}
      {editingLoc && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4 overflow-y-auto">
          <form onSubmit={saveContent} className="bg-white rounded-2xl max-w-3xl w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div>
                <h3 className="font-extrabold text-lg text-[#020A2E]">
                  Edit Local SEO Page: {editingLoc.name} ({editingLoc.distance_km.toFixed(2)} km)
                </h3>
                <div className="text-xs text-slate-500">URL: /areas-we-cover/{editingLoc.slug}</div>
              </div>
              <button type="button" onClick={() => setEditingLoc(null)} className="p-1.5 rounded-lg hover:bg-slate-100">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-3 text-xs">
              <div>
                <label className="font-bold text-[#020A2E] block mb-1">Primary H1 Heading</label>
                <input value={seoForm.h1_heading} onChange={(e) => setSeoForm({ ...seoForm, h1_heading: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300" />
              </div>
              <div>
                <label className="font-bold text-[#020A2E] block mb-1">SEO Title Tag</label>
                <input value={seoForm.seo_title} onChange={(e) => setSeoForm({ ...seoForm, seo_title: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300" />
              </div>
              <div>
                <label className="font-bold text-[#020A2E] block mb-1">Meta Description</label>
                <textarea rows={2} value={seoForm.meta_description} onChange={(e) => setSeoForm({ ...seoForm, meta_description: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300" />
              </div>
              <div>
                <label className="font-bold text-[#020A2E] block mb-1">Unique Location Introduction</label>
                <textarea rows={3} value={seoForm.intro_paragraph} onChange={(e) => setSeoForm({ ...seoForm, intro_paragraph: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300" />
              </div>
              <div>
                <label className="font-bold text-[#020A2E] block mb-1">Location-Specific Driving Lesson Information</label>
                <textarea rows={3} value={seoForm.local_driving_info} onChange={(e) => setSeoForm({ ...seoForm, local_driving_info: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300" />
              </div>
              <div>
                <label className="font-bold text-[#020A2E] block mb-1">Local Area Guide &amp; Road Character</label>
                <textarea rows={3} value={seoForm.local_area_guide} onChange={(e) => setSeoForm({ ...seoForm, local_area_guide: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300" />
              </div>
              <div>
                <label className="font-bold text-[#020A2E] block mb-1">Verified Local Landmarks (one per line)</label>
                <textarea rows={3} value={seoForm.landmarksText} onChange={(e) => setSeoForm({ ...seoForm, landmarksText: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300" />
              </div>
              <div>
                <label className="font-bold text-[#020A2E] block mb-1">Knaresborough Test Centre Notes</label>
                <textarea rows={2} value={seoForm.test_centre_notes} onChange={(e) => setSeoForm({ ...seoForm, test_centre_notes: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-[#020A2E] block mb-1">Image URL</label>
                  <input value={seoForm.image_url} onChange={(e) => setSeoForm({ ...seoForm, image_url: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300" />
                </div>
                <div>
                  <label className="font-bold text-[#020A2E] block mb-1">Image Alt Text</label>
                  <input value={seoForm.image_alt} onChange={(e) => setSeoForm({ ...seoForm, image_alt: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300" />
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
              <button type="button" onClick={() => setEditingLoc(null)} className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-bold">Cancel</button>
              <button type="submit" className="px-5 py-2 rounded-xl bg-[#BB0F0D] text-white text-xs font-bold inline-flex items-center gap-1.5">
                <Save className="w-4 h-4" /> Save Local SEO Page
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter 76 locations by town or postcode..."
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 bg-white text-xs"
          />
        </div>
        {(['all', 'primary', 'secondary', 'review'] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTierFilter(t)}
            className={`px-3 py-2 rounded-xl text-xs font-bold cursor-pointer ${
              tierFilter === t ? 'bg-[#020A2E] text-white' : 'bg-white border border-slate-200 text-slate-700'
            }`}
          >
            {t === 'all' ? 'All' : t === 'primary' ? 'Tier 1' : t === 'secondary' ? 'Tier 2' : 'Tier 3 Drafts'}
          </button>
        ))}
      </div>

      {/* Locations Table */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-[#F7F8FA] border-b border-slate-200 text-slate-600 uppercase text-[11px]">
              <tr>
                <th className="px-4 py-3">Location</th>
                <th className="px-4 py-3">Postcode</th>
                <th className="px-4 py-3">Distance</th>
                <th className="px-4 py-3">Tier</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((loc) => (
                <tr key={loc.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3">
                    <div className="font-bold text-[#020A2E]">{loc.name}</div>
                    <div className="text-[11px] text-slate-400">/areas-we-cover/{loc.slug}</div>
                  </td>
                  <td className="px-4 py-3 font-medium">{loc.postcode}</td>
                  <td className="px-4 py-3 tabular-nums font-semibold">
                    {loc.distance_km.toFixed(2)} km {loc.direction}
                  </td>
                  <td className="px-4 py-3 capitalize">{loc.tier}</td>
                  <td className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => togglePublish(loc)}
                      className={`px-2.5 py-1 rounded-full font-bold text-[11px] cursor-pointer ${
                        loc.is_published ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {loc.is_published ? 'Published' : 'Draft'}
                    </button>
                  </td>
                  <td className="px-4 py-3 text-right space-x-1.5 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => openLocationDetails(loc)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#F5F4F0] hover:bg-[#C8102E] hover:text-white text-[#020A2E] font-bold transition-colors cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" /> View Details
                    </button>
                    <button
                      type="button"
                      onClick={() => openContentEditor(loc)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#020A2E] hover:bg-[#0D1E52] text-white font-bold cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" /> SEO Content
                    </button>
                    {loc.is_published === 1 && (
                      <a
                        href={`/areas-we-cover/${loc.slug}`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:text-[#BB0F0D]"
                        title="Open live page"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={() => deleteLoc(loc)}
                      className="inline-flex items-center p-1.5 rounded-lg border border-slate-200 text-red-600 hover:bg-red-50 cursor-pointer"
                      title="Delete location"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
