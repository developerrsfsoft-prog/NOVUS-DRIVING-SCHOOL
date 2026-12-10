import React, { useEffect } from 'react';
import { Check, Copy, ExternalLink, X } from 'lucide-react';

export interface DetailField {
  label: string;
  value: React.ReactNode;
  mono?: boolean;
  fullWidth?: boolean;
}

export interface DetailSection {
  title: string;
  content?: string;
  items?: string[];
  faqs?: { question: string; answer: string }[];
  html?: string;
}

export interface DetailPayload {
  badge?: string;
  title: string;
  subtitle?: string;
  statusLabel?: string;
  statusTone?: 'emerald' | 'amber' | 'red' | 'navy' | 'slate';
  imageUrl?: string;
  imageAlt?: string;
  liveUrl?: string;
  fields: DetailField[];
  sections?: DetailSection[];
  actions?: {
    label: string;
    href?: string;
    onClick?: () => void;
    tone?: 'primary' | 'navy' | 'outline';
  }[];
}

export function DetailDrawer({
  detail,
  onClose,
}: {
  detail: DetailPayload | null;
  onClose: () => void;
}) {
  const [copied, setCopied] = React.useState(false);

  useEffect(() => {
    if (!detail) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [detail, onClose]);

  if (!detail) return null;

  const toneClasses: Record<string, string> = {
    emerald: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    amber: 'bg-amber-100 text-amber-800 border-amber-200',
    red: 'bg-red-100 text-red-800 border-red-200',
    navy: 'bg-[#061133] text-white border-[#061133]',
    slate: 'bg-slate-100 text-slate-700 border-slate-200',
  };

  const handleCopySummary = () => {
    const lines = [
      `${detail.title}${detail.subtitle ? ` — ${detail.subtitle}` : ''}`,
      ...detail.fields.map((f) => `${f.label}: ${typeof f.value === 'string' || typeof f.value === 'number' ? f.value : ''}`),
    ].join('\n');
    navigator.clipboard?.writeText(lines);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#03091F]/55 backdrop-blur-[2px] animate-fade-soft"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={detail.title}
    >
      <div
        className="relative w-full max-w-2xl bg-white h-full shadow-2xl border-l border-slate-200 flex flex-col animate-drawer-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Accent Strip */}
        <div className="h-1 w-full bg-gradient-to-r from-[#C8102E] via-[#D4A017] to-[#061133] shrink-0" />

        {/* Drawer Header */}
        <div className="px-6 py-4 bg-[#061133] text-white flex items-start justify-between gap-4 shrink-0">
          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              {detail.badge && (
                <span className="px-2 py-0.5 rounded-xs bg-[#C8102E] text-white text-[10px] font-extrabold uppercase tracking-wider">
                  {detail.badge}
                </span>
              )}
              {detail.statusLabel && (
                <span
                  className={`px-2 py-0.5 rounded-xs border text-[10px] font-extrabold uppercase tracking-wider ${
                    toneClasses[detail.statusTone || 'slate']
                  }`}
                >
                  {detail.statusLabel}
                </span>
              )}
            </div>
            <h3 className="font-display font-bold text-xl leading-snug break-words">{detail.title}</h3>
            {detail.subtitle && <p className="text-xs text-slate-300 break-all">{detail.subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close details"
            className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-[#F8F9FB]">
          {/* Optional Full-Clarity Image Preview */}
          {detail.imageUrl && (
            <div className="rounded-xl overflow-hidden border border-slate-200 bg-white shadow-xs">
              <img
                src={detail.imageUrl}
                alt={detail.imageAlt || detail.title}
                className="w-full max-h-60 object-cover"
              />
              {detail.imageAlt && (
                <div className="px-3.5 py-2 text-[11px] text-slate-500 border-t border-slate-100 bg-white">
                  <strong className="text-[#061133]">Alt text:</strong> {detail.imageAlt}
                </div>
              )}
            </div>
          )}

          {/* Structured Key-Value Grid */}
          <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 shadow-2xs">
            <div className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400 mb-3">
              Complete Record Details
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {detail.fields.map((f, idx) => (
                <div
                  key={idx}
                  className={`p-3 rounded-lg bg-[#F7F8FA] border border-slate-100 ${
                    f.fullWidth ? 'sm:col-span-2' : ''
                  }`}
                >
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                    {f.label}
                  </div>
                  <div
                    className={`text-xs font-semibold text-[#061133] break-words ${
                      f.mono ? 'font-mono text-[11px]' : ''
                    }`}
                  >
                    {f.value || <span className="text-slate-400 italic">Not specified</span>}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Long-Form Sections */}
          {detail.sections?.map((sec, idx) => (
            <div key={idx} className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 shadow-2xs space-y-2.5">
              <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#061133] border-b border-slate-100 pb-2">
                {sec.title}
              </h4>
              {sec.content && (
                <p className="text-xs text-slate-700 leading-relaxed whitespace-pre-wrap">{sec.content}</p>
              )}
              {sec.items && sec.items.length > 0 && (
                <ul className="space-y-1.5">
                  {sec.items.map((item, i) => (
                    <li key={i} className="text-xs text-slate-700 flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#C8102E] mt-1.5 shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              )}
              {sec.faqs && sec.faqs.length > 0 && (
                <div className="space-y-2.5">
                  {sec.faqs.map((faq, i) => (
                    <div key={i} className="p-3 rounded-lg bg-[#F7F8FA] border border-slate-100 space-y-1">
                      <div className="text-xs font-bold text-[#061133]">Q: {faq.question}</div>
                      <div className="text-xs text-slate-600 leading-relaxed">{faq.answer}</div>
                    </div>
                  ))}
                </div>
              )}
              {sec.html && (
                <pre className="text-[11px] font-mono bg-slate-900 text-slate-100 p-3 rounded-lg overflow-x-auto max-h-60">
                  {sec.html}
                </pre>
              )}
            </div>
          ))}
        </div>

        {/* Sticky Drawer Footer */}
        <div className="px-6 py-3.5 bg-white border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 shrink-0">
          <button
            type="button"
            onClick={handleCopySummary}
            className="px-3.5 py-2 rounded-lg border border-slate-200 hover:border-[#061133] text-xs font-bold text-[#061133] inline-flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? 'Copied Details' : 'Copy Summary'}
          </button>

          <div className="flex flex-wrap items-center gap-2">
            {detail.actions?.map((act, i) => {
              const cls =
                act.tone === 'primary'
                  ? 'bg-[#C8102E] hover:bg-[#A00C24] text-white'
                  : act.tone === 'navy'
                    ? 'bg-[#061133] hover:bg-[#0E1E52] text-white'
                    : 'border border-slate-300 hover:border-[#061133] text-[#061133]';
              return act.href ? (
                <a
                  key={i}
                  href={act.href}
                  target={act.href.startsWith('http') || act.href.startsWith('/') ? '_blank' : undefined}
                  rel="noreferrer"
                  className={`px-3.5 py-2 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 transition-colors ${cls}`}
                >
                  {act.label}
                </a>
              ) : (
                <button
                  key={i}
                  type="button"
                  onClick={act.onClick}
                  className={`px-3.5 py-2 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${cls}`}
                >
                  {act.label}
                </button>
              );
            })}
            {detail.liveUrl && (
              <a
                href={detail.liveUrl}
                target="_blank"
                rel="noreferrer"
                className="px-3.5 py-2 rounded-lg bg-[#061133] hover:bg-[#C8102E] text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors"
              >
                Open Live Page <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700 cursor-pointer transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
