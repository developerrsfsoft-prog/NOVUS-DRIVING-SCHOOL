import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Activity,
  CalendarCheck,
  Car,
  Database,
  Download,
  ExternalLink,
  Eye,
  FileText,
  Globe,
  HelpCircle,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  Mail,
  MapPin,
  Menu,
  Save,
  Settings,
  Star,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { apiRequest } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { useSite } from '../../context/SiteContext';
import { NovusLogo } from '../../components/NovusLogo';
import { SEOHead } from '../../components/SEOHead';
import { AdminAnalyticsCharts } from '../../components/admin/AdminAnalyticsCharts';
import { DetailDrawer, type DetailPayload } from '../../components/admin/DetailDrawer';
import { AdminLocationsPanel } from './AdminLocationsPanel';
import { AdminFaqsPanel, AdminMediaPanel, AdminPagesPanel, AdminReviewsPanel, AdminServicesPanel } from './AdminContentPanels';

type TabKey =
  | 'overview'
  | 'bookings'
  | 'enquiries'
  | 'services'
  | 'locations'
  | 'pages'
  | 'reviews'
  | 'faqs'
  | 'media'
  | 'settings'
  | 'seo'
  | 'users'
  | 'backups';

export function AdminDashboardPage() {
  const { admin, checking, logout, refreshMe } = useAuth();
  const { refreshSite } = useSite();
  const navigate = useNavigate();
  const [tab, setTab] = useState<TabKey>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [overview, setOverview] = useState<any>(null);
  const [bookings, setBookings] = useState<any[]>([]);
  const [enquiries, setEnquiries] = useState<any[]>([]);
  const [settingsForm, setSettingsForm] = useState<Record<string, string>>({});
  const [seoData, setSeoData] = useState<{ metadata: any[]; redirects: any[] }>({ metadata: [], redirects: [] });
  const [newRedirect, setNewRedirect] = useState({ from_path: '', to_path: '', status_code: 301 });
  const [backups, setBackups] = useState<any[]>([]);
  const [statusData, setStatusData] = useState<any>(null);
  const [users, setUsers] = useState<any[]>([]);
  const [newUser, setNewUser] = useState({ name: '', email: '', password: '', role: 'editor' });
  const [profileForm, setProfileForm] = useState({ name: '', email: '', current_password: '', new_password: '' });
  const [toast, setToast] = useState('');
  const [activeDetail, setActiveDetail] = useState<DetailPayload | null>(null);

  const openBookingDetail = (b: any) => {
    const cleanPhone = String(b.phone || '').replace(/[^0-9+]/g, '');
    setActiveDetail({
      badge: `Booking Request · ${b.reference_code}`,
      title: b.full_name,
      subtitle: `${b.lesson_type} · ${b.pickup_location}`,
      statusLabel: b.status,
      statusTone: b.status === 'completed' || b.status === 'scheduled' ? 'emerald' : b.status === 'cancelled' ? 'red' : 'amber',
      fields: [
        { label: 'Reference Code', value: b.reference_code, mono: true },
        { label: 'Full Name', value: b.full_name },
        { label: 'Phone / WhatsApp', value: b.phone, mono: true },
        { label: 'Email Address', value: b.email },
        { label: 'Requested Lesson Type', value: b.lesson_type },
        { label: 'Pickup Location', value: b.pickup_location },
        { label: 'Preferred Date', value: b.preferred_date || 'Flexible' },
        { label: 'Preferred Time Slot', value: b.preferred_time || 'Flexible' },
        { label: 'Status', value: String(b.status || 'new').toUpperCase() },
        { label: 'Submitted From', value: b.source_page || '/book-lessons', mono: true },
        { label: 'Submitted At', value: b.created_at, mono: true },
        { label: 'Last Updated', value: b.updated_at || b.created_at, mono: true },
      ],
      sections: [
        ...(b.additional_info ? [{ title: 'Customer Additional Information', content: b.additional_info }] : []),
        { title: 'Internal Instructor Notes', content: b.internal_notes || 'No internal notes recorded yet.' },
      ],
      actions: [
        ...(cleanPhone ? [{ label: `Call ${b.phone}`, href: `tel:${cleanPhone}`, tone: 'navy' as const }] : []),
        ...(b.email ? [{ label: 'Email Customer', href: `mailto:${b.email}`, tone: 'outline' as const }] : []),
      ],
    });
  };

  const openEnquiryDetail = (eq: any) => {
    const cleanPhone = String(eq.phone || '').replace(/[^0-9+]/g, '');
    setActiveDetail({
      badge: `Contact Enquiry #${eq.id}`,
      title: eq.full_name,
      subtitle: `${eq.interested_service || 'General Enquiry'} · ${eq.location || 'Harrogate'}`,
      statusLabel: eq.status,
      statusTone: eq.status === 'resolved' ? 'emerald' : eq.status === 'archived' ? 'slate' : 'amber',
      fields: [
        { label: 'Enquiry ID', value: `#${eq.id}`, mono: true },
        { label: 'Full Name', value: eq.full_name },
        { label: 'Email Address', value: eq.email },
        { label: 'Phone Number', value: eq.phone, mono: true },
        { label: 'Interested Service', value: eq.interested_service || 'General' },
        { label: 'Customer Location', value: eq.location || 'Not stated' },
        { label: 'Source Page', value: eq.source_page || '/contact', mono: true },
        { label: 'Received At', value: eq.created_at, mono: true },
      ],
      sections: [
        { title: 'Full Customer Message', content: eq.message },
        { title: 'Internal Notes', content: eq.internal_notes || 'No internal notes recorded yet.' },
      ],
      actions: [
        ...(cleanPhone ? [{ label: `Call ${eq.phone}`, href: `tel:${cleanPhone}`, tone: 'navy' as const }] : []),
        ...(eq.email ? [{ label: 'Reply via Email', href: `mailto:${eq.email}`, tone: 'primary' as const }] : []),
      ],
    });
  };

  const openSystemDetail = () => {
    if (!overview) return;
    setActiveDetail({
      badge: 'Live System & Database',
      title: 'Novus Driving School Platform Status',
      subtitle: overview.system?.engine || 'SQLite',
      statusLabel: 'Healthy & Connected',
      statusTone: 'emerald',
      fields: [
        { label: 'Database Engine', value: overview.system?.engine || 'SQLite' },
        { label: 'Database Target', value: overview.system?.dbPath || '', mono: true, fullWidth: true },
        { label: 'Node.js Runtime', value: overview.system?.nodeVersion || '', mono: true },
        { label: 'Process Uptime', value: `${overview.system?.uptimeSeconds || 0}s` },
        { label: 'Published 20 km Locations', value: `${overview.stats.publishedLocations} / ${overview.stats.totalLocations}` },
        { label: 'Published Services', value: `${overview.stats.publishedServices} / ${overview.stats.totalServices}` },
        { label: 'Verified Reviews', value: String(overview.stats.publishedReviews) },
        { label: 'Published FAQs', value: String(overview.stats.totalFaqs) },
        { label: 'HD Media Assets', value: String(overview.stats.totalMedia) },
        { label: 'Core Pages / SEO Routes', value: `${overview.stats.totalPages || 5} pages · ${overview.stats.totalSeoRoutes || 8} SEO profiles` },
      ],
      actions: [
        { label: 'Open XML Sitemap', href: '/sitemap.xml', tone: 'outline' },
        { label: 'API Health JSON', href: '/api/health', tone: 'navy' },
      ],
    });
  };

  useEffect(() => {
    if (!checking && !admin) navigate('/admin/login', { replace: true });
  }, [admin, checking, navigate]);

  useEffect(() => {
    if (admin) {
      setProfileForm((p) => ({ ...p, name: admin.name, email: admin.email }));
    }
  }, [admin]);

  const notify = (m: string) => {
    setToast(m);
    setTimeout(() => setToast(''), 3500);
  };

  const loadTabData = async (t: TabKey) => {
    if (!admin) return;
    if (t === 'overview') setOverview(await apiRequest('/api/admin/overview'));
    else if (t === 'bookings') setBookings(await apiRequest('/api/admin/bookings'));
    else if (t === 'enquiries') setEnquiries(await apiRequest('/api/admin/enquiries'));
    else if (t === 'settings') {
      const r = await apiRequest<{ settings: Record<string, string> }>('/api/admin/settings');
      setSettingsForm(r.settings);
    } else if (t === 'seo') setSeoData(await apiRequest('/api/admin/seo'));
    else if (t === 'backups') {
      setBackups(await apiRequest('/api/admin/backups'));
      setStatusData(await apiRequest('/api/admin/status'));
    } else if (t === 'users') {
      if (admin.role === 'super_admin') {
        setUsers(await apiRequest('/api/admin/users'));
      }
    }
  };

  useEffect(() => {
    if (admin) loadTabData(tab).catch(() => {});
  }, [tab, admin]);

  if (checking || !admin) {
    return <div className="min-h-screen flex items-center justify-center bg-[#F7F8FA] text-sm text-slate-500">Verifying admin session...</div>;
  }

  const navItems: { key: TabKey; label: string; icon: React.ReactNode }[] = [
    { key: 'overview', label: 'Dashboard Overview', icon: <LayoutDashboard className="w-4 h-4" /> },
    { key: 'bookings', label: 'Booking Requests', icon: <CalendarCheck className="w-4 h-4" /> },
    { key: 'enquiries', label: 'Enquiries', icon: <Mail className="w-4 h-4" /> },
    { key: 'services', label: 'Services Manager', icon: <Car className="w-4 h-4" /> },
    { key: 'locations', label: '20 km Locations & SEO', icon: <MapPin className="w-4 h-4" /> },
    { key: 'pages', label: 'Homepage, About & Pages', icon: <FileText className="w-4 h-4" /> },
    { key: 'reviews', label: 'Reviews Manager', icon: <Star className="w-4 h-4" /> },
    { key: 'faqs', label: 'FAQ Manager', icon: <HelpCircle className="w-4 h-4" /> },
    { key: 'media', label: 'Image Library', icon: <ImageIcon className="w-4 h-4" /> },
    { key: 'settings', label: 'Settings & Branding', icon: <Settings className="w-4 h-4" /> },
    { key: 'seo', label: 'SEO, Sitemap & Redirects', icon: <Globe className="w-4 h-4" /> },
    { key: 'users', label: 'Users & Admin Profile', icon: <Users className="w-4 h-4" /> },
    { key: 'backups', label: 'SQLite Backups & Status', icon: <Database className="w-4 h-4" /> },
  ];

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiRequest('/api/admin/settings', { method: 'PUT', body: JSON.stringify({ settings: settingsForm }) });
    await refreshSite();
    notify('Website settings & branding saved to SQLite!');
  };

  const handleBackupNow = async () => {
    const b = await apiRequest<{ filename: string }>('/api/admin/backups', { method: 'POST' });
    await loadTabData('backups');
    notify(`SQLite backup created: ${b.filename}`);
  };

  return (
    <>
      <SEOHead title="Admin Dashboard | Novus Driving School" noIndex />
      <div className="min-h-screen bg-[#F1F5F9] flex">
        {/* Sidebar */}
        <aside
          className={`fixed lg:static inset-y-0 left-0 z-40 w-64 bg-[#020A2E] text-slate-200 flex flex-col transition-transform ${
            sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
          }`}
        >
          <div className="p-4 border-b border-white/10 flex items-center justify-between">
            <div className="bg-white rounded-xl px-3 py-2">
              <NovusLogo height={28} />
            </div>
            <button type="button" onClick={() => setSidebarOpen(false)} className="lg:hidden text-slate-300">
              <X className="w-5 h-5" />
            </button>
          </div>
          <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
            {navItems.map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => {
                  setTab(item.key);
                  setSidebarOpen(false);
                }}
                className={`w-full px-3 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-2.5 transition-colors cursor-pointer ${
                  tab === item.key ? 'bg-[#BB0F0D] text-white font-bold shadow-sm' : 'text-slate-300 hover:bg-white/10 hover:text-white'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            ))}
          </nav>
          <div className="p-3 border-t border-white/10 space-y-2 text-xs">
            <Link to="/" className="w-full px-3 py-2 rounded-lg bg-white/10 hover:bg-white/15 flex items-center justify-center gap-1.5 font-semibold text-white">
              View Live Website <ExternalLink className="w-3.5 h-3.5" />
            </Link>
            <button
              type="button"
              onClick={async () => { await logout(); navigate('/admin/login'); }}
              className="w-full px-3 py-2 rounded-lg text-red-300 hover:bg-red-500/15 flex items-center justify-center gap-1.5 font-semibold cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" /> Sign Out
            </button>
          </div>
        </aside>

        {/* Main Content */}
        <div className="flex-1 flex flex-col min-w-0">
          <header className="bg-white border-b border-slate-200 px-4 sm:px-6 h-16 flex items-center justify-between gap-4 sticky top-0 z-30">
            <div className="flex items-center gap-3">
              <button type="button" onClick={() => setSidebarOpen(true)} className="lg:hidden p-2 rounded-lg border border-slate-200">
                <Menu className="w-5 h-5" />
              </button>
              <div>
                <div className="text-sm font-extrabold text-[#020A2E]">Novus Driving School CMS</div>
                <div className="text-[11px] text-slate-500">Signed in as {admin.name} ({admin.role})</div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {toast && <span className="px-3 py-1.5 rounded-lg bg-emerald-100 text-emerald-800 text-xs font-bold">{toast}</span>}
              <button
                type="button"
                onClick={handleBackupNow}
                className="px-3 py-2 rounded-lg border border-slate-300 hover:border-[#020A2E] text-xs font-bold text-[#020A2E] inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Database className="w-3.5 h-3.5" /> Backup DB
              </button>
            </div>
          </header>

          <main key={tab} className="p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto space-y-6 animate-admin-rise">
            {/* OVERVIEW */}
            {tab === 'overview' && overview && (
              <div className="space-y-6">
                <AdminAnalyticsCharts
                  overview={overview}
                  onNavigateTab={setTab}
                  onInspectSystem={openSystemDetail}
                />

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3 shadow-2xs">
                    <div className="flex justify-between items-center">
                      <h3 className="font-extrabold text-sm text-[#020A2E]">Recent Booking Requests</h3>
                      <button type="button" onClick={() => setTab('bookings')} className="text-xs font-bold text-[#BB0F0D] hover:underline cursor-pointer">View all →</button>
                    </div>
                    {overview.recentBookings.length === 0 ? (
                      <p className="text-xs text-slate-500">No booking requests submitted yet.</p>
                    ) : (
                      overview.recentBookings.map((b: any) => (
                        <div key={b.id} className="p-3 rounded-xl bg-[#F7F8FA] hover:bg-slate-100 transition-colors text-xs flex justify-between items-center gap-2">
                          <div className="min-w-0">
                            <div className="font-bold text-[#020A2E] truncate">{b.full_name} · <span className="text-[#BB0F0D] font-mono">{b.reference_code}</span></div>
                            <div className="text-slate-500 truncate">{b.lesson_type} · {b.pickup_location}</div>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 font-bold capitalize">{b.status}</span>
                            <button
                              type="button"
                              onClick={() => openBookingDetail(b)}
                              className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 hover:bg-[#020A2E] hover:text-white text-[#020A2E] font-bold inline-flex items-center gap-1 transition-colors cursor-pointer"
                            >
                              <Eye className="w-3 h-3" /> Details
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>

                  <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3 shadow-2xs">
                    <div className="flex justify-between items-center">
                      <h3 className="font-extrabold text-sm text-[#020A2E]">Recent Enquiries</h3>
                      <button type="button" onClick={() => setTab('enquiries')} className="text-xs font-bold text-[#BB0F0D] hover:underline cursor-pointer">View all →</button>
                    </div>
                    {overview.recentEnquiries.length === 0 ? (
                      <p className="text-xs text-slate-500">No enquiries submitted yet.</p>
                    ) : (
                      overview.recentEnquiries.map((eq: any) => (
                        <div key={eq.id} className="p-3 rounded-xl bg-[#F7F8FA] hover:bg-slate-100 transition-colors text-xs flex justify-between items-center gap-2">
                          <div className="min-w-0">
                            <div className="font-bold text-[#020A2E] truncate">{eq.full_name}</div>
                            <div className="text-slate-500 truncate">{eq.interested_service || 'General'} · {eq.location || eq.phone}</div>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <span className="px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 font-bold capitalize">{eq.status}</span>
                            <button
                              type="button"
                              onClick={() => openEnquiryDetail(eq)}
                              className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 hover:bg-[#020A2E] hover:text-white text-[#020A2E] font-bold inline-flex items-center gap-1 transition-colors cursor-pointer"
                            >
                              <Eye className="w-3 h-3" /> Details
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                {/* Recent Activity Feed with View Details */}
                {overview.recentLogs?.length > 0 && (
                  <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-2.5 shadow-2xs">
                    <div className="flex justify-between items-center">
                      <h3 className="font-extrabold text-sm text-[#020A2E]">Recent Admin Activity Log</h3>
                      <button type="button" onClick={() => setTab('backups')} className="text-xs font-bold text-[#BB0F0D] hover:underline cursor-pointer">Full Audit Log →</button>
                    </div>
                    <div className="divide-y divide-slate-100">
                      {overview.recentLogs.slice(0, 6).map((log: any) => (
                        <div key={log.id} className="py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                          <div className="min-w-0">
                            <span className="font-bold text-[#020A2E]">{log.admin_email}</span>{' '}
                            <span className="px-1.5 py-0.5 rounded bg-slate-100 text-[10px] font-bold uppercase text-slate-600 mx-1">{log.action}</span>
                            <span className="text-slate-600">{log.details}</span>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <span className="text-[11px] text-slate-400 font-mono">{log.created_at}</span>
                            <button
                              type="button"
                              onClick={() =>
                                setActiveDetail({
                                  badge: `Audit Log #${log.id}`,
                                  title: `${log.action.toUpperCase()} · ${log.entity_type}`,
                                  subtitle: log.admin_email,
                                  statusLabel: log.action,
                                  statusTone: 'navy',
                                  fields: [
                                    { label: 'Audit Entry ID', value: `#${log.id}`, mono: true },
                                    { label: 'Admin Email', value: log.admin_email },
                                    { label: 'Action', value: log.action },
                                    { label: 'Entity Type', value: log.entity_type, mono: true },
                                    { label: 'Entity ID', value: String(log.entity_id || '—'), mono: true },
                                    { label: 'Timestamp', value: log.created_at, mono: true },
                                  ],
                                  sections: [{ title: 'Recorded Details', content: log.details || 'No extra details.' }],
                                })
                              }
                              className="px-2 py-1 rounded-lg bg-[#F7F8FA] hover:bg-[#020A2E] hover:text-white text-[#020A2E] text-[11px] font-bold inline-flex items-center gap-1 transition-colors cursor-pointer"
                            >
                              <Eye className="w-3 h-3" /> Details
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* BOOKING REQUESTS */}
            {tab === 'bookings' && (
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <h2 className="text-xl font-extrabold text-[#020A2E]">Booking Requests ({bookings.length})</h2>
                  <a href="/api/admin/bookings/export.csv" className="px-4 py-2 rounded-xl bg-[#020A2E] text-white text-xs font-bold inline-flex items-center gap-1.5">
                    <Download className="w-4 h-4" /> Export CSV
                  </a>
                </div>
                <div className="space-y-3">
                  {bookings.length === 0 && <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-xs text-slate-500">No booking requests yet.</div>}
                  {bookings.map((b) => (
                    <div key={b.id} className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3 text-xs">
                      <div className="flex flex-wrap justify-between gap-2">
                        <div>
                          <span className="font-mono font-bold text-[#BB0F0D] mr-2">{b.reference_code}</span>
                          <span className="font-extrabold text-sm text-[#020A2E]">{b.full_name}</span>
                          <span className="text-slate-500 ml-2">{b.phone} · {b.email}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => openBookingDetail(b)}
                            className="px-2.5 py-1.5 rounded-lg bg-[#F5F4F0] hover:bg-[#020A2E] hover:text-white text-[#020A2E] font-bold inline-flex items-center gap-1 transition-colors cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5" /> View Details
                          </button>
                          <select
                            value={b.status}
                            onChange={async (e) => {
                              await apiRequest(`/api/admin/bookings/${b.id}`, { method: 'PUT', body: JSON.stringify({ status: e.target.value }) });
                              loadTabData('bookings');
                              notify('Booking status updated.');
                            }}
                            className="px-2.5 py-1 rounded-lg border border-slate-300 font-bold"
                          >
                            {['new', 'contacted', 'scheduled', 'completed', 'cancelled'].map((s) => (
                              <option key={s} value={s}>{s}</option>
                            ))}
                          </select>
                          <button
                            type="button"
                            onClick={async () => { await apiRequest(`/api/admin/bookings/${b.id}`, { method: 'DELETE' }); loadTabData('bookings'); }}
                            className="p-1.5 rounded-lg border border-slate-200 text-red-600 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 bg-[#F7F8FA] p-3 rounded-xl">
                        <div><b>Lesson:</b> {b.lesson_type}</div>
                        <div><b>Pickup:</b> {b.pickup_location}</div>
                        <div><b>Preferred:</b> {b.preferred_date || 'Flexible'} ({b.preferred_time})</div>
                      </div>
                      {b.additional_info && <p className="text-slate-600">{b.additional_info}</p>}
                      <div className="flex gap-2">
                        <input
                          defaultValue={b.internal_notes || ''}
                          placeholder="Add internal instructor notes..."
                          onBlur={async (e) => {
                            await apiRequest(`/api/admin/bookings/${b.id}`, { method: 'PUT', body: JSON.stringify({ internal_notes: e.target.value }) });
                            notify('Notes saved.');
                          }}
                          className="flex-1 px-3 py-1.5 rounded-lg border border-slate-300"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ENQUIRIES */}
            {tab === 'enquiries' && (
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <h2 className="text-xl font-extrabold text-[#020A2E]">Contact Enquiries ({enquiries.length})</h2>
                  <a href="/api/admin/enquiries/export.csv" className="px-4 py-2 rounded-xl bg-[#020A2E] text-white text-xs font-bold inline-flex items-center gap-1.5">
                    <Download className="w-4 h-4" /> Export CSV
                  </a>
                </div>
                <div className="space-y-3">
                  {enquiries.length === 0 && <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-xs text-slate-500">No enquiries yet.</div>}
                  {enquiries.map((eq) => (
                    <div key={eq.id} className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3 text-xs">
                      <div className="flex flex-wrap justify-between gap-2">
                        <div>
                          <span className="font-extrabold text-sm text-[#020A2E]">{eq.full_name}</span>
                          <span className="text-slate-500 ml-2">{eq.phone} · {eq.email}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => openEnquiryDetail(eq)}
                            className="px-2.5 py-1.5 rounded-lg bg-[#F5F4F0] hover:bg-[#020A2E] hover:text-white text-[#020A2E] font-bold inline-flex items-center gap-1 transition-colors cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5" /> View Details
                          </button>
                          <select
                            value={eq.status}
                            onChange={async (e) => {
                              await apiRequest(`/api/admin/enquiries/${eq.id}`, { method: 'PUT', body: JSON.stringify({ status: e.target.value }) });
                              loadTabData('enquiries');
                              notify('Enquiry status updated.');
                            }}
                            className="px-2.5 py-1 rounded-lg border border-slate-300 font-bold"
                          >
                            {['new', 'contacted', 'in_progress', 'resolved', 'archived'].map((s) => (
                              <option key={s} value={s}>{s}</option>
                            ))}
                          </select>
                          <button
                            type="button"
                            onClick={async () => { await apiRequest(`/api/admin/enquiries/${eq.id}`, { method: 'DELETE' }); loadTabData('enquiries'); }}
                            className="p-1.5 rounded-lg border border-slate-200 text-red-600 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                      <div className="text-slate-500"><b>Service:</b> {eq.interested_service || 'General'} · <b>Area:</b> {eq.location || 'Not stated'} · <b>Received:</b> {eq.created_at}</div>
                      <p className="bg-[#F7F8FA] p-3 rounded-xl text-slate-700">{eq.message}</p>
                      <input
                        defaultValue={eq.internal_notes || ''}
                        placeholder="Internal notes (auto-saves on blur)..."
                        onBlur={async (e) => {
                          await apiRequest(`/api/admin/enquiries/${eq.id}`, { method: 'PUT', body: JSON.stringify({ internal_notes: e.target.value }) });
                          notify('Enquiry notes saved.');
                        }}
                        className="w-full px-3 py-1.5 rounded-lg border border-slate-300"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {tab === 'services' && <AdminServicesPanel onChanged={refreshSite} onViewDetail={setActiveDetail} />}
            {tab === 'locations' && <AdminLocationsPanel onChanged={refreshSite} onViewDetail={setActiveDetail} />}
            {tab === 'pages' && <AdminPagesPanel onChanged={refreshSite} onViewDetail={setActiveDetail} />}
            {tab === 'reviews' && <AdminReviewsPanel onViewDetail={setActiveDetail} />}
            {tab === 'faqs' && <AdminFaqsPanel onViewDetail={setActiveDetail} />}
            {tab === 'media' && <AdminMediaPanel onViewDetail={setActiveDetail} />}

            {/* SETTINGS & BRANDING */}
            {tab === 'settings' && (
              <form onSubmit={handleSaveSettings} className="bg-white rounded-2xl border border-slate-200 p-6 space-y-5 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-xl font-extrabold text-[#020A2E]">Website Settings, Contact &amp; Branding</h2>
                  <button
                    type="button"
                    onClick={() =>
                      setActiveDetail({
                        badge: 'Global Configuration',
                        title: settingsForm.business_name || 'Novus Driving School',
                        subtitle: settingsForm.site_url || '',
                        statusLabel: 'Active Live Config',
                        statusTone: 'emerald',
                        imageUrl: settingsForm.logo_url || '/images/novus-logo.png',
                        liveUrl: '/',
                        fields: Object.entries(settingsForm).map(([k, v]) => ({
                          label: k.replace(/_/g, ' '),
                          value: v,
                          mono: k.includes('url') || k.includes('phone') || k.includes('color') || k.includes('lat') || k.includes('lng'),
                        })),
                      })
                    }
                    className="px-3.5 py-2 rounded-xl bg-[#F5F4F0] hover:bg-[#020A2E] hover:text-white text-[#020A2E] font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" /> View All Settings Details
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {[
                    ['business_name', 'Business Name'],
                    ['instructor_name', 'Lead Instructor Name'],
                    ['address_line', 'Business Address'],
                    ['phone_display', 'Phone Display'],
                    ['phone_international', 'Phone International'],
                    ['whatsapp_number', 'WhatsApp Digits (no +)'],
                    ['email', 'Public Email'],
                    ['google_rating', 'Verified Google Rating'],
                    ['google_review_count', 'Google Review Count'],
                    ['logo_url', 'Custom Logo URL (blank = Vector NOVUS SVG)'],
                    ['site_url', 'Canonical Site URL'],
                    ['hours_monday', 'Monday Hours'],
                    ['hours_thursday', 'Thursday Hours'],
                    ['hours_friday', 'Friday Hours'],
                    ['hours_saturday', 'Saturday Hours'],
                    ['hours_sunday', 'Sunday Hours'],
                  ].map(([k, label]) => (
                    <div key={k}>
                      <label className="font-bold text-[#020A2E] block mb-1">{label}</label>
                      <input
                        value={settingsForm[k] || ''}
                        onChange={(e) => setSettingsForm({ ...settingsForm, [k]: e.target.value })}
                        className="w-full px-3 py-2 rounded-lg border border-slate-300"
                      />
                    </div>
                  ))}
                </div>
                <div>
                  <label className="font-bold text-[#020A2E] block mb-1">Pricing / Rates Guidance Note</label>
                  <textarea rows={2} value={settingsForm.pricing_note || ''} onChange={(e) => setSettingsForm({ ...settingsForm, pricing_note: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300" />
                </div>
                <button type="submit" className="px-5 py-2.5 rounded-xl bg-[#BB0F0D] text-white font-bold inline-flex items-center gap-1.5 cursor-pointer">
                  <Save className="w-4 h-4" /> Save All Settings
                </button>
              </form>
            )}

            {/* SEO, SITEMAP & REDIRECTS */}
            {tab === 'seo' && (
              <div className="space-y-6">
                <div className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div>
                    <h2 className="text-lg font-extrabold text-[#020A2E]">Technical SEO, XML Sitemap &amp; Redirects</h2>
                    <p className="text-slate-500">Live XML Sitemap &amp; Robots.txt automatically reflect all published pages, services, and 20 km locations.</p>
                  </div>
                  <div className="flex gap-2">
                    <a href="/sitemap.xml" target="_blank" rel="noreferrer" className="px-3.5 py-2 rounded-lg bg-[#020A2E] text-white font-bold">Open /sitemap.xml</a>
                    <a href="/robots.txt" target="_blank" rel="noreferrer" className="px-3.5 py-2 rounded-lg border border-slate-300 font-bold text-[#020A2E]">Open /robots.txt</a>
                  </div>
                </div>

                <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3 text-xs">
                  <h3 className="font-extrabold text-sm text-[#020A2E]">Per-Route SEO Titles &amp; Meta Descriptions</h3>
                  {seoData.metadata.map((m) => (
                    <div key={m.id} className="p-3 rounded-xl bg-[#F7F8FA] space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <div className="font-mono font-bold text-[#BB0F0D]">{m.route_path}</div>
                        <button
                          type="button"
                          onClick={() =>
                            setActiveDetail({
                              badge: 'SEO Route Profile',
                              title: m.route_path,
                              subtitle: m.canonical_url || m.route_path,
                              statusLabel: m.robots || 'index,follow',
                              statusTone: 'emerald',
                              imageUrl: m.og_image || undefined,
                              liveUrl: m.route_path,
                              fields: [
                                { label: 'Route Path', value: m.route_path, mono: true },
                                { label: 'Robots Directive', value: m.robots || 'index,follow', mono: true },
                                { label: 'Title Length', value: `${(m.seo_title || '').length} chars (ideal: 50–65)` },
                                { label: 'Meta Desc Length', value: `${(m.meta_description || '').length} chars (ideal: 120–160)` },
                                { label: 'Canonical URL', value: m.canonical_url || '', mono: true, fullWidth: true },
                                { label: 'SEO Title', value: m.seo_title || '', fullWidth: true },
                                { label: 'Meta Description', value: m.meta_description || '', fullWidth: true },
                                { label: 'OG Title', value: m.og_title || '', fullWidth: true },
                                { label: 'OG Description', value: m.og_description || '', fullWidth: true },
                              ],
                            })
                          }
                          className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 hover:bg-[#020A2E] hover:text-white text-[#020A2E] text-[11px] font-bold inline-flex items-center gap-1 transition-colors cursor-pointer"
                        >
                          <Eye className="w-3 h-3" /> View Details
                        </button>
                      </div>
                      <input
                        defaultValue={m.seo_title}
                        onBlur={async (e) => {
                          await apiRequest(`/api/admin/seo/${m.id}`, { method: 'PUT', body: JSON.stringify({ seo_title: e.target.value }) });
                          notify(`Updated title for ${m.route_path}`);
                        }}
                        className="w-full px-3 py-1.5 rounded-lg border border-slate-300 bg-white font-semibold"
                      />
                      <textarea
                        rows={2}
                        defaultValue={m.meta_description}
                        onBlur={async (e) => {
                          await apiRequest(`/api/admin/seo/${m.id}`, { method: 'PUT', body: JSON.stringify({ meta_description: e.target.value }) });
                          notify(`Updated meta description for ${m.route_path}`);
                        }}
                        className="w-full px-3 py-1.5 rounded-lg border border-slate-300 bg-white"
                      />
                    </div>
                  ))}
                </div>

                <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3 text-xs">
                  <h3 className="font-extrabold text-sm text-[#020A2E]">301 / 302 Redirect Manager</h3>
                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      await apiRequest('/api/admin/redirects', { method: 'POST', body: JSON.stringify(newRedirect) });
                      setNewRedirect({ from_path: '', to_path: '', status_code: 301 });
                      loadTabData('seo');
                      notify('Redirect created.');
                    }}
                    className="grid grid-cols-1 sm:grid-cols-4 gap-2"
                  >
                    <input required placeholder="From (e.g. /old-page)" value={newRedirect.from_path} onChange={(e) => setNewRedirect({ ...newRedirect, from_path: e.target.value })} className="px-3 py-2 rounded-lg border border-slate-300" />
                    <input required placeholder="To (e.g. /driving-lessons)" value={newRedirect.to_path} onChange={(e) => setNewRedirect({ ...newRedirect, to_path: e.target.value })} className="px-3 py-2 rounded-lg border border-slate-300" />
                    <select value={newRedirect.status_code} onChange={(e) => setNewRedirect({ ...newRedirect, status_code: Number(e.target.value) })} className="px-3 py-2 rounded-lg border border-slate-300">
                      <option value={301}>301 Permanent</option><option value={302}>302 Temporary</option>
                    </select>
                    <button type="submit" className="px-3 py-2 rounded-lg bg-[#020A2E] text-white font-bold cursor-pointer">Add Redirect</button>
                  </form>
                  {seoData.redirects.map((r) => (
                    <div key={r.id} className="flex justify-between items-center p-2.5 rounded-lg bg-[#F7F8FA]">
                      <span><code>{r.from_path}</code> → <code>{r.to_path}</code> ({r.status_code})</span>
                      <button type="button" onClick={async () => { await apiRequest(`/api/admin/redirects/${r.id}`, { method: 'DELETE' }); loadTabData('seo'); }} className="text-red-600 cursor-pointer"><Trash2 className="w-3.5 h-3.5" /></button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* USERS & ADMIN PROFILE */}
            {tab === 'users' && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 text-xs">
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    await apiRequest('/api/auth/profile', { method: 'PUT', body: JSON.stringify(profileForm) });
                    await refreshMe();
                    setProfileForm((p) => ({ ...p, current_password: '', new_password: '' }));
                    notify('Admin profile updated.');
                  }}
                  className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3"
                >
                  <h2 className="text-lg font-extrabold text-[#020A2E]">My Admin Profile</h2>
                  <input required placeholder="Full Name" value={profileForm.name} onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300" />
                  <input required type="email" placeholder="Email" value={profileForm.email} onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300" />
                  <input type="password" placeholder="Current Password (only to change password)" value={profileForm.current_password} onChange={(e) => setProfileForm({ ...profileForm, current_password: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300" />
                  <input type="password" placeholder="New Password (min 8 chars)" value={profileForm.new_password} onChange={(e) => setProfileForm({ ...profileForm, new_password: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300" />
                  <button type="submit" className="px-4 py-2 rounded-xl bg-[#020A2E] text-white font-bold cursor-pointer">Update Profile</button>
                </form>

                {admin.role === 'super_admin' && (
                  <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
                    <h2 className="text-lg font-extrabold text-[#020A2E]">Admin Users</h2>
                    <form
                      onSubmit={async (e) => {
                        e.preventDefault();
                        await apiRequest('/api/admin/users', { method: 'POST', body: JSON.stringify(newUser) });
                        setNewUser({ name: '', email: '', password: '', role: 'editor' });
                        loadTabData('users');
                        notify('Admin user created.');
                      }}
                      className="space-y-2"
                    >
                      <input required placeholder="Name" value={newUser.name} onChange={(e) => setNewUser({ ...newUser, name: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300" />
                      <input required type="email" placeholder="Email" value={newUser.email} onChange={(e) => setNewUser({ ...newUser, email: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300" />
                      <div className="grid grid-cols-2 gap-2">
                        <input required type="password" placeholder="Password (8+)" value={newUser.password} onChange={(e) => setNewUser({ ...newUser, password: e.target.value })} className="px-3 py-2 rounded-lg border border-slate-300" />
                        <select value={newUser.role} onChange={(e) => setNewUser({ ...newUser, role: e.target.value })} className="px-3 py-2 rounded-lg border border-slate-300">
                          <option value="editor">Editor</option><option value="super_admin">Super Admin</option><option value="viewer">Viewer</option>
                        </select>
                      </div>
                      <button type="submit" className="px-4 py-2 rounded-xl bg-[#BB0F0D] text-white font-bold cursor-pointer">Add Admin User</button>
                    </form>
                    <div className="space-y-2 pt-2 border-t border-slate-100">
                      {users.map((u) => (
                        <div key={u.id} className="flex justify-between items-center p-2.5 rounded-lg bg-[#F7F8FA] gap-2">
                          <div><b>{u.name}</b> ({u.email}) · <span className="uppercase text-[10px] font-bold">{u.role}</span></div>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                setActiveDetail({
                                  badge: `Admin Account · ${u.role}`,
                                  title: u.name,
                                  subtitle: u.email,
                                  statusLabel: u.is_active ? 'Active' : 'Inactive',
                                  statusTone: u.is_active ? 'emerald' : 'red',
                                  fields: [
                                    { label: 'User ID', value: `#${u.id}`, mono: true },
                                    { label: 'Full Name', value: u.name },
                                    { label: 'Email', value: u.email },
                                    { label: 'Role', value: u.role.toUpperCase() },
                                    { label: 'Last Login', value: u.last_login_at || 'Never', mono: true },
                                    { label: 'Created At', value: u.created_at || '', mono: true },
                                  ],
                                })
                              }
                              className="px-2 py-1 rounded-md bg-white border border-slate-200 hover:bg-[#020A2E] hover:text-white text-[#020A2E] text-[11px] font-bold inline-flex items-center gap-1 transition-colors cursor-pointer"
                            >
                              <Eye className="w-3 h-3" /> Details
                            </button>
                            {u.id !== admin.id && (
                              <button type="button" onClick={async () => { await apiRequest(`/api/admin/users/${u.id}`, { method: 'DELETE' }); loadTabData('users'); }} className="text-red-600 cursor-pointer"><Trash2 className="w-3.5 h-3.5" /></button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* BACKUPS & SYSTEM STATUS */}
            {tab === 'backups' && (
              <div className="space-y-5 text-xs">
                <div className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-wrap justify-between items-center gap-3">
                  <div>
                    <h2 className="text-lg font-extrabold text-[#020A2E] flex items-center gap-2"><Activity className="w-5 h-5 text-emerald-600" /> SQLite Database Backups &amp; Website Status</h2>
                    {statusData && (
                      <p className="text-slate-500 mt-1">
                        Status: <b className="text-emerald-700">{statusData.status}</b> · Node {statusData.nodeVersion} · DB Size: <b>{Math.round(statusData.dbSizeBytes / 1024)} KB</b> · Uptime: {statusData.uptimeSeconds}s
                      </p>
                    )}
                  </div>
                  <button type="button" onClick={handleBackupNow} className="px-4 py-2.5 rounded-xl bg-[#BB0F0D] text-white font-bold cursor-pointer">
                    Create Hot SQLite Backup Now
                  </button>
                </div>

                <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-2">
                  <h3 className="font-extrabold text-sm text-[#020A2E]">Saved Backup Snapshots</h3>
                  {backups.length === 0 ? (
                    <p className="text-slate-500">No backups created yet. Click the button above to snapshot the SQLite database.</p>
                  ) : (
                    backups.map((b) => (
                      <div key={b.filename} className="flex justify-between items-center p-3 rounded-xl bg-[#F7F8FA] gap-2">
                        <div>
                          <div className="font-mono font-bold text-[#020A2E]">{b.filename}</div>
                          <div className="text-slate-500">{Math.round(b.sizeBytes / 1024)} KB · {b.createdAt}</div>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              setActiveDetail({
                                badge: 'Database Snapshot',
                                title: b.filename,
                                statusLabel: 'Ready to Download',
                                statusTone: 'emerald',
                                fields: [
                                  { label: 'Snapshot Filename', value: b.filename, mono: true, fullWidth: true },
                                  { label: 'File Size', value: `${Math.round(b.sizeBytes / 1024)} KB (${b.sizeBytes.toLocaleString()} bytes)` },
                                  { label: 'Created At', value: b.createdAt, mono: true },
                                  { label: 'Engine', value: statusData?.engine || 'SQLite' },
                                ],
                                actions: [
                                  { label: 'Download Snapshot', href: `/api/admin/backups/${encodeURIComponent(b.filename)}`, tone: 'primary' },
                                ],
                              })
                            }
                            className="px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 hover:bg-[#020A2E] hover:text-white text-[#020A2E] font-bold inline-flex items-center gap-1 transition-colors cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5" /> Details
                          </button>
                          <a href={`/api/admin/backups/${encodeURIComponent(b.filename)}`} className="px-3 py-1.5 rounded-lg bg-[#020A2E] text-white font-bold inline-flex items-center gap-1">
                            <Download className="w-3.5 h-3.5" /> Download
                          </a>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                {statusData?.auditLogs?.length > 0 && (
                  <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-2">
                    <h3 className="font-extrabold text-sm text-[#020A2E]">Recent Admin Audit Log</h3>
                    {statusData.auditLogs.slice(0, 15).map((log: any) => (
                      <div key={log.id} className="flex flex-wrap justify-between items-center gap-2 text-[11px] py-2 border-b border-slate-100">
                        <span><b>{log.admin_email}</b> · {log.action} <code>{log.entity_type}</code> — {log.details}</span>
                        <div className="flex items-center gap-2">
                          <span className="text-slate-400 font-mono">{log.created_at}</span>
                          <button
                            type="button"
                            onClick={() =>
                              setActiveDetail({
                                badge: `Audit Log #${log.id}`,
                                title: `${log.action.toUpperCase()} · ${log.entity_type}`,
                                subtitle: log.admin_email,
                                statusLabel: log.action,
                                statusTone: 'navy',
                                fields: [
                                  { label: 'Audit ID', value: `#${log.id}`, mono: true },
                                  { label: 'Admin Email', value: log.admin_email },
                                  { label: 'Action', value: log.action },
                                  { label: 'Entity Type', value: log.entity_type, mono: true },
                                  { label: 'Entity ID', value: String(log.entity_id || '—'), mono: true },
                                  { label: 'Timestamp', value: log.created_at, mono: true },
                                ],
                                sections: [{ title: 'Recorded Details', content: log.details || 'No extra details.' }],
                              })
                            }
                            className="px-2 py-0.5 rounded bg-[#F7F8FA] hover:bg-[#020A2E] hover:text-white text-[#020A2E] font-bold inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Eye className="w-3 h-3" /> Details
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </main>
        </div>
      </div>

      {/* Global Slide-Over Complete Detail Inspector */}
      <DetailDrawer detail={activeDetail} onClose={() => setActiveDetail(null)} />
    </>
  );
}
