import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, Lock, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { NovusLogo } from '../../components/NovusLogo';
import { SEOHead } from '../../components/SEOHead';

export function AdminLoginPage() {
  const { admin, login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (admin) navigate('/admin', { replace: true });
  }, [admin, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
      navigate('/admin', { replace: true });
    } catch (err: any) {
      setError(err?.message || 'Sign in failed. Check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <SEOHead title="Admin Sign In | Novus Driving School CMS" noIndex />
      <div className="min-h-screen bg-gradient-to-br from-[#020A2E] via-[#0B1645] to-[#13225C] flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl border border-slate-200 p-8 sm:p-10 space-y-6">
          <div className="text-center space-y-3">
            <div className="flex justify-center">
              <NovusLogo height={64} />
            </div>
            <h1 className="text-2xl font-extrabold text-[#020A2E]">Admin Dashboard Login</h1>
            <p className="text-xs text-slate-500">
              Protected CMS portal for managing services, 20 km SEO locations, enquiries, bookings, and SQLite backups.
            </p>
          </div>

          {error && (
            <div className="rounded-xl bg-red-50 border border-red-200 p-3.5 text-xs text-red-800 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-[#020A2E] mb-1.5">Admin Email</label>
              <input
                type="email"
                required
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@novusdrivingschool.co.uk"
                className="w-full px-4 py-3 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#BB0F0D]/25 focus:border-[#BB0F0D]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#020A2E] mb-1.5">Password</label>
              <input
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="w-full px-4 py-3 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#BB0F0D]/25 focus:border-[#BB0F0D]"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-xl bg-[#BB0F0D] hover:bg-[#960B0A] disabled:opacity-60 text-white font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <Lock className="w-4 h-4" />
              {loading ? 'Signing In...' : 'Sign In to Dashboard'}
            </button>
          </form>

          <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
              <ShieldCheck className="w-4 h-4" /> HTTP-Only Session Auth
            </span>
            <Link to="/" className="font-semibold text-[#020A2E] hover:text-[#BB0F0D]">
              ← Back to Website
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
