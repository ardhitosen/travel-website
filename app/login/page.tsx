'use client';

import { useRouter } from 'next/navigation';
import { FormEvent, useState } from 'react';

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({ email, password }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error || 'Invalid email or password.');
        return;
      }
      router.push('/admin');
    } catch {
      setError('Unable to reach server. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center p-4" style={{ backgroundColor: 'var(--bg)' }}>
      <div
        className="w-full max-w-md space-y-6 rounded-2xl border bg-white p-7 sm:p-8"
        style={{ borderColor: 'var(--border)', boxShadow: '0 8px 24px -8px rgba(13,47,69,0.1)' }}
      >
        <div className="flex items-center justify-between gap-4">
          <img src="/img/JOS.png" alt="Jalan Overseas" className="h-8 w-auto object-contain" />
          <img src="/img/jojo_holiday.png" alt="Jojo mascot" className="h-12 w-auto object-contain" />
        </div>
        <div>
          <h1 className="text-2xl font-bold tracking-tight" style={{ color: 'var(--ink)' }}>
            Admin Login
          </h1>
          <p className="mt-1 text-sm" style={{ color: 'var(--ink-muted)' }}>
            Sign in to manage banners, destinations, visas, itineraries, and promo posters.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="email" className="mb-1.5 block text-sm font-semibold">
              Email
            </label>
            <input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@jalanoverseas.com"
              className="w-full rounded-lg border px-3.5 py-2.5 text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#1478b0]"
              style={{ borderColor: 'var(--border-strong)', backgroundColor: 'var(--bg)' }}
            />
          </div>
          <div>
            <label htmlFor="password" className="mb-1.5 block text-sm font-semibold">
              Password
            </label>
            <input
              id="password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-lg border px-3.5 py-2.5 text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#1478b0]"
              style={{ borderColor: 'var(--border-strong)', backgroundColor: 'var(--bg)' }}
            />
          </div>

          {error && (
            <p
              className="rounded-lg px-3 py-2 text-xs font-medium"
              style={{ backgroundColor: 'var(--danger-soft)', color: 'var(--danger)' }}
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="btn-primary w-full rounded-lg py-2.5 text-sm font-semibold disabled:opacity-60"
          >
            {submitting ? 'Signing in...' : 'Sign In to Dashboard'}
          </button>
        </form>
      </div>
    </main>
  );
}
