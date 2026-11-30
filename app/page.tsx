'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Building2,
  ChevronLeft,
  ChevronRight,
  Compass,
  FileCheck2,
  MessageCircle,
  Search,
  X,
} from 'lucide-react';

interface BannerSlide {
  id: number;
  imageUrl: string;
  fact: string;
  title?: string | null;
  description?: string | null;
  destination: string;
  position: number;
}

interface Promotion {
  id: number;
  imageUrl: string;
  title?: string | null;
  description?: string | null;
  position: number;
}

interface Destination {
  id: number;
  name: string;
  description: string;
  imageUrl: string;
  highlights: string[] | string;
  badge?: string | null;
}

const WHATSAPP_NUMBER = '6281553548899';

function waLink(message: string) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

function normalizeHighlights(raw: string[] | string | null | undefined): string[] {
  if (Array.isArray(raw)) return raw.map(String).filter(Boolean);
  if (typeof raw === 'string') {
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed.map(String).filter(Boolean);
    } catch {
      return raw.split(',').map((s) => s.trim()).filter(Boolean);
    }
  }
  return [];
}

function slugifyCountry(name: string) {
  return encodeURIComponent(name.toLowerCase().trim().replace(/\s+/g, '-'));
}

export default function HomePage() {
  const [banners, setBanners] = useState<BannerSlide[]>([]);
  const [promotions, setPromotions] = useState<Promotion[]>([]);
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [loading, setLoading] = useState(true);

  const [slideIdx, setSlideIdx] = useState(0);
  const [carouselPaused, setCarouselPaused] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Promo poster lightbox
  const [activePromo, setActivePromo] = useState<Promotion | null>(null);

  // Hotel concierge modal
  const [hotelOpen, setHotelOpen] = useState(false);
  const [hotelCity, setHotelCity] = useState('');
  const [hotelNights, setHotelNights] = useState('4');
  const [hotelRooms, setHotelRooms] = useState('1');
  const [hotelTier, setHotelTier] = useState('4-Star Central Hotel');

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const [bRes, pRes, dRes] = await Promise.all([
          fetch('/api/banners'),
          fetch('/api/promotions'),
          fetch('/api/destinations'),
        ]);
        const [bData, pData, dData] = await Promise.all([
          bRes.ok ? bRes.json() : [],
          pRes.ok ? pRes.json() : [],
          dRes.ok ? dRes.json() : [],
        ]);
        if (!active) return;
        const sortedBanners = Array.isArray(bData)
          ? [...bData].sort((a, b) => (a.position ?? 0) - (b.position ?? 0))
          : [];
        const sortedPromos = Array.isArray(pData)
          ? [...pData].sort((a, b) => (a.position ?? 0) - (b.position ?? 0))
          : [];
        setBanners(sortedBanners);
        setPromotions(sortedPromos);
        setDestinations(Array.isArray(dData) ? dData : []);
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  // Auto-rotate hero banners every 5s (respecting prefers-reduced-motion & pause on hover)
  useEffect(() => {
    if (banners.length <= 1 || carouselPaused) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % banners.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [banners.length, carouselPaused]);

  // Reveal-safe scroll observer
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (!('IntersectionObserver' in window)) return;
    document.documentElement.classList.add('motion-ready');
    const els = document.querySelectorAll('.scroll-reveal');
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.remove('reveal-pending');
            entry.target.classList.add('is-revealed');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
    );
    els.forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top > window.innerHeight * 0.92) {
        el.classList.add('reveal-pending');
        obs.observe(el);
      } else {
        el.classList.add('is-revealed');
      }
    });
    return () => obs.disconnect();
  }, [loading, promotions.length, destinations.length]);

  const filteredDestinations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return destinations;
    return destinations.filter((d) => {
      const hl = normalizeHighlights(d.highlights).join(' ').toLowerCase();
      return (
        d.name.toLowerCase().includes(q) ||
        d.description.toLowerCase().includes(q) ||
        hl.includes(q)
      );
    });
  }, [destinations, searchQuery]);

  const activeSlide = banners[slideIdx];

  return (
    <main className="min-h-screen">
      {/* HERO */}
      <section className="mx-auto max-w-7xl px-4 pt-8 pb-12 sm:px-6 lg:px-8 lg:pt-12 lg:pb-16">
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10">
          <div className="space-y-6 lg:col-span-6">
            <div
              className="inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-sm font-semibold"
              style={{ backgroundColor: 'var(--brand-orange-soft)', color: 'var(--brand-orange-dark)' }}
            >
              <img src="/img/icon.png" alt="" className="h-5 w-4 shrink-0 object-contain" aria-hidden="true" />
              <span>Overseas Travel &amp; Visa Specialists</span>
            </div>

            <h1 className="font-display hero-title font-bold" style={{ color: 'var(--ink)' }}>
              Eyes to see <span className="italic font-semibold" style={{ color: 'var(--brand-blue)' }}>the World</span>, planned with care.
            </h1>

            <p className="prose-pretty text-base sm:text-lg" style={{ color: 'var(--ink-muted)' }}>
              Your trusted partner for overseas travel—curated international itineraries, seasonal promotions, hotel reservations, and seamless visa assistance.
            </p>

            {/* Quick Destination Finder */}
            <div
              className="rounded-xl border bg-white p-4 sm:p-5"
              style={{ borderColor: 'var(--border)', boxShadow: '0 6px 18px -8px rgba(13,47,69,0.08)' }}
            >
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  document.getElementById('destinations')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="flex flex-col gap-2.5 sm:flex-row"
              >
                <div className="relative flex-1">
                  <Search
                    className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2"
                    style={{ color: 'var(--ink-muted)' }}
                  />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search Thailand, Vietnam, South Korea, Dubai..."
                    className="w-full rounded-lg border py-2.5 pr-3 pl-10 text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#1478b0]"
                    style={{ borderColor: 'var(--border-strong)', backgroundColor: 'var(--bg)' }}
                  />
                </div>
                <button type="submit" className="btn-primary shrink-0 rounded-lg px-5 py-2.5 text-sm font-semibold">
                  Explore
                </button>
              </form>
            </div>
          </div>

          {/* Rotating Hero Banner Carousel (from /api/banners) */}
          <div className="relative lg:col-span-6">
            <img
              src="/img/jojo_holiday.png"
              alt=""
              aria-hidden="true"
              className="jojo-float jojo-float-badge pointer-events-none absolute -top-7 -right-4 z-20 hidden h-20 w-16 select-none object-contain sm:block"
            />

            <div
              onMouseEnter={() => setCarouselPaused(true)}
              onMouseLeave={() => setCarouselPaused(false)}
              className="relative overflow-hidden rounded-2xl border bg-white"
              style={{ borderColor: 'var(--border)' }}
            >
              <div className="relative aspect-[16/11] overflow-hidden bg-[#0d2f45]">
                {banners.length > 0 ? (
                  banners.map((slide, idx) => (
                    <img
                      key={slide.id}
                      src={slide.imageUrl}
                      alt={slide.title || slide.destination}
                      className="absolute inset-0 h-full w-full object-cover transition-opacity duration-300"
                      style={{
                        opacity: idx === slideIdx ? 1 : 0,
                        pointerEvents: idx === slideIdx ? 'auto' : 'none',
                      }}
                    />
                  ))
                ) : (
                  <div className="flex h-full items-center justify-center text-sm text-white/70">
                    {loading ? 'Loading featured journeys...' : 'Add hero slides in Admin → Banners'}
                  </div>
                )}

                {banners.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() => setSlideIdx((prev) => (prev - 1 + banners.length) % banners.length)}
                      className="absolute left-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-[#181c1c] shadow-sm hover:bg-white"
                      aria-label="Previous banner"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setSlideIdx((prev) => (prev + 1) % banners.length)}
                      className="absolute right-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-[#181c1c] shadow-sm hover:bg-white"
                      aria-label="Next banner"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </>
                )}

                {activeSlide && (
                  <div
                    className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-4"
                    style={{ background: 'linear-gradient(to top, rgba(13,47,69,0.84), rgba(13,47,69,0))' }}
                  >
                    <div className="min-w-0 text-white">
                      <span
                        className="mb-1 inline-block rounded-full px-2.5 py-0.5 text-[11px] font-semibold text-white"
                        style={{ backgroundColor: 'var(--brand-orange)' }}
                      >
                        {activeSlide.destination}
                      </span>
                      {activeSlide.fact && (
                        <p className="truncate text-xs font-medium text-white/95 sm:text-sm">{activeSlide.fact}</p>
                      )}
                    </div>
                    {banners.length > 1 && (
                      <div className="flex shrink-0 items-center gap-1.5 pb-1">
                        {banners.map((s, idx) => (
                          <button
                            key={s.id}
                            type="button"
                            onClick={() => setSlideIdx(idx)}
                            aria-label={`Go to slide ${idx + 1}`}
                            className={`h-2 rounded-full transition-all duration-200 ${
                              idx === slideIdx ? 'w-6 bg-white' : 'w-2 bg-white/50 hover:bg-white/80'
                            }`}
                          />
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div
                className="flex flex-wrap items-center justify-between gap-3 border-t p-4 sm:p-5"
                style={{ borderColor: 'var(--border)' }}
              >
                <div className="flex items-center gap-3">
                  <img src="/img/jojo_smiling.png" alt="Jojo mascot" className="h-12 w-10 shrink-0 object-contain" />
                  <div>
                    <p className="text-sm font-bold" style={{ color: 'var(--ink)' }}>Direct Travel Advisors</p>
                    <p className="text-xs" style={{ color: 'var(--ink-muted)' }}>
                      Personal consultation via WhatsApp or email.
                    </p>
                  </div>
                </div>
                <a
                  href="tel:+6281553548899"
                  className="tabular-nums text-sm font-bold underline"
                  style={{ color: 'var(--brand-blue-dark)' }}
                >
                  +62 815-5354-8899
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CORE SERVICES */}
      <section className="border-y bg-white" style={{ borderColor: 'var(--border)' }}>
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-4 py-10 sm:px-6 md:grid-cols-3 lg:gap-8 lg:px-8">
          <div className="scroll-reveal interactive-card flex flex-col justify-between gap-4 rounded-xl p-5">
            <div className="space-y-2">
              <div
                className="flex h-10 w-10 items-center justify-center rounded-lg"
                style={{ backgroundColor: 'var(--brand-blue-soft)', color: 'var(--brand-blue-dark)' }}
              >
                <FileCheck2 className="h-5 w-5" />
              </div>
              <h2 className="font-display text-xl font-bold">Visa Assistance</h2>
              <p className="prose-pretty text-sm" style={{ color: 'var(--ink-muted)' }}>
                Check available visa requirements, processing times, and document checklists.
              </p>
            </div>
            <Link
              href="/visa"
              className="inline-flex w-fit items-center gap-1.5 text-sm font-semibold"
              style={{ color: 'var(--brand-blue-dark)' }}
            >
              <span>View Visa Services</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="scroll-reveal interactive-card flex flex-col justify-between gap-4 rounded-xl p-5">
            <div className="space-y-2">
              <div
                className="flex h-10 w-10 items-center justify-center rounded-lg"
                style={{ backgroundColor: 'var(--brand-orange-soft)', color: 'var(--brand-orange-dark)' }}
              >
                <Building2 className="h-5 w-5" />
              </div>
              <h2 className="font-display text-xl font-bold">Curated Hotels</h2>
              <p className="prose-pretty text-sm" style={{ color: 'var(--ink-muted)' }}>
                Discover and reserve vetted accommodations worldwide matched to your route.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setHotelOpen(true)}
              className="inline-flex w-fit items-center gap-1.5 text-sm font-semibold"
              style={{ color: 'var(--brand-orange-dark)' }}
            >
              <span>Request Hotel Rates</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div className="scroll-reveal interactive-card flex flex-col justify-between gap-4 rounded-xl p-5">
            <div className="space-y-2">
              <div
                className="flex h-10 w-10 items-center justify-center rounded-lg"
                style={{ backgroundColor: 'var(--brand-green-soft)', color: 'var(--brand-green)' }}
              >
                <Compass className="h-5 w-5" />
              </div>
              <h2 className="font-display text-xl font-bold">Custom Order</h2>
              <p className="prose-pretty text-sm" style={{ color: 'var(--ink-muted)' }}>
                Request a tailored itinerary—we design a private or group package just for you.
              </p>
            </div>
            <a
              href={waLink('Hello Jalan Overseas, I would like to request a custom tailored itinerary.')}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex w-fit items-center gap-1.5 text-sm font-semibold"
              style={{ color: 'var(--ink)' }}
            >
              <span>Request Custom Order</span>
              <ArrowRight className="h-4 w-4" />
            </a>
          </div>
        </div>
      </section>

      {/* SPECIAL PROMOTIONS (POSTER-FIRST FROM /api/promotions) */}
      {promotions.length > 0 && (
        <section id="promotions" className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
          <div className="mb-8 flex items-center gap-4">
            <img
              src="/img/jojo_surprised.png"
              alt="Jojo excited mascot"
              className="jojo-float-alt jojo-float-badge hidden h-16 w-14 shrink-0 object-contain sm:block"
            />
            <div>
              <h2 className="font-display section-title font-bold">Special Promotions</h2>
              <p className="prose-pretty mt-1 text-base" style={{ color: 'var(--ink-muted)' }}>
                Click any promotional poster to inspect full details and book directly via WhatsApp.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:gap-8">
            {promotions.map((promo) => (
              <article
                key={promo.id}
                className="scroll-reveal interactive-card flex flex-col overflow-hidden rounded-2xl"
              >
                <button
                  type="button"
                  onClick={() => setActivePromo(promo)}
                  className="block w-full bg-[#edf4f9] text-left focus:outline-none"
                  aria-label={`Open promo poster ${promo.title || ''}`}
                >
                  <img
                    src={promo.imageUrl}
                    alt={promo.title || 'Special Promotion Poster'}
                    className="block aspect-[16/10] w-full object-cover"
                  />
                </button>
                <div className="flex flex-1 flex-col justify-between gap-4 p-6">
                  <div>
                    <h3 className="font-display text-2xl font-bold">{promo.title || 'Special Promotion'}</h3>
                    {promo.description && (
                      <p className="prose-pretty mt-1.5 text-sm" style={{ color: 'var(--ink-muted)' }}>
                        {promo.description}
                      </p>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-2.5 border-t pt-3" style={{ borderColor: 'var(--border)' }}>
                    <button
                      type="button"
                      onClick={() => setActivePromo(promo)}
                      className="btn-primary rounded-lg px-4 py-2 text-sm font-semibold"
                    >
                      View Promo Poster
                    </button>
                    <a
                      href={waLink(`Hello Jalan Overseas, I am interested in the ${promo.title || 'special'} promotion.`)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-outline rounded-lg px-4 py-2 text-sm font-semibold"
                    >
                      Inquire on WhatsApp
                    </a>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* POPULAR DESTINATIONS (FROM /api/destinations) */}
      <section id="destinations" className="border-t bg-white" style={{ borderColor: 'var(--border)' }}>
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
          <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <h2 className="font-display section-title font-bold">Popular Destinations</h2>
              <p className="prose-pretty mt-1 text-base" style={{ color: 'var(--ink-muted)' }}>
                Explore curated countries, itineraries, and highlights managed by Jalan Overseas.
              </p>
            </div>
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="btn-outline w-fit rounded-lg px-3.5 py-1.5 text-xs font-semibold"
              >
                Clear search: &ldquo;{searchQuery}&rdquo;
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredDestinations.map((dest) => {
              const highlights = normalizeHighlights(dest.highlights);
              return (
                <article
                  key={dest.id}
                  className="interactive-card flex flex-col overflow-hidden rounded-2xl"
                >
                  <img
                    src={dest.imageUrl}
                    alt={dest.name}
                    className="block aspect-[4/3] w-full object-cover"
                  />
                  <div className="flex flex-1 flex-col justify-between gap-4 p-5">
                    <div className="space-y-2">
                      {dest.badge && (
                        <span
                          className="inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold"
                          style={{ backgroundColor: 'var(--brand-blue-soft)', color: 'var(--brand-blue-dark)' }}
                        >
                          {dest.badge}
                        </span>
                      )}
                      <h3 className="font-display text-2xl font-bold">{dest.name}</h3>
                      <p className="prose-pretty line-clamp-3 text-sm" style={{ color: 'var(--ink-muted)' }}>
                        {dest.description}
                      </p>
                      {highlights.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {highlights.slice(0, 4).map((h) => (
                            <span
                              key={h}
                              className="rounded-md px-2.5 py-1 text-xs"
                              style={{ backgroundColor: 'var(--surface-subtle)', color: 'var(--ink)' }}
                            >
                              {h}
                            </span>
                          ))}
                          {highlights.length > 4 && (
                            <span className="tabular-nums px-2 py-1 text-xs" style={{ color: 'var(--ink-muted)' }}>
                              +{highlights.length - 4} more
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                    <div className="flex items-center gap-2.5 border-t pt-3" style={{ borderColor: 'var(--border)' }}>
                      <Link
                        href={`/country/${slugifyCountry(dest.name)}`}
                        className="btn-primary flex-1 rounded-lg px-3.5 py-2 text-center text-sm font-semibold"
                      >
                        Detail
                      </Link>
                      <a
                        href={waLink(`Hello Jalan Overseas, I want to book a trip to ${dest.name}.`)}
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
        </div>
      </section>

      {/* CONCIERGE CTA BAND */}
      <section style={{ backgroundColor: 'var(--surface-deep)', color: '#ffffff' }}>
        <div className="scroll-reveal mx-auto grid max-w-7xl grid-cols-1 items-center gap-8 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-16">
          <div className="flex items-start gap-5 lg:col-span-7">
            <img
              src="/img/jojo_smiling.png"
              alt="Jojo mascot"
              className="jojo-float jojo-float-badge hidden h-20 w-16 shrink-0 rounded-xl bg-white p-1.5 object-contain sm:block"
            />
            <div className="space-y-3">
              <h2 className="font-display section-title font-bold text-white">
                Planning a family holiday, honeymoon, or group trip?
              </h2>
              <p className="prose-pretty text-base text-white/80">
                Share your destination, travel month, and pace—our advisors prepare a tailored itinerary with hotels, transfers, and visa timelines.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-3 lg:col-span-5 lg:justify-end">
            <a
              href={waLink('Hello Jalan Overseas, I would like a custom itinerary quote.')}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-accent inline-flex items-center gap-2 rounded-lg px-5 py-3 text-sm font-semibold"
            >
              <MessageCircle className="h-4 w-4" />
              <span>Chat on WhatsApp</span>
            </a>
            <Link
              href="/visa"
              className="rounded-lg border border-white/30 px-5 py-3 text-sm font-semibold text-white hover:bg-white/10"
            >
              Check Visa Services
            </Link>
          </div>
        </div>
      </section>

      {/* PROMO POSTER LIGHTBOX MODAL */}
      {activePromo && (
        <div
          onClick={() => setActivePromo(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border bg-white"
            style={{ borderColor: 'var(--border)' }}
          >
            <div
              className="flex items-center justify-between gap-4 border-b px-5 py-4"
              style={{ borderColor: 'var(--border)' }}
            >
              <div>
                <p className="text-xs font-semibold" style={{ color: 'var(--brand-orange-dark)' }}>
                  Special Promotion Poster
                </p>
                <h2 className="font-display text-xl font-bold">{activePromo.title || 'Promotion'}</h2>
              </div>
              <button
                type="button"
                onClick={() => setActivePromo(null)}
                className="btn-outline flex h-9 w-9 items-center justify-center rounded-lg"
                aria-label="Close poster"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-4 overflow-y-auto p-5">
              <img
                src={activePromo.imageUrl}
                alt={activePromo.title || 'Promo Poster'}
                className="mx-auto max-h-[60vh] w-full rounded-xl object-contain"
              />
              {activePromo.description && (
                <p className="prose-pretty text-sm" style={{ color: 'var(--ink-muted)' }}>
                  {activePromo.description}
                </p>
              )}
            </div>
            <div
              className="flex justify-end gap-2.5 border-t px-5 py-4"
              style={{ borderColor: 'var(--border)' }}
            >
              <button
                type="button"
                onClick={() => setActivePromo(null)}
                className="btn-outline rounded-lg px-4 py-2 text-sm font-semibold"
              >
                Close
              </button>
              <a
                href={waLink(`Hello Jalan Overseas, I want to book the ${activePromo.title || 'special'} promotion.`)}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary inline-flex items-center gap-2 rounded-lg px-5 py-2 text-sm font-semibold"
              >
                <MessageCircle className="h-4 w-4" />
                <span>Book via WhatsApp</span>
              </a>
            </div>
          </div>
        </div>
      )}

      {/* HOTEL CONCIERGE MODAL */}
      {hotelOpen && (
        <div
          onClick={() => setHotelOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg space-y-4 rounded-2xl border bg-white p-6"
            style={{ borderColor: 'var(--border)' }}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="font-display text-2xl font-bold">Hotel Concierge Request</h2>
                <p className="mt-1 text-sm" style={{ color: 'var(--ink-muted)' }}>
                  Tell us where you&apos;re staying and we&apos;ll send partner hotel rates on WhatsApp.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setHotelOpen(false)}
                className="btn-outline flex h-9 w-9 items-center justify-center rounded-lg"
                aria-label="Close modal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const msg = `Hello Jalan Overseas, I would like hotel rates:\n- Destination: ${hotelCity}\n- Stay: ${hotelNights} nights, ${hotelRooms} room(s)\n- Category: ${hotelTier}`;
                window.open(waLink(msg), '_blank', 'noopener,noreferrer');
                setHotelOpen(false);
              }}
              className="space-y-4"
            >
              <div>
                <label className="mb-1 block text-sm font-semibold">City or Country</label>
                <input
                  required
                  value={hotelCity}
                  onChange={(e) => setHotelCity(e.target.value)}
                  placeholder="e.g. Seoul, Dubai, Hanoi"
                  className="w-full rounded-lg border px-3.5 py-2.5 text-base sm:text-sm"
                  style={{ borderColor: 'var(--border-strong)', backgroundColor: 'var(--bg)' }}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-sm font-semibold">Nights</label>
                  <input
                    type="number"
                    min={1}
                    max={30}
                    value={hotelNights}
                    onChange={(e) => setHotelNights(e.target.value)}
                    className="tabular-nums w-full rounded-lg border px-3.5 py-2.5 text-base sm:text-sm"
                    style={{ borderColor: 'var(--border-strong)', backgroundColor: 'var(--bg)' }}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-semibold">Rooms</label>
                  <input
                    type="number"
                    min={1}
                    max={10}
                    value={hotelRooms}
                    onChange={(e) => setHotelRooms(e.target.value)}
                    className="tabular-nums w-full rounded-lg border px-3.5 py-2.5 text-base sm:text-sm"
                    style={{ borderColor: 'var(--border-strong)', backgroundColor: 'var(--bg)' }}
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-sm font-semibold">Category</label>
                <select
                  value={hotelTier}
                  onChange={(e) => setHotelTier(e.target.value)}
                  className="w-full rounded-lg border px-3.5 py-2.5 text-base sm:text-sm"
                  style={{ borderColor: 'var(--border-strong)', backgroundColor: 'var(--bg)' }}
                >
                  <option value="4-Star Central Hotel">4-Star Central Hotel</option>
                  <option value="5-Star Luxury / Resort">5-Star Luxury / Resort</option>
                  <option value="Family Suite / Connecting Rooms">Family Suite / Connecting Rooms</option>
                </select>
              </div>
              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setHotelOpen(false)}
                  className="btn-outline rounded-lg px-4 py-2 text-sm font-semibold"
                >
                  Cancel
                </button>
                <button type="submit" className="btn-primary rounded-lg px-5 py-2 text-sm font-semibold">
                  Open in WhatsApp
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}
