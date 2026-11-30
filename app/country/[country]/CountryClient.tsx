'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Check,
  ChevronDown,
  MapPin,
  MessageCircle,
  X,
} from 'lucide-react';

interface CountryClientProps {
  params: { country: string };
}

interface ItineraryRecord {
  id: number | string;
  slug?: string;
  name: string;
  city: string;
  duration: string;
  price: string;
  imageUrl?: string;
  image?: string;
  description: string;
  highlights?: string[] | string;
  destinationId?: number;
  days?: unknown[];
}

interface GalleryRecord {
  id: number | string;
  imageUrl: string;
  alt?: string | null;
}

interface DestinationRecord {
  id: number | string;
  name: string;
  description: string;
  imageUrl?: string;
  image?: string;
  highlights?: string[] | string;
  badge?: string | null;
  itineraries?: ItineraryRecord[];
  gallery?: GalleryRecord[];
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

function normalizeSlug(s: string) {
  return decodeURIComponent(s).toLowerCase().trim().replace(/\s+/g, '-');
}

export default function CountryClient({ params }: CountryClientProps) {
  const [destination, setDestination] = useState<DestinationRecord | null>(null);
  const [itineraries, setItineraries] = useState<ItineraryRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [lightboxImg, setLightboxImg] = useState<string | null>(null);
  const [expandedCards, setExpandedCards] = useState<Set<string>>(new Set());

  function toggleCardPreview(id: string) {
    setExpandedCards((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  useEffect(() => {
    let active = true;
    const rawSlug = decodeURIComponent(params.country || '');
    const targetSlug = normalizeSlug(rawSlug);

    async function load() {
      try {
        let dest: DestinationRecord | null = null;

        const directRes = await fetch(`/api/destinations/${encodeURIComponent(rawSlug)}`);
        if (directRes.ok) {
          const data = await directRes.json();
          if (data && (data.name || data.destination?.name)) {
            dest = data.destination || data;
          }
        }

        if (!dest) {
          const allRes = await fetch('/api/destinations');
          if (allRes.ok) {
            const list: DestinationRecord[] = await allRes.json();
            if (Array.isArray(list)) {
              dest =
                list.find(
                  (d) =>
                    normalizeSlug(d.name) === targetSlug ||
                    String(d.id) === rawSlug
                ) || null;
            }
          }
        }

        let its: ItineraryRecord[] = Array.isArray(dest?.itineraries) ? dest!.itineraries : [];
        if (dest && its.length === 0) {
          const itRes = await fetch('/api/itineraries');
          if (itRes.ok) {
            const allIt: ItineraryRecord[] = await itRes.json();
            if (Array.isArray(allIt)) {
              its = allIt.filter((i) => String(i.destinationId) === String(dest!.id));
            }
          }
        }

        if (!active) return;
        setDestination(dest);
        setItineraries(its);
      } finally {
        if (active) setLoading(false);
      }
    }

    load();
    return () => {
      active = false;
    };
  }, [params.country]);

  if (loading) {
    return (
      <main className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <p className="text-sm" style={{ color: 'var(--ink-muted)' }}>Loading destination details...</p>
      </main>
    );
  }

  if (!destination) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-20 text-center sm:px-6">
        <img src="/img/jojo_surprised.png" alt="Jojo mascot" className="mx-auto mb-4 h-20 w-16 object-contain" />
        <h1 className="font-display text-3xl font-bold">Destination not found</h1>
        <p className="mt-2 text-sm" style={{ color: 'var(--ink-muted)' }}>
          We couldn&apos;t find this country in the catalog yet, or you can request a custom package directly.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Link href="/" className="btn-outline rounded-lg px-4 py-2.5 text-sm font-semibold">
            Back to Home
          </Link>
          <a
            href={waLink(`Hello Jalan Overseas, I'm looking for a trip to ${decodeURIComponent(params.country)}.`)}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-primary rounded-lg px-4 py-2.5 text-sm font-semibold"
          >
            Ask on WhatsApp
          </a>
        </div>
      </main>
    );
  }

  const highlights = toList(destination.highlights);
  const heroImg = destination.imageUrl || destination.image || '';
  const gallery = Array.isArray(destination.gallery) ? destination.gallery : [];

  return (
    <main className="min-h-screen pb-16" style={{ backgroundColor: 'var(--bg)' }}>
      {/* Editorial Country Hero */}
      <section className="border-b bg-white" style={{ borderColor: 'var(--border)' }}>
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
          <Link
            href="/#destinations"
            className="mb-6 inline-flex items-center gap-1.5 text-sm font-semibold"
            style={{ color: 'var(--brand-blue-dark)' }}
          >
            <ArrowLeft className="h-4 w-4" />
            <span>All Destinations</span>
          </Link>

          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            <div className="space-y-5 lg:col-span-6">
              {destination.badge && (
                <span
                  className="inline-block rounded-full px-3 py-1 text-xs font-semibold"
                  style={{ backgroundColor: 'var(--brand-orange-soft)', color: 'var(--brand-orange-dark)' }}
                >
                  {destination.badge}
                </span>
              )}
              <h1 className="font-display hero-title font-bold">{destination.name}</h1>
              <p className="prose-pretty text-base sm:text-lg" style={{ color: 'var(--ink-muted)' }}>
                {destination.description}
              </p>

              {highlights.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {highlights.map((h) => (
                    <span
                      key={h}
                      className="rounded-md px-3 py-1 text-xs font-medium"
                      style={{ backgroundColor: 'var(--surface-subtle)', color: 'var(--ink)' }}
                    >
                      {h}
                    </span>
                  ))}
                </div>
              )}

              <div className="flex flex-wrap gap-3 pt-2">
                <a
                  href={waLink(`Hello Jalan Overseas, I want to plan a trip to ${destination.name}.`)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-primary inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>Book {destination.name} via WhatsApp</span>
                </a>
                <Link href="/visa" className="btn-outline rounded-lg px-4 py-2.5 text-sm font-semibold">
                  Check Visa Info
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6">
              {heroImg && (
                <div className="overflow-hidden rounded-2xl border" style={{ borderColor: 'var(--border)' }}>
                  <img
                    src={heroImg}
                    alt={destination.name}
                    className="block aspect-[16/11] w-full object-cover"
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Available Itineraries */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-8 flex items-end justify-between gap-4">
          <div>
            <h2 className="font-display section-title font-bold">
              Curated {destination.name} Itineraries
            </h2>
            <p className="mt-1 text-sm sm:text-base" style={{ color: 'var(--ink-muted)' }}>
              Choose a ready-made route or customize any day-by-day schedule with our advisors.
            </p>
          </div>
          <span className="tabular-nums text-sm font-semibold" style={{ color: 'var(--brand-blue-dark)' }}>
            {itineraries.length} {itineraries.length === 1 ? 'package' : 'packages'}
          </span>
        </div>

        {itineraries.length === 0 ? (
          <div
            className="flex flex-col items-center gap-4 rounded-2xl border bg-white p-10 text-center"
            style={{ borderColor: 'var(--border)' }}
          >
            <img src="/img/jojo_smiling.png" alt="Jojo mascot" className="jojo-float h-20 w-16 object-contain" />
            <h3 className="font-display text-xl font-bold">Custom {destination.name} Packages Available</h3>
            <p className="max-w-md text-sm" style={{ color: 'var(--ink-muted)' }}>
              Our advisors build tailored {destination.name} itineraries based on your departure dates, group size, and hotel preferences.
            </p>
            <a
              href={waLink(`Hello Jalan Overseas, could you send me custom itinerary options for ${destination.name}?`)}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold"
            >
              <MessageCircle className="h-4 w-4" />
              <span>Request Custom Itinerary</span>
            </a>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {itineraries.map((it) => {
              const itImg = it.imageUrl || it.image || heroImg;
              const itHighlights = toList(it.highlights);
              const cityParam = encodeURIComponent(it.slug || it.city || String(it.id));
              return (
                <article
                  key={String(it.id)}
                  className="interactive-card flex flex-col overflow-hidden rounded-2xl"
                >
                  {itImg && (
                    <img src={itImg} alt={it.name} className="block aspect-[4/3] w-full object-cover" />
                  )}
                  <div className="flex flex-1 flex-col justify-between gap-4 p-5">
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between gap-2 text-xs font-medium" style={{ color: 'var(--ink-muted)' }}>
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5" />
                          {it.city}
                        </span>
                        <span className="tabular-nums inline-flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5" />
                          {it.duration}
                        </span>
                      </div>

                      <h3 className="font-display text-xl font-bold">{it.name}</h3>
                      {it.price && it.price !== '$0' && (
                        <p className="tabular-nums text-base font-bold" style={{ color: 'var(--brand-blue-dark)' }}>
                          {it.price}
                        </p>
                      )}
                      <p className="prose-pretty line-clamp-3 text-sm" style={{ color: 'var(--ink-muted)' }}>
                        {it.description}
                      </p>

                      {itHighlights.length > 0 && (
                        <div className="pt-1">
                          <button
                            type="button"
                            onClick={() => toggleCardPreview(String(it.id))}
                            aria-expanded={expandedCards.has(String(it.id))}
                            className="inline-flex items-center gap-1.5 text-xs font-semibold"
                            style={{ color: 'var(--brand-blue-dark)' }}
                          >
                            <span>
                              {expandedCards.has(String(it.id)) ? 'Hide' : 'Preview'} highlights ({itHighlights.length})
                            </span>
                            <ChevronDown
                              className={`h-3.5 w-3.5 transition-transform duration-200 ${
                                expandedCards.has(String(it.id)) ? 'rotate-180' : ''
                              }`}
                            />
                          </button>
                          <div className={`accordion-grid ${expandedCards.has(String(it.id)) ? 'is-open' : ''}`}>
                            <div className="accordion-inner">
                              <ul className="mt-2.5 space-y-1.5 border-t pt-2.5 text-xs" style={{ borderColor: 'var(--border)', color: 'var(--ink-muted)' }}>
                                {itHighlights.map((h) => (
                                  <li key={h} className="flex items-start gap-1.5">
                                    <Check className="mt-0.5 h-3.5 w-3.5 shrink-0" style={{ color: 'var(--brand-green)' }} />
                                    <span>{h}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-2.5 border-t pt-3" style={{ borderColor: 'var(--border)' }}>
                      <Link
                        href={`/itinerary/${encodeURIComponent(params.country)}/${cityParam}`}
                        className="btn-primary inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-semibold"
                      >
                        <span>View Day-by-Day</span>
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                      <a
                        href={waLink(`Hello Jalan Overseas, I'm interested in "${it.name}" (${destination.name}).`)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-outline rounded-lg px-3.5 py-2 text-sm font-semibold"
                      >
                        Book
                      </a>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Optional Destination Gallery */}
      {gallery.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 pb-6 sm:px-6 lg:px-8">
          <h2 className="font-display mb-6 text-2xl font-bold">Photo Gallery</h2>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {gallery.map((g) => (
              <button
                key={String(g.id)}
                type="button"
                onClick={() => setLightboxImg(g.imageUrl)}
                className="overflow-hidden rounded-xl border bg-white"
                style={{ borderColor: 'var(--border)' }}
              >
                <img
                  src={g.imageUrl}
                  alt={g.alt || destination.name}
                  className="block aspect-[4/3] w-full object-cover"
                />
              </button>
            ))}
          </div>
        </section>
      )}

      {lightboxImg && (
        <div
          onClick={() => setLightboxImg(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
          role="dialog"
          aria-modal="true"
        >
          <button
            type="button"
            onClick={() => setLightboxImg(null)}
            className="absolute top-5 right-5 flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#181c1c]"
            aria-label="Close image"
          >
            <X className="h-5 w-5" />
          </button>
          <img
            src={lightboxImg}
            alt={destination.name}
            className="max-h-[85vh] max-w-full rounded-xl object-contain"
          />
        </div>
      )}
    </main>
  );
}
