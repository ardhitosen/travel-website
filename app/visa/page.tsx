'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  ChevronDown,
  Clock,
  FileText,
  MessageCircle,
  Search,
  ShieldCheck,
} from 'lucide-react';

interface RawVisa {
  id: number | string;
  name: string;
  description?: string;
  duration?: string;
  processingTime?: string;
  price?: string;
  validity?: string;
  destination?: string;
  country?: string;
  category?: string;
  imageUrl?: string | null;
  image?: string | null;
  requirements?: string[] | string;
  documents?: string[] | string;
  isPopular?: boolean;
  isExpress?: boolean;
}

const WHATSAPP_NUMBER = '6281553548899';

function waLink(msg: string) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`;
}

function toList(raw: string[] | string | null | undefined): string[] {
  if (Array.isArray(raw)) return raw.map(String).filter(Boolean);
  if (typeof raw === 'string') {
    try {
      const p = JSON.parse(raw);
      if (Array.isArray(p)) return p.map(String).filter(Boolean);
    } catch {
      return raw.split(',').map((s) => s.trim()).filter(Boolean);
    }
  }
  return [];
}

export default function VisaPage() {
  const [visas, setVisas] = useState<RawVisa[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCountry, setSelectedCountry] = useState('All');
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    let active = true;
    fetch('/api/visa')
      .then((r) => (r.ok ? r.json() : []))
      .then((data) => {
        if (!active) return;
        const list: RawVisa[] = Array.isArray(data)
          ? data
          : Array.isArray(data?.visas)
            ? data.visas
            : [];
        setVisas(list);
        if (list[0]) setExpandedIds(new Set([String(list[0].id)]));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const countries = useMemo(() => {
    const set = new Set<string>();
    visas.forEach((v) => {
      const c = (v.destination || v.country || '').trim();
      if (c) set.add(c);
    });
    return ['All', ...Array.from(set)];
  }, [visas]);

  const filtered = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return visas.filter((v) => {
      const dest = (v.destination || v.country || '').trim();
      const matchCountry = selectedCountry === 'All' || dest === selectedCountry;
      const matchQuery =
        !q ||
        v.name.toLowerCase().includes(q) ||
        dest.toLowerCase().includes(q) ||
        (v.description || '').toLowerCase().includes(q) ||
        (v.category || '').toLowerCase().includes(q);
      return matchCountry && matchQuery;
    });
  }, [visas, searchTerm, selectedCountry]);

  function toggleExpand(id: string) {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  return (
    <main className="min-h-screen pb-16" style={{ backgroundColor: 'var(--bg)' }}>
      {/* Header Band */}
      <section className="border-b bg-white" style={{ borderColor: 'var(--border)' }}>
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
          <Link
            href="/"
            className="mb-5 inline-flex items-center gap-1.5 text-sm font-semibold"
            style={{ color: 'var(--brand-blue-dark)' }}
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Home</span>
          </Link>

          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="flex items-start gap-4">
              <img
                src="/img/jojo_holiday.png"
                alt="Jojo mascot"
                className="jojo-float jojo-float-badge hidden h-18 w-14 shrink-0 object-contain sm:block"
              />
              <div>
                <div
                  className="mb-2 inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold"
                  style={{ backgroundColor: 'var(--brand-blue-soft)', color: 'var(--brand-blue-dark)' }}
                >
                  <ShieldCheck className="h-3.5 w-3.5" />
                  <span>Guided Document &amp; Embassy Assistance</span>
                </div>
                <h1 className="font-display section-title font-bold">Visa Services Directory</h1>
                <p className="prose-pretty mt-2 text-base" style={{ color: 'var(--ink-muted)' }}>
                  Review processing times, validity, and required documents for each destination before you apply.
                </p>
              </div>
            </div>

            <div className="relative w-full lg:w-80">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2"
                style={{ color: 'var(--ink-muted)' }}
              />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search country or visa type..."
                className="w-full rounded-lg border py-2.5 pr-3 pl-10 text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#1478b0]"
                style={{ borderColor: 'var(--border-strong)', backgroundColor: 'var(--bg)' }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Filters & Results */}
      <section className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            {countries.map((c) => {
              const active = c === selectedCountry;
              return (
                <button
                  key={c}
                  type="button"
                  onClick={() => setSelectedCountry(c)}
                  className="rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors"
                  style={{
                    backgroundColor: active ? 'var(--brand-blue)' : 'var(--surface)',
                    color: active ? '#ffffff' : 'var(--ink-muted)',
                    borderColor: active ? 'var(--brand-blue)' : 'var(--border)',
                  }}
                >
                  {c}
                </button>
              );
            })}
          </div>
          <p className="tabular-nums text-sm" style={{ color: 'var(--ink-muted)' }}>
            {loading ? 'Loading visas...' : `${filtered.length} visa ${filtered.length === 1 ? 'package' : 'packages'}`}
          </p>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="h-64 rounded-2xl border bg-white p-6"
                style={{ borderColor: 'var(--border)' }}
              />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div
            className="space-y-3 rounded-2xl border bg-white p-10 text-center"
            style={{ borderColor: 'var(--border)' }}
          >
            <img src="/img/jojo_smiling.png" alt="Jojo mascot" className="mx-auto h-20 w-16 object-contain" />
            <h2 className="font-display text-xl font-bold">Need a visa for another country?</h2>
            <p className="mx-auto max-w-md text-sm" style={{ color: 'var(--ink-muted)' }}>
              Our visa desk handles additional countries on request. Share your destination and passport nationality on WhatsApp.
            </p>
            <a
              href={waLink(`Hello Jalan Overseas, I'd like to check visa requirements for ${searchTerm || 'my upcoming trip'}.`)}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary mt-2 inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold"
            >
              <MessageCircle className="h-4 w-4" />
              <span>Ask Visa Desk on WhatsApp</span>
            </a>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {filtered.map((v) => {
              const idStr = String(v.id);
              const isOpen = expandedIds.has(idStr);
              const dest = v.destination || v.country || 'International';
              const reqs = toList(v.requirements);
              const docs = toList(v.documents);
              const img = v.imageUrl || v.image;
              return (
                <article
                  key={idStr}
                  className="interactive-card flex flex-col justify-between overflow-hidden rounded-2xl"
                >
                  <div>
                    {img && (
                      <img src={img} alt={v.name} className="block aspect-[16/7] w-full object-cover" />
                    )}
                    <div className="space-y-4 p-6">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <span
                            className="inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold"
                            style={{ backgroundColor: 'var(--brand-blue-soft)', color: 'var(--brand-blue-dark)' }}
                          >
                            {dest}
                          </span>
                          <h2 className="font-display mt-2 text-2xl font-bold">{v.name}</h2>
                          {(v.duration || v.validity) && (
                            <p className="mt-0.5 text-xs font-medium" style={{ color: 'var(--ink-muted)' }}>
                              {[v.duration, v.validity].filter(Boolean).join(' • ')}
                            </p>
                          )}
                        </div>
                        {v.price && (
                          <div className="shrink-0 text-right">
                            <p className="text-[11px] font-medium" style={{ color: 'var(--ink-muted)' }}>Starting from</p>
                            <p className="tabular-nums text-lg font-bold" style={{ color: 'var(--brand-blue-dark)' }}>
                              {v.price}
                            </p>
                          </div>
                        )}
                      </div>

                      {v.description && (
                        <p className="prose-pretty text-sm" style={{ color: 'var(--ink-muted)' }}>
                          {v.description}
                        </p>
                      )}

                      {v.processingTime && (
                        <div
                          className="flex items-center gap-2 rounded-lg px-3.5 py-2.5 text-sm font-medium"
                          style={{ backgroundColor: 'var(--surface-subtle)', color: 'var(--ink)' }}
                        >
                          <Clock className="h-4 w-4 shrink-0" style={{ color: 'var(--brand-blue-dark)' }} />
                          <span>
                            Processing time: <strong className="tabular-nums">{v.processingTime}</strong>
                          </span>
                        </div>
                      )}

                      {(docs.length > 0 || reqs.length > 0) && (
                        <div>
                          <button
                            type="button"
                            onClick={() => toggleExpand(idStr)}
                            aria-expanded={isOpen}
                            className="inline-flex items-center gap-1.5 text-sm font-semibold"
                            style={{ color: 'var(--brand-blue-dark)' }}
                          >
                            <FileText className="h-4 w-4" />
                            <span>
                              {isOpen ? 'Hide' : 'View'} requirements &amp; documents ({reqs.length + docs.length})
                            </span>
                            <ChevronDown
                              className={`h-4 w-4 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
                            />
                          </button>

                          <div className={`accordion-grid ${isOpen ? 'is-open' : ''}`}>
                            <div className="accordion-inner">
                              <div className="mt-3 space-y-3 border-t pt-3 text-sm" style={{ borderColor: 'var(--border)' }}>
                                {reqs.length > 0 && (
                                  <div>
                                    <p className="mb-1.5 text-xs font-bold uppercase tracking-wide" style={{ color: 'var(--ink)' }}>
                                      Requirements
                                    </p>
                                    <ul className="space-y-1.5" style={{ color: 'var(--ink-muted)' }}>
                                      {reqs.map((r) => (
                                        <li key={r} className="flex items-start gap-2">
                                          <Check className="mt-0.5 h-4 w-4 shrink-0" style={{ color: 'var(--brand-green)' }} />
                                          <span>{r}</span>
                                        </li>
                                      ))}
                                    </ul>
                                  </div>
                                )}
                                {docs.length > 0 && (
                                  <div>
                                    <p className="mb-1.5 text-xs font-bold uppercase tracking-wide" style={{ color: 'var(--ink)' }}>
                                      Required Documents
                                    </p>
                                    <ul className="space-y-1.5" style={{ color: 'var(--ink-muted)' }}>
                                      {docs.map((d) => (
                                        <li key={d} className="flex items-start gap-2">
                                          <Check className="mt-0.5 h-4 w-4 shrink-0" style={{ color: 'var(--brand-orange)' }} />
                                          <span>{d}</span>
                                        </li>
                                      ))}
                                    </ul>
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  <div
                    className="flex items-center justify-between gap-3 border-t px-6 py-4"
                    style={{ borderColor: 'var(--border)' }}
                  >
                    <span className="text-xs" style={{ color: 'var(--ink-muted)' }}>Direct visa advisor support</span>
                    <a
                      href={waLink(`Hello Jalan Overseas, I'd like to apply for ${v.name} (${dest}).`)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-primary inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-semibold"
                    >
                      <MessageCircle className="h-4 w-4" />
                      <span>Apply via WhatsApp</span>
                    </a>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}
