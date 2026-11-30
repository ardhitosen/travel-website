'use client';

import { useRouter } from 'next/navigation';
import { FormEvent, useCallback, useEffect, useState } from 'react';
import {
  CalendarRange,
  FileCheck2,
  Image as ImageIcon,
  MapPin,
  Menu,
  Plus,
  Search,
  Tag,
  Trash2,
  X,
} from 'lucide-react';

type TabId = 'banners' | 'destinations' | 'visas' | 'itineraries' | 'promos';

interface BannerSlide {
  id: number;
  imageUrl: string;
  fact: string;
  title?: string | null;
  destination: string;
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
interface VisaType {
  id: number;
  name: string;
  description: string;
  duration: string;
  processingTime: string;
  price: string;
  imageUrl?: string | null;
  requirements: string[] | string;
  documents: string[] | string;
  validity: string;
  destination: string;
}
interface ItineraryDay {
  dayNumber?: number;
  title?: string | null;
  description?: string | null;
  activities?: string[];
}
interface Itinerary {
  id: number;
  slug: string;
  name: string;
  city: string;
  duration: string;
  price: string;
  imageUrl: string;
  description: string;
  highlights: string[] | string;
  destinationId: number;
  days?: ItineraryDay[];
}
interface Promotion {
  id: number;
  imageUrl: string;
  title?: string | null;
  description?: string | null;
  position: number;
}

const TABS: { id: TabId; label: string; addLabel: string; subtitle: string }[] = [
  { id: 'banners', label: 'Banners', addLabel: 'Add Banner', subtitle: 'Manage rotating hero banner slides.' },
  { id: 'destinations', label: 'Destinations', addLabel: 'Add Destination', subtitle: 'Curate countries, copy, and highlights.' },
  { id: 'visas', label: 'Visas', addLabel: 'Add Visa', subtitle: 'Manage visa packages, processing times, and documents.' },
  { id: 'itineraries', label: 'Itineraries', addLabel: 'Add Itinerary', subtitle: 'Create day-by-day tour schedules and pricing.' },
  { id: 'promos', label: 'Promos', addLabel: 'Add Promo Poster', subtitle: 'Upload promotional posters featured on the homepage.' },
];

function toArr(raw: string[] | string | null | undefined): string[] {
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

async function uploadImage(file: File): Promise<string> {
  const fd = new FormData();
  fd.append('file', file);
  const res = await fetch('/api/upload', { method: 'POST', body: fd });
  if (!res.ok) throw new Error('Image upload failed');
  const data = await res.json();
  return data.url || data.imageUrl || data.secure_url || '';
}

export default function AdminDashboardPage() {
  const router = useRouter();
  const [authChecked, setAuthChecked] = useState(false);
  const [activeTab, setActiveTab] = useState<TabId>('banners');
  const [mobileNav, setMobileNav] = useState(false);
  const [search, setSearch] = useState('');

  const [banners, setBanners] = useState<BannerSlide[]>([]);
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [visas, setVisas] = useState<VisaType[]>([]);
  const [itineraries, setItineraries] = useState<Itinerary[]>([]);
  const [promos, setPromos] = useState<Promotion[]>([]);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [formFields, setFormFields] = useState<Record<string, string>>({});
  const [days, setDays] = useState<{ title: string; description: string }[]>([]);
  const [deleteTarget, setDeleteTarget] = useState<{ tab: TabId; id: number; label: string } | null>(null);

  const loadAll = useCallback(async () => {
    const [b, d, v, it, p] = await Promise.all([
      fetch('/api/banners').then((r) => (r.ok ? r.json() : [])),
      fetch('/api/destinations').then((r) => (r.ok ? r.json() : [])),
      fetch('/api/visa').then((r) => (r.ok ? r.json() : [])),
      fetch('/api/itineraries').then((r) => (r.ok ? r.json() : [])),
      fetch('/api/promotions').then((r) => (r.ok ? r.json() : [])),
    ]);
    setBanners(Array.isArray(b) ? b : []);
    setDestinations(Array.isArray(d) ? d : []);
    setVisas(Array.isArray(v) ? v : []);
    setItineraries(Array.isArray(it) ? it : []);
    setPromos(Array.isArray(p) ? p : []);
  }, []);

  useEffect(() => {
    fetch('/api/auth/me', { credentials: 'same-origin' })
      .then((res) => {
        if (!res.ok) {
          router.replace('/login');
          return;
        }
        setAuthChecked(true);
        loadAll();
      })
      .catch(() => router.replace('/login'));
  }, [router, loadAll]);

  function openCreate() {
    setEditingId(null);
    setPendingFile(null);
    setPreviewUrl('');
    setFormFields({ destinationId: String(destinations[0]?.id ?? ''), destination: destinations[0]?.name ?? '' });
    setDays([{ title: '', description: '' }]);
    setDrawerOpen(true);
  }

  async function openEdit(tab: TabId, item: any) {
    setEditingId(item.id);
    setPendingFile(null);
    setPreviewUrl(item.imageUrl || '');
    if (tab === 'banners') {
      setFormFields({
        destination: item.destination || '',
        title: item.title || '',
        fact: item.fact || '',
        position: String(item.position ?? 0),
      });
    } else if (tab === 'destinations') {
      setFormFields({
        name: item.name || '',
        description: item.description || '',
        badge: item.badge || '',
        highlights: toArr(item.highlights).join(', '),
      });
    } else if (tab === 'visas') {
      setFormFields({
        name: item.name || '',
        destination: item.destination || '',
        duration: item.duration || '',
        processingTime: item.processingTime || '',
        price: item.price || '',
        validity: item.validity || '',
        description: item.description || '',
        requirements: toArr(item.requirements).join(', '),
        documents: toArr(item.documents).join(', '),
      });
    } else if (tab === 'itineraries') {
      const full = await fetch(`/api/itineraries/${item.id}`).then((r) => (r.ok ? r.json() : item));
      setFormFields({
        name: full.name || '',
        slug: full.slug || '',
        city: full.city || '',
        duration: full.duration || '',
        price: full.price || '',
        destinationId: String(full.destinationId ?? destinations[0]?.id ?? ''),
        description: full.description || '',
        highlights: toArr(full.highlights).join(', '),
      });
      setDays(
        Array.isArray(full.days) && full.days.length > 0
          ? full.days.map((d: ItineraryDay) => ({ title: d.title || '', description: d.description || '' }))
          : [{ title: '', description: '' }]
      );
    } else if (tab === 'promos') {
      setFormFields({
        title: item.title || '',
        description: item.description || '',
        position: String(item.position ?? 0),
      });
    }
    setDrawerOpen(true);
  }

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      let imageUrl = previewUrl;
      if (pendingFile) {
        imageUrl = await uploadImage(pendingFile);
      }
      const csv = (k: string) =>
        (formFields[k] || '')
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean);

      const endpointMap: Record<TabId, string> = {
        banners: '/api/banners',
        destinations: '/api/destinations',
        visas: '/api/visa',
        itineraries: '/api/itineraries',
        promos: '/api/promotions',
      };

      let payload: Record<string, unknown> = {};
      if (activeTab === 'banners') {
        payload = {
          imageUrl,
          destination: formFields.destination || '',
          title: formFields.title || '',
          fact: formFields.fact || '',
          position: Number(formFields.position) || 0,
        };
      } else if (activeTab === 'destinations') {
        payload = {
          name: formFields.name || '',
          description: formFields.description || '',
          badge: formFields.badge || null,
          highlights: csv('highlights'),
          imageUrl,
        };
      } else if (activeTab === 'visas') {
        payload = {
          name: formFields.name || '',
          destination: formFields.destination || '',
          duration: formFields.duration || '',
          processingTime: formFields.processingTime || '',
          price: formFields.price || '',
          validity: formFields.validity || '',
          description: formFields.description || '',
          requirements: csv('requirements'),
          documents: csv('documents'),
          imageUrl: imageUrl || null,
        };
      } else if (activeTab === 'itineraries') {
        payload = {
          name: formFields.name || '',
          slug:
            formFields.slug ||
            (formFields.name || '').toLowerCase().replace(/[^a-z0-9]+/g, '-'),
          city: formFields.city || '',
          duration: formFields.duration || '',
          price: formFields.price || '',
          destinationId: Number(formFields.destinationId),
          description: formFields.description || '',
          highlights: csv('highlights'),
          imageUrl,
          days: days.map((d, idx) => ({
            dayNumber: idx + 1,
            title: d.title,
            description: d.description,
            activities: d.description ? [d.description] : [],
          })),
        };
      } else if (activeTab === 'promos') {
        payload = {
          imageUrl,
          title: formFields.title || '',
          description: formFields.description || '',
          position: Number(formFields.position) || 0,
        };
      }

      const base = endpointMap[activeTab];
      const url = editingId ? `${base}/${editingId}` : base;
      const method = editingId ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error('Save failed');
      setDrawerOpen(false);
      await loadAll();
    } finally {
      setSaving(false);
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    const endpointMap: Record<TabId, string> = {
      banners: '/api/banners',
      destinations: '/api/destinations',
      visas: '/api/visa',
      itineraries: '/api/itineraries',
      promos: '/api/promotions',
    };
    await fetch(`${endpointMap[deleteTarget.tab]}/${deleteTarget.id}`, { method: 'DELETE' });
    setDeleteTarget(null);
    await loadAll();
  }

