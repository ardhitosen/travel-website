'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Menu, MessageCircle, X } from 'lucide-react';

const WHATSAPP_URL =
  'https://wa.me/6281553548899?text=Hello%20Jalan%20Overseas%2C%20I%20would%20like%20to%20plan%20an%20overseas%20trip.';

type NavId = 'explore' | 'promotions' | 'destinations' | 'visa';

const NAV_LINKS: { id: NavId; href: string; label: string }[] = [
  { id: 'explore', href: '/', label: 'Explore' },
  { id: 'promotions', href: '/#promotions', label: 'Promotions' },
  { id: 'destinations', href: '/#destinations', label: 'Destinations' },
  { id: 'visa', href: '/visa', label: 'Visa Services' },
];

export default function Header() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [progress, setProgress] = useState(0);
  const [activeNav, setActiveNav] = useState<NavId>('explore');

  // Sync active tab with route, hash, and scroll position on Home
  useEffect(() => {
    if (!pathname) return;
    if (pathname.startsWith('/visa')) {
      setActiveNav('visa');
      return;
    }
    if (pathname.startsWith('/country') || pathname.startsWith('/itinerary')) {
      setActiveNav('destinations');
      return;
    }

    const syncHash = () => {
      const hash = window.location.hash.replace('#', '');
      if (hash === 'promotions') setActiveNav('promotions');
      else if (hash === 'destinations') setActiveNav('destinations');
      else setActiveNav('explore');
    };

    syncHash();
    window.addEventListener('hashchange', syncHash);
    return () => window.removeEventListener('hashchange', syncHash);
  }, [pathname]);

  useEffect(() => {
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const docH = document.documentElement.scrollHeight - window.innerHeight;
        setProgress(docH > 0 ? Math.min(1, Math.max(0, window.scrollY / docH)) : 0);

        if (pathname === '/') {
          const offset = window.scrollY + 140;
          const destEl = document.getElementById('destinations');
          const promoEl = document.getElementById('promotions');

          if (destEl && offset >= destEl.offsetTop) {
            setActiveNav('destinations');
          } else if (promoEl && offset >= promoEl.offsetTop) {
            setActiveNav('promotions');
          } else {
            setActiveNav('explore');
          }
        }

        ticking = false;
      });
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, [pathname]);

  if (pathname?.startsWith('/admin') || pathname?.startsWith('/login')) {
    return null;
  }

  function handleNavClick(item: { id: NavId; href: string }) {
    setActiveNav(item.id);
    setMobileOpen(false);
    if (item.id === 'explore' && pathname === '/') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      if (window.location.hash) {
        window.history.replaceState(null, '', '/');
      }
    }
  }

  return (
    <header
      className="sticky top-0 z-30 border-b bg-white/95 backdrop-blur-sm"
      style={{ borderColor: 'var(--border)' }}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-0 -bottom-px h-[2px] w-full origin-left"
        style={{
          transform: `scaleX(${progress})`,
          background: 'linear-gradient(90deg, var(--brand-blue), var(--brand-orange))',
        }}
      />

      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          onClick={() => handleNavClick({ id: 'explore', href: '/' })}
          className="flex items-center rounded-md px-1 py-1"
        >
          <img
            src="/img/JOS.png"
            alt="Jalan Overseas"
            className="block h-8 w-auto object-contain sm:h-9"
          />
        </Link>

        <nav aria-label="Primary navigation" className="hidden items-center gap-1 md:flex">
          {NAV_LINKS.map((item) => {
            const active = activeNav === item.id;
            return (
              <Link
                key={item.id}
                href={item.href}
                onClick={() => handleNavClick(item)}
                aria-current={active ? 'page' : undefined}
                className="rounded-lg px-3.5 py-2 text-sm whitespace-nowrap transition-colors"
                style={{
                  color: active ? 'var(--brand-blue-dark)' : 'var(--ink-muted)',
                  backgroundColor: active ? 'var(--brand-blue-soft)' : 'transparent',
                  fontWeight: active ? 600 : 500,
                }}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          <a
            href={WHATSAPP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-primary hidden items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold whitespace-nowrap sm:inline-flex"
          >
            <MessageCircle className="h-4 w-4" />
            <span>WhatsApp Us</span>
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="btn-outline inline-flex h-10 w-10 items-center justify-center rounded-lg md:hidden"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div
          className="space-y-1 border-t bg-white px-4 py-3 md:hidden"
          style={{ borderColor: 'var(--border)' }}
        >
          {NAV_LINKS.map((item) => {
            const active = activeNav === item.id;
            return (
              <Link
                key={item.id}
                href={item.href}
                onClick={() => handleNavClick(item)}
                aria-current={active ? 'page' : undefined}
                className="block rounded-lg px-3 py-2.5 text-base transition-colors"
                style={{
                  color: active ? 'var(--brand-blue-dark)' : 'var(--ink)',
                  backgroundColor: active ? 'var(--brand-blue-soft)' : 'transparent',
                  fontWeight: active ? 600 : 500,
                }}
              >
                {item.label}
              </Link>
            );
          })}
          <div className="mt-2 border-t pt-3" style={{ borderColor: 'var(--border)' }}>
            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold"
            >
              <MessageCircle className="h-4 w-4" />
              <span>WhatsApp +62 815-5354-8899</span>
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
