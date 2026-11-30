'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Mail, Phone } from 'lucide-react';

export default function Footer() {
  const pathname = usePathname();
  if (pathname?.startsWith('/admin') || pathname?.startsWith('/login')) {
    return null;
  }

  return (
    <footer className="border-t bg-white" style={{ borderColor: 'var(--border)' }}>
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
          <div>
            <img src="/img/JOS.png" alt="Jalan Overseas" className="block h-8 w-auto object-contain" />
            <p className="mt-2 text-sm" style={{ color: 'var(--ink-muted)' }}>
              Eyes to see the World — Your Trusted Partner for Overseas Travel.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
            <a
              href="mailto:info@jalanoverseas.com"
              className="inline-flex items-center gap-1.5 font-medium underline"
              style={{ color: 'var(--brand-blue-dark)' }}
            >
              <Mail className="h-4 w-4" />
              <span>info@jalanoverseas.com</span>
            </a>
            <a
              href="tel:+6281553548899"
              className="tabular-nums inline-flex items-center gap-1.5 font-medium underline"
              style={{ color: 'var(--brand-blue-dark)' }}
            >
              <Phone className="h-4 w-4" />
              <span>+62 815-5354-8899</span>
            </a>
          </div>
        </div>

        <div
          className="mt-8 flex flex-col items-start justify-between gap-3 border-t pt-6 text-xs sm:flex-row sm:items-center"
          style={{ borderColor: 'var(--border)', color: 'var(--ink-muted)' }}
        >
          <p>© {new Date().getFullYear()} Jalan Overseas. All rights reserved.</p>
          <div className="flex flex-wrap gap-4">
            <Link href="/" className="hover:underline">Explore</Link>
            <Link href="/#promotions" className="hover:underline">Promotions</Link>
            <Link href="/#destinations" className="hover:underline">Destinations</Link>
            <Link href="/visa" className="hover:underline">Visa Services</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
