'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  Check,
  ChevronDown,
  MapPin,
  MessageCircle,
  Minus,
  Plus,
} from 'lucide-react';

interface ItineraryClientProps {
  params: { country: string; city: string };
}

interface DayItem {
  dayNumber?: number;
  day?: number;
  title?: string | null;
  description?: string | null;
  imageUrl?: string | null;
  activities?: string[] | string;
}

interface ItineraryDetail {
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
  days?: DayItem[];
  activities?: DayItem[];
}

const WHATSAPP_NUMBER = '6281553548899';
const MONTH_OPTIONS = [
  'Flexible dates',
  'December 2026',
  'January 2027',
  'February 2027',
  'March – April 2027',
  'May – June 2027',
];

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

function norm(s: string) {
  return decodeURIComponent(s).toLowerCase().trim().replace(/\s+/g, '-');
}

export default function ItineraryClient({ params }: ItineraryClientProps) {
  const [itinerary, setItinerary] = useState<ItineraryDetail | null>(null);
  const [countryName, setCountryName] = useState(decodeURIComponent(params.country));
  const [loading, setLoading] = useState(true);
  const [travelers, setTravelers] = useState(2);
  const [month, setMonth] = useState(MONTH_OPTIONS[0]);
  const [monthMenuOpen, setMonthMenuOpen] = useState(false);
  const [openDays, setOpenDays] = useState<Set<number>>(new Set([1, 2]));
  const monthDropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (monthDropdownRef.current && !monthDropdownRef.current.contains(e.target as Node)) {
        setMonthMenuOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMonthMenuOpen(false);
    };
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  useEffect(() => {
    let active = true;
    const rawCountry = decodeURIComponent(params.country || '');
    const rawCity = decodeURIComponent(params.city || '');
    const targetCity = norm(rawCity);

    async function load() {
      try {
        let found: ItineraryDetail | null = null;
        let resolvedCountry = rawCountry;

        const destRes = await fetch(`/api/destinations/${encodeURIComponent(rawCountry)}`);
        if (destRes.ok) {
          const data = await destRes.json();
          const dest = data?.destination || data;
          if (dest?.name) resolvedCountry = dest.name;
          const list: ItineraryDetail[] = Array.isArray(dest?.itineraries) ? dest.itineraries : [];
          found =
            list.find(
              (i) =>
                norm(i.slug || '') === targetCity ||
                norm(i.city || '') === targetCity ||
                norm(i.name || '') === targetCity ||
                String(i.id) === rawCity
            ) || null;
        }

        if (!found) {
          const allItRes = await fetch('/api/itineraries');
          if (allItRes.ok) {
            const list: ItineraryDetail[] = await allItRes.json();
            if (Array.isArray(list)) {
              found =
                list.find(
                  (i) =>
                    norm(i.slug || '') === targetCity ||
                    norm(i.city || '') === targetCity ||
                    norm(i.name || '') === targetCity ||
                    String(i.id) === rawCity
                ) || null;
            }
          }
        }

        if (found && (!found.days || found.days.length === 0) && found.id) {
          const fullRes = await fetch(`/api/itineraries/${found.id}`);
          if (fullRes.ok) {
            const full = await fullRes.json();
            if (full) found = { ...found, ...full };
          }
        }

        if (!active) return;
        setCountryName(resolvedCountry);
        setItinerary(found);
      } finally {
        if (active) setLoading(false);
      }
    }

    load();
    return () => {
      active = false;
    };
  }, [params.country, params.city]);

  if (loading) {
    return (
      <main className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <p className="text-sm" style={{ color: 'var(--ink-muted)' }}>Loading itinerary...</p>
      </main>
    );
  }

  if (!itinerary) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-20 text-center sm:px-6">
        <img src="/img/jojo_surprised.png" alt="Jojo mascot" className="mx-auto mb-4 h-20 w-16 object-contain" />
        <h1 className="font-display text-3xl font-bold">Itinerary not found</h1>
        <div className="mt-6 flex justify-center gap-3">
          <Link
            href={`/country/${encodeURIComponent(params.country)}`}
            className="btn-outline rounded-lg px-4 py-2.5 text-sm font-semibold"
          >
            Back to {countryName}
          </Link>
        </div>
      </main>
    );
  }

  const cover = itinerary.imageUrl || itinerary.image || '';
  const highlights = toList(itinerary.highlights);
  const rawDays = Array.isArray(itinerary.days) && itinerary.days.length > 0
    ? itinerary.days
    : Array.isArray(itinerary.activities)
      ? itinerary.activities
      : [];
  const sortedDays = [...rawDays].sort(
    (a, b) => (a.dayNumber ?? a.day ?? 0) - (b.dayNumber ?? b.day ?? 0)
  );

  const allDayNums = sortedDays.map((d, i) => d.dayNumber ?? d.day ?? i + 1);
  const allExpanded = allDayNums.length > 0 && allDayNums.every((n) => openDays.has(n));

  function toggleDay(num: number) {
    setOpenDays((prev) => {
      const next = new Set(prev);
      if (next.has(num)) next.delete(num);
      else next.add(num);
      return next;
    });
  }

  function toggleAllDays() {
    setOpenDays(allExpanded ? new Set() : new Set(allDayNums));
  }

  const waMessage = `Hello Jalan Overseas, I'd like to book "${itinerary.name}" (${countryName}, ${itinerary.duration}) for ${travelers} ${travelers === 1 ? 'traveler' : 'travelers'} — Target month: ${month}.`;

  return (
    <main className="min-h-screen pb-16" style={{ backgroundColor: 'var(--bg)' }}>
      <div className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
        <Link
          href={`/country/${encodeURIComponent(params.country)}`}
          className="mb-6 inline-flex items-center gap-1.5 text-sm font-semibold"
          style={{ color: 'var(--brand-blue-dark)' }}
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to {countryName}</span>
        </Link>

        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
          {/* Left Main Content */}
          <div className="space-y-8 lg:col-span-8">
            <div className="overflow-hidden rounded-2xl border bg-white" style={{ borderColor: 'var(--border)' }}>
              {cover && (
                <img src={cover} alt={itinerary.name} className="block aspect-[16/9] w-full object-cover" />
              )}
              <div className="space-y-4 p-6 sm:p-8">
                <div className="flex flex-wrap items-center gap-4 text-xs font-semibold" style={{ color: 'var(--ink-muted)' }}>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-4 w-4" style={{ color: 'var(--brand-orange)' }} />
                    {itinerary.city}, {countryName}
                  </span>
                  <span className="tabular-nums inline-flex items-center gap-1">
                    <Calendar className="h-4 w-4" style={{ color: 'var(--brand-blue)' }} />
                    {itinerary.duration}
                  </span>
                </div>

                <h1 className="font-display section-title font-bold">{itinerary.name}</h1>
                <p className="prose-pretty text-base" style={{ color: 'var(--ink-muted)' }}>
                  {itinerary.description}
                </p>

                {highlights.length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-1">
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
              </div>
            </div>

            {/* Day-by-Day Smooth Accordion Schedule */}
            <section className="space-y-4">
              <div className="flex items-center justify-between gap-3">
                <h2 className="font-display text-2xl font-bold">Day-by-Day Schedule</h2>
                {sortedDays.length > 1 && (
                  <button
                    type="button"
                    onClick={toggleAllDays}
                    className="btn-outline rounded-lg px-3 py-1.5 text-xs font-semibold"
                  >
                    {allExpanded ? 'Collapse All' : 'Expand All'}
                  </button>
                )}
              </div>

              {sortedDays.length === 0 ? (
                <div className="rounded-2xl border bg-white p-6 text-sm" style={{ borderColor: 'var(--border)', color: 'var(--ink-muted)' }}>
                  Contact our advisors via WhatsApp for the full daily breakdown of this itinerary.
                </div>
              ) : (
                <ol className="space-y-3">
                  {sortedDays.map((day, idx) => {
                    const num = day.dayNumber ?? day.day ?? idx + 1;
                    const acts = toList(day.activities);
                    const isOpen = openDays.has(num);
                    return (
                      <li
                        key={num}
                        className="overflow-hidden rounded-2xl border bg-white"
                        style={{ borderColor: isOpen ? 'var(--brand-blue)' : 'var(--border)', transition: 'border-color 180ms var(--ease-out)' }}
                      >
                        <button
                          type="button"
                          onClick={() => toggleDay(num)}
                          aria-expanded={isOpen}
                          className="flex w-full items-center justify-between gap-3 p-5 text-left sm:px-6"
                        >
                          <div className="flex items-baseline gap-3">
                            <span
                              className="tabular-nums shrink-0 rounded-md px-2.5 py-0.5 text-xs font-bold"
                              style={{ backgroundColor: 'var(--brand-blue-soft)', color: 'var(--brand-blue-dark)' }}
                            >
                              Day {num}
                            </span>
                            <h3 className="text-base font-bold sm:text-lg">
                              {day.title || `Day ${num} Exploration`}
                            </h3>
                          </div>
                          <ChevronDown
                            className={`h-5 w-5 shrink-0 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
                            style={{ color: 'var(--ink-muted)' }}
                          />
                        </button>

                        <div className={`accordion-grid ${isOpen ? 'is-open' : ''}`}>
                          <div className="accordion-inner">
                            <div className="border-t px-5 pt-3 pb-5 sm:px-6" style={{ borderColor: 'var(--border)' }}>
                              {day.description && (
                                <p className="prose-pretty text-sm" style={{ color: 'var(--ink-muted)' }}>
                                  {day.description}
                                </p>
                              )}

                              {acts.length > 0 && (
                                <ul className="mt-3 space-y-1.5 text-sm" style={{ color: 'var(--ink-muted)' }}>
                                  {acts.map((act) => (
                                    <li key={act} className="flex items-start gap-2">
                                      <Check className="mt-0.5 h-4 w-4 shrink-0" style={{ color: 'var(--brand-green)' }} />
                                      <span>{act}</span>
                                    </li>
                                  ))}
                                </ul>
                              )}

                              {day.imageUrl && (
                                <img
                                  src={day.imageUrl}
                                  alt={day.title || `Day ${num}`}
                                  className="mt-4 block aspect-[16/9] w-full rounded-xl object-cover"
                                />
                              )}
                            </div>
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ol>
              )}
            </section>
          </div>

          {/* Right Sticky Booking Card with Origin-Aware Animated Dropdown */}
          <aside
            className="space-y-5 rounded-2xl p-6 text-white lg:sticky lg:top-24 lg:col-span-4"
            style={{ backgroundColor: 'var(--surface-deep)' }}
          >
            <div className="flex items-center gap-3.5">
              <img
                src="/img/jojo_holiday.png"
                alt="Jojo mascot"
                className="jojo-float-alt h-14 w-11 shrink-0 rounded-lg bg-white p-1 object-contain"
              />
              <div>
                <p className="text-xs text-white/70">Package Rate</p>
                <p className="tabular-nums text-2xl font-bold text-white">
                  {itinerary.price && itinerary.price !== '$0' ? itinerary.price : 'Custom Quote'}
                </p>
              </div>
            </div>

            <div className="space-y-4 border-y border-white/15 py-4">
              <div className="flex items-center justify-between text-sm">
                <span className="text-white/75">Duration</span>
                <span className="tabular-nums font-semibold">{itinerary.duration}</span>
              </div>

              <div className="flex items-center justify-between text-sm">
                <span className="text-white/75">Travelers</span>
                <div className="inline-flex items-center overflow-hidden rounded-lg border border-white/25">
                  <button
                    type="button"
                    onClick={() => setTravelers((n) => Math.max(1, n - 1))}
                    className="flex h-8 w-8 items-center justify-center hover:bg-white/10"
                    aria-label="Decrease travelers"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="tabular-nums w-9 text-center text-sm font-semibold">{travelers}</span>
                  <button
                    type="button"
                    onClick={() => setTravelers((n) => Math.min(30, n + 1))}
                    className="flex h-8 w-8 items-center justify-center hover:bg-white/10"
                    aria-label="Increase travelers"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {/* Animated Origin-Aware Preferred Month Dropdown */}
              <div ref={monthDropdownRef} className="relative">
                <span className="mb-1.5 block text-xs text-white/75">Preferred Month</span>
                <button
                  type="button"
                  onClick={() => setMonthMenuOpen((o) => !o)}
                  aria-expanded={monthMenuOpen}
                  className="flex w-full items-center justify-between rounded-lg border border-white/25 bg-[#123d59] px-3 py-2 text-sm text-white transition-colors hover:border-white/50"
                >
                  <span>{month}</span>
                  <ChevronDown
                    className={`h-4 w-4 transition-transform duration-200 ${monthMenuOpen ? 'rotate-180' : ''}`}
                  />
                </button>
                <div
                  className={`dropdown-panel absolute inset-x-0 top-full z-20 mt-1.5 overflow-hidden rounded-xl border bg-white py-1 shadow-lg ${
                    monthMenuOpen ? 'is-open' : ''
                  }`}
                  style={{ borderColor: 'var(--border)' }}
                >
                  {MONTH_OPTIONS.map((opt) => {
                    const selected = opt === month;
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => {
                          setMonth(opt);
                          setMonthMenuOpen(false);
                        }}
                        className="flex w-full items-center justify-between px-3.5 py-2 text-left text-sm transition-colors hover:bg-[#edf4f9]"
                        style={{
                          color: selected ? 'var(--brand-blue-dark)' : 'var(--ink)',
                          fontWeight: selected ? 600 : 500,
                        }}
                      >
                        <span>{opt}</span>
                        {selected && <Check className="h-4 w-4" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <a
              href={waLink(waMessage)}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-accent flex w-full items-center justify-center gap-2 rounded-lg px-5 py-3 text-sm font-semibold"
            >
              <MessageCircle className="h-4 w-4" />
              <span>Book This Trip via WhatsApp</span>
            </a>
          </aside>
        </div>
      </div>
    </main>
  );
}