  if (!authChecked) {
    return (
      <div className="flex min-h-screen items-center justify-center text-sm" style={{ color: 'var(--ink-muted)' }}>
        Checking admin session...
      </div>
    );
  }

  const counts: Record<TabId, number> = {
    banners: banners.length,
    destinations: destinations.length,
    visas: visas.length,
    itineraries: itineraries.length,
    promos: promos.length,
  };

  const icons: Record<TabId, any> = {
    banners: ImageIcon,
    destinations: MapPin,
    visas: FileCheck2,
    itineraries: CalendarRange,
    promos: Tag,
  };

  const tabMeta = TABS.find((t) => t.id === activeTab)!;
  const q = search.trim().toLowerCase();
  const listByTab: Record<TabId, any[]> = { banners, destinations, visas, itineraries, promos };
  const visibleItems = listByTab[activeTab].filter((item) => !q || JSON.stringify(item).toLowerCase().includes(q));

  return (
    <div className="flex min-h-screen flex-col lg:flex-row" style={{ backgroundColor: 'var(--bg)' }}>
      {/* Sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:flex lg:w-64 lg:flex-col" style={{ backgroundColor: 'var(--surface-deep)' }}>
        <div className="flex h-16 items-center border-b border-white/10 px-5">
          <div className="rounded-lg bg-white px-2.5 py-1.5">
            <img src="/img/JOS.png" alt="Jalan Overseas" className="h-6 w-auto object-contain" />
          </div>
        </div>
        <nav className="flex-1 space-y-1 px-3 py-5">
          {TABS.map((t) => {
            const Icon = icons[t.id];
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  setActiveTab(t.id);
                  setSearch('');
                }}
                className="flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-sm transition-colors"
                style={{
                  backgroundColor: active ? 'var(--brand-blue)' : 'transparent',
                  color: active ? '#ffffff' : '#c7d9e6',
                  fontWeight: active ? 600 : 500,
                }}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="h-4 w-4" />
                  <span>{t.label}</span>
                </span>
                <span className="tabular-nums rounded-full bg-white/15 px-2 py-0.5 text-xs">{counts[t.id]}</span>
              </button>
            );
          })}
        </nav>
      </aside>

      {/* Mobile Header */}
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b bg-white px-4 lg:hidden" style={{ borderColor: 'var(--border)' }}>
        <img src="/img/JOS.png" alt="Jalan Overseas" className="h-7 w-auto object-contain" />
        <button
          type="button"
          onClick={() => setMobileNav((v) => !v)}
          className="btn-outline flex h-9 w-9 items-center justify-center rounded-lg"
          aria-label="Toggle admin menu"
        >
          <Menu className="h-4 w-4" />
        </button>
      </header>
      {mobileNav && (
        <div className="space-y-1 px-4 py-3 lg:hidden" style={{ backgroundColor: 'var(--surface-deep)' }}>
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                setActiveTab(t.id);
                setMobileNav(false);
              }}
              className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-sm text-white"
              style={{ backgroundColor: activeTab === t.id ? 'var(--brand-blue)' : 'transparent' }}
            >
              <span>{t.label}</span>
              <span className="tabular-nums text-xs">{counts[t.id]}</span>
            </button>
          ))}
        </div>
      )}

      {/* Main Content */}
      <div className="flex flex-1 flex-col lg:pl-64">
        <div className="flex flex-col justify-between gap-4 border-b bg-white px-4 py-4 sm:flex-row sm:items-center sm:px-6 lg:px-8" style={{ borderColor: 'var(--border)' }}>
          <div>
            <h1 className="text-xl font-bold sm:text-2xl">{tabMeta.label}</h1>
            <p className="text-sm" style={{ color: 'var(--ink-muted)' }}>{tabMeta.subtitle}</p>
          </div>
          <div className="flex items-center gap-2.5">
            <div className="relative flex-1 sm:w-56">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2" style={{ color: 'var(--ink-muted)' }} />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Filter items..."
                className="w-full rounded-lg border py-2 pr-3 pl-9 text-base sm:text-sm"
                style={{ borderColor: 'var(--border-strong)', backgroundColor: 'var(--bg)' }}
              />
            </div>
            <button
              type="button"
              onClick={openCreate}
              className="btn-primary inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-semibold whitespace-nowrap"
            >
              <Plus className="h-4 w-4" />
              <span>{tabMeta.addLabel}</span>
            </button>
          </div>
        </div>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
            {visibleItems.map((item) => {
              const title = item.name || item.title || item.destination || `#${item.id}`;
              return (
                <article
                  key={item.id}
                  className="flex flex-col overflow-hidden rounded-xl border bg-white"
                  style={{ borderColor: 'var(--border)' }}
                >
                  {item.imageUrl && (
                    <img src={item.imageUrl} alt={title} className="block aspect-[16/10] w-full object-cover" />
                  )}
                  <div className="flex flex-1 flex-col justify-between gap-3 p-4">
                    <div>
                      <h2 className="text-base font-bold">{title}</h2>
                      {(item.fact || item.description || item.processingTime) && (
                        <p className="mt-1 line-clamp-2 text-xs" style={{ color: 'var(--ink-muted)' }}>
                          {item.fact || item.description || `${item.processingTime} • ${item.price}`}
                        </p>
                      )}
                    </div>
                    <div className="flex justify-end gap-2 border-t pt-3" style={{ borderColor: 'var(--border)' }}>
                      {activeTab !== 'promos' && (
                        <button
                          type="button"
                          onClick={() => openEdit(activeTab, item)}
                          className="btn-outline rounded-lg px-3 py-1.5 text-xs font-semibold"
                        >
                          Edit
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setDeleteTarget({ tab: activeTab, id: item.id, label: title })}
                        className="inline-flex items-center gap-1 rounded-lg border px-3 py-1.5 text-xs font-semibold"
                        style={{ borderColor: 'var(--border)', color: 'var(--danger)' }}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>Delete</span>
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </main>
      </div>

      {/* Create / Edit Slide-Over Drawer */}
      {drawerOpen && (
        <div onClick={() => setDrawerOpen(false)} className="fixed inset-0 z-50 flex justify-end bg-black/50">
          <div onClick={(e) => e.stopPropagation()} className="flex h-full w-full max-w-xl flex-col bg-white">
            <div className="flex items-center justify-between border-b px-6 py-4" style={{ borderColor: 'var(--border)' }}>
              <h2 className="text-lg font-bold">{editingId ? `Edit ${tabMeta.label}` : tabMeta.addLabel}</h2>
              <button type="button" onClick={() => setDrawerOpen(false)} className="btn-outline flex h-9 w-9 items-center justify-center rounded-lg">
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleSave} className="flex-1 space-y-4 overflow-y-auto p-6">
              <div>
                <label className="mb-1 block text-xs font-semibold">Image / Poster Upload</label>
                {previewUrl && <img src={previewUrl} alt="Preview" className="mb-2 h-32 w-full rounded-lg object-cover" />}
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (!f) return;
                    setPendingFile(f);
                    setPreviewUrl(URL.createObjectURL(f));
                  }}
                  className="block w-full text-xs"
                />
              </div>

              {activeTab === 'banners' && (
                <>
                  <input required placeholder="Destination (e.g. South Korea)" value={formFields.destination || ''} onChange={(e) => setFormFields({ ...formFields, destination: e.target.value })} className="w-full rounded-lg border px-3 py-2 text-sm" />
                  <input placeholder="Title (optional)" value={formFields.title || ''} onChange={(e) => setFormFields({ ...formFields, title: e.target.value })} className="w-full rounded-lg border px-3 py-2 text-sm" />
                  <input required placeholder="Fact / Caption" value={formFields.fact || ''} onChange={(e) => setFormFields({ ...formFields, fact: e.target.value })} className="w-full rounded-lg border px-3 py-2 text-sm" />
                  <div>
                    <label className="mb-1 block text-xs font-semibold" style={{ color: 'var(--ink)' }}>
                      Display Order (Position)
                    </label>
                    <input type="number" min={0} placeholder="0" value={formFields.position || '0'} onChange={(e) => setFormFields({ ...formFields, position: e.target.value })} className="tabular-nums w-full rounded-lg border px-3 py-2 text-sm" />
                    <p className="mt-1 text-xs" style={{ color: 'var(--ink-muted)' }}>
                      Controls the slide sequence on the homepage carousel (0 = shown first, 1 = second, etc.).
                    </p>
                  </div>
                </>
              )}

              {activeTab === 'destinations' && (
                <>
                  <input required placeholder="Destination Name" value={formFields.name || ''} onChange={(e) => setFormFields({ ...formFields, name: e.target.value })} className="w-full rounded-lg border px-3 py-2 text-sm" />
                  <textarea rows={3} placeholder="Description" value={formFields.description || ''} onChange={(e) => setFormFields({ ...formFields, description: e.target.value })} className="w-full rounded-lg border px-3 py-2 text-sm" />
                  <input placeholder="Highlights (comma separated)" value={formFields.highlights || ''} onChange={(e) => setFormFields({ ...formFields, highlights: e.target.value })} className="w-full rounded-lg border px-3 py-2 text-sm" />
                  <input placeholder="Badge (optional)" value={formFields.badge || ''} onChange={(e) => setFormFields({ ...formFields, badge: e.target.value })} className="w-full rounded-lg border px-3 py-2 text-sm" />
                </>
              )}

              {activeTab === 'visas' && (
                <>
                  <input required placeholder="Visa Name" value={formFields.name || ''} onChange={(e) => setFormFields({ ...formFields, name: e.target.value })} className="w-full rounded-lg border px-3 py-2 text-sm" />
                  <input required placeholder="Destination Country" value={formFields.destination || ''} onChange={(e) => setFormFields({ ...formFields, destination: e.target.value })} className="w-full rounded-lg border px-3 py-2 text-sm" />
                  <div className="grid grid-cols-2 gap-3">
                    <input placeholder="Duration" value={formFields.duration || ''} onChange={(e) => setFormFields({ ...formFields, duration: e.target.value })} className="rounded-lg border px-3 py-2 text-sm" />
                    <input placeholder="Processing Time" value={formFields.processingTime || ''} onChange={(e) => setFormFields({ ...formFields, processingTime: e.target.value })} className="rounded-lg border px-3 py-2 text-sm" />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <input placeholder="Price" value={formFields.price || ''} onChange={(e) => setFormFields({ ...formFields, price: e.target.value })} className="rounded-lg border px-3 py-2 text-sm" />
                    <input placeholder="Validity" value={formFields.validity || ''} onChange={(e) => setFormFields({ ...formFields, validity: e.target.value })} className="rounded-lg border px-3 py-2 text-sm" />
                  </div>
                  <textarea rows={2} placeholder="Description" value={formFields.description || ''} onChange={(e) => setFormFields({ ...formFields, description: e.target.value })} className="w-full rounded-lg border px-3 py-2 text-sm" />
                  <input placeholder="Requirements (comma separated)" value={formFields.requirements || ''} onChange={(e) => setFormFields({ ...formFields, requirements: e.target.value })} className="w-full rounded-lg border px-3 py-2 text-sm" />
                  <input placeholder="Documents (comma separated)" value={formFields.documents || ''} onChange={(e) => setFormFields({ ...formFields, documents: e.target.value })} className="w-full rounded-lg border px-3 py-2 text-sm" />
                </>
              )}

              {activeTab === 'itineraries' && (
                <>
                  <input required placeholder="Itinerary Name" value={formFields.name || ''} onChange={(e) => setFormFields({ ...formFields, name: e.target.value })} className="w-full rounded-lg border px-3 py-2 text-sm" />
                  <select value={formFields.destinationId || ''} onChange={(e) => setFormFields({ ...formFields, destinationId: e.target.value })} className="w-full rounded-lg border px-3 py-2 text-sm">
                    {destinations.map((d) => (
                      <option key={d.id} value={d.id}>{d.name}</option>
                    ))}
                  </select>
                  <div className="grid grid-cols-2 gap-3">
                    <input required placeholder="City" value={formFields.city || ''} onChange={(e) => setFormFields({ ...formFields, city: e.target.value })} className="rounded-lg border px-3 py-2 text-sm" />
                    <input placeholder="Duration" value={formFields.duration || ''} onChange={(e) => setFormFields({ ...formFields, duration: e.target.value })} className="rounded-lg border px-3 py-2 text-sm" />
                  </div>
                  <input placeholder="Price" value={formFields.price || ''} onChange={(e) => setFormFields({ ...formFields, price: e.target.value })} className="w-full rounded-lg border px-3 py-2 text-sm" />
                  <textarea rows={2} placeholder="Description" value={formFields.description || ''} onChange={(e) => setFormFields({ ...formFields, description: e.target.value })} className="w-full rounded-lg border px-3 py-2 text-sm" />
                  <input placeholder="Highlights (comma separated)" value={formFields.highlights || ''} onChange={(e) => setFormFields({ ...formFields, highlights: e.target.value })} className="w-full rounded-lg border px-3 py-2 text-sm" />
                  <div className="space-y-2 border-t pt-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold">Days ({days.length})</span>
                      <button type="button" onClick={() => setDays([...days, { title: '', description: '' }])} className="btn-outline rounded-md px-2.5 py-1 text-xs font-semibold">
                        + Add Day
                      </button>
                    </div>
                    {days.map((day, idx) => (
                      <div key={idx} className="space-y-1.5 rounded-lg border p-3">
                        <div className="flex justify-between text-xs font-bold">
                          <span>Day {idx + 1}</span>
                          {days.length > 1 && (
                            <button type="button" onClick={() => setDays(days.filter((_, i) => i !== idx))} style={{ color: 'var(--danger)' }}>
                              Remove
                            </button>
                          )}
                        </div>
                        <input placeholder={`Title for day ${idx + 1}`} value={day.title} onChange={(e) => setDays(days.map((d, i) => (i === idx ? { ...d, title: e.target.value } : d)))} className="w-full rounded-md border px-2.5 py-1.5 text-sm" />
                        <textarea rows={2} placeholder={`Description for day ${idx + 1}`} value={day.description} onChange={(e) => setDays(days.map((d, i) => (i === idx ? { ...d, description: e.target.value } : d)))} className="w-full rounded-md border px-2.5 py-1.5 text-sm" />
                      </div>
                    ))}
                  </div>
                </>
              )}

              {activeTab === 'promos' && (
                <>
                  <input placeholder="Promo Poster Title (optional)" value={formFields.title || ''} onChange={(e) => setFormFields({ ...formFields, title: e.target.value })} className="w-full rounded-lg border px-3 py-2 text-sm" />
                  <textarea rows={3} placeholder="Promo Caption / Description (optional)" value={formFields.description || ''} onChange={(e) => setFormFields({ ...formFields, description: e.target.value })} className="w-full rounded-lg border px-3 py-2 text-sm" />
                  <div>
                    <label className="mb-1 block text-xs font-semibold" style={{ color: 'var(--ink)' }}>
                      Display Order (Position)
                    </label>
                    <input type="number" min={0} placeholder="0" value={formFields.position || '0'} onChange={(e) => setFormFields({ ...formFields, position: e.target.value })} className="tabular-nums w-full rounded-lg border px-3 py-2 text-sm" />
                    <p className="mt-1 text-xs" style={{ color: 'var(--ink-muted)' }}>
                      Controls the display order in Special Promotions (0 = shown first; lower numbers appear earlier).
                    </p>
                  </div>
                </>
              )}

              <div className="flex justify-end gap-2.5 border-t pt-4">
                <button type="button" onClick={() => setDrawerOpen(false)} className="btn-outline rounded-lg px-4 py-2 text-sm font-semibold">Cancel</button>
                <button type="submit" disabled={saving} className="btn-primary rounded-lg px-5 py-2 text-sm font-semibold disabled:opacity-60">
                  {saving ? 'Saving...' : 'Save'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div onClick={() => setDeleteTarget(null)} className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div onClick={(e) => e.stopPropagation()} className="w-full max-w-md space-y-4 rounded-2xl border bg-white p-6">
            <h2 className="text-lg font-bold">Delete &ldquo;{deleteTarget.label}&rdquo;?</h2>
            <p className="text-sm" style={{ color: 'var(--ink-muted)' }}>This permanently removes the record from your database.</p>
            <div className="flex justify-end gap-2.5">
              <button type="button" onClick={() => setDeleteTarget(null)} className="btn-outline rounded-lg px-4 py-2 text-sm font-semibold">Cancel</button>
              <button type="button" onClick={confirmDelete} className="rounded-lg px-4 py-2 text-sm font-semibold text-white" style={{ backgroundColor: 'var(--danger)' }}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}