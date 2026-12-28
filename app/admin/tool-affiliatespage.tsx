'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  DEFAULT_AFFILIATE_CONFIG,
  TOOL_SLOTS,
} from '@/lib/tool-affiliates-defaults';

interface ToolProduct {
  id: string;
  title: string;
  badge: string;
  reason: string;
  url: string;
  cta: string;
  imageUrl: string;
}

export default function ToolAffiliatesAdminPage() {
  const [products, setProducts] = useState<ToolProduct[]>([]);
  const [slots, setSlots] = useState<Record<string, string>>({});
  const [updatedAt, setUpdatedAt] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState('');
  const [activeTab, setActiveTab] = useState<'catalog' | 'slots'>('catalog');
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetch('/api/tool-affiliates', { cache: 'no-store' })
      .then((res) => res.json())
      .then((data) => {
        setProducts(
          Array.isArray(data.products)
            ? data.products
            : DEFAULT_AFFILIATE_CONFIG.products
        );
        setSlots(data.slots || DEFAULT_AFFILIATE_CONFIG.slots);
        setUpdatedAt(data.updatedAt || null);
      })
      .catch(() => {
        setStatus('❌ Failed to load affiliate config. Showing defaults.');
        setProducts(DEFAULT_AFFILIATE_CONFIG.products);
        setSlots(DEFAULT_AFFILIATE_CONFIG.slots);
      })
      .finally(() => setLoading(false));
  }, []);

  const usageCountById = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const productId of Object.values(slots)) {
      counts[productId] = (counts[productId] || 0) + 1;
    }
    return counts;
  }, [slots]);

  const groupedSlots = useMemo(() => {
    const groups: Record<string, typeof TOOL_SLOTS> = {};
    for (const slot of TOOL_SLOTS) {
      if (!groups[slot.tool]) groups[slot.tool] = [];
      groups[slot.tool].push(slot);
    }
    return Object.entries(groups);
  }, []);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return products;
    return products.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.badge.toLowerCase().includes(q) ||
        p.id.toLowerCase().includes(q) ||
        p.url.toLowerCase().includes(q)
    );
  }, [products, search]);

  const updateProductField = (
    id: string,
    field: keyof ToolProduct,
    value: string
  ) => {
    setProducts((prev) =>
      prev.map((item) => (item.id === id ? { ...item, [field]: value } : item))
    );
  };

  const handleAddProduct = () => {
    const newId = `custom-${Date.now()}`;
    const newItem: ToolProduct = {
      id: newId,
      title: 'New RV Affiliate Product',
      badge: 'Top Pick',
      reason: 'Short 1–2 sentence explanation of why this matches the user’s sizing.',
      url: 'https://www.amazon.com/',
      cta: 'Check Price',
      imageUrl: '',
    };
    setProducts((prev) => [newItem, ...prev]);
    setSearch('');
    setStatus('Added new product at the top — edit its details and click Save.');
  };

  const handleDeleteProduct = (id: string, title: string) => {
    if (products.length <= 1) {
      setStatus('❌ You need at least 1 product in the catalog.');
      return;
    }
    const usedIn = usageCountById[id] || 0;
    const msg =
      usedIn > 0
        ? `"${title}" is assigned to ${usedIn} calculator slot(s). Delete it and reassign those slots to another product?`
        : `Delete "${title}"?`;
    if (!confirm(msg)) return;

    const remaining = products.filter((p) => p.id !== id);
    const fallbackId = remaining[0].id;
    setProducts(remaining);
    setSlots((prev) => {
      const next = { ...prev };
      for (const key of Object.keys(next)) {
        if (next[key] === id) next[key] = fallbackId;
      }
      return next;
    });
    setStatus(`Removed "${title}" — click Save & Publish Live to apply.`);
  };

  const handleImageUpload = async (id: string, file: File) => {
    setStatus('Uploading product image to Cloudinary...');
    const formData = new FormData();
    formData.append('file', file);
    try {
      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      if (data.url) {
        updateProductField(id, 'imageUrl', data.url);
        setStatus('✅ Image uploaded — remember to click Save & Publish Live.');
      } else {
        setStatus(`❌ Upload failed: ${data.error || 'Unknown error'}`);
      }
    } catch {
      setStatus('❌ Network error during image upload.');
    }
  };

  const handleSave = async () => {
    setSaving(true);
    setStatus('Saving to Firestore & refreshing all 5 calculator pages...');
    try {
      const res = await fetch('/api/tool-affiliates', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ products, slots }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus(`❌ ${data.error || 'Save failed'}`);
        return;
      }
      setProducts(data.products);
      setSlots(data.slots);
      setUpdatedAt(data.updatedAt || null);
      const time = new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      });
      setStatus(`✅ Saved & published live across all 5 tools at ${time}!`);
    } catch {
      setStatus('❌ Network error while saving.');
    } finally {
      setSaving(false);
    }
  };

  const handleResetDefaults = () => {
    if (
      !confirm(
        'Reset all products and calculator slot assignments back to defaults? (Changes apply after you click Save.)'
      )
    ) {
      return;
    }
    setProducts(DEFAULT_AFFILIATE_CONFIG.products);
    setSlots(DEFAULT_AFFILIATE_CONFIG.slots);
    setStatus('Reset in editor — click Save & Publish Live to commit.');
  };

  return (
    <div className="max-w-[1300px] mx-auto p-4 md:p-8 space-y-6 pb-20">
      {/* Sticky Header Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 sticky top-4 z-20 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl md:text-2xl font-black text-slate-900">
            Calculator Affiliate Manager
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Update a product link once here to sync across all 5 RV calculators.
            {updatedAt && (
              <span className="ml-2 text-slate-400">
                Last saved: {new Date(updatedAt).toLocaleString()}
              </span>
            )}
          </p>
          {status && (
            <p className="text-xs font-bold text-emerald-700 mt-1.5">{status}</p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/tools"
            target="_blank"
            className="text-xs font-bold text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 px-3.5 py-2.5 rounded-xl transition"
          >
            Open /tools ↗
          </Link>
          <button
            type="button"
            onClick={handleResetDefaults}
            className="text-xs font-bold text-slate-600 hover:text-red-700 bg-white border border-slate-300 px-3.5 py-2.5 rounded-xl transition"
          >
            Reset Defaults
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={saving || loading}
            className="text-xs font-extrabold bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white px-5 py-2.5 rounded-xl shadow-sm transition"
          >
            {saving ? 'Saving...' : 'Save & Publish Live'}
          </button>
        </div>
      </div>

      {/* Mode Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex bg-white border border-slate-200 rounded-xl p-1 shadow-sm">
          <button
            type="button"
            onClick={() => setActiveTab('catalog')}
            className={`px-4 py-2 rounded-lg text-xs font-extrabold transition ${
              activeTab === 'catalog'
                ? 'bg-slate-900 text-emerald-400'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            1. Product Catalog ({products.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('slots')}
            className={`px-4 py-2 rounded-lg text-xs font-extrabold transition ${
              activeTab === 'slots'
                ? 'bg-slate-900 text-emerald-400'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            2. Calculator Slot Assignments ({TOOL_SLOTS.length})
          </button>
        </div>

        {activeTab === 'catalog' && (
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter products..."
              className="flex-1 sm:w-64 bg-white border border-slate-300 rounded-xl px-3.5 py-2 text-xs text-slate-900 focus:outline-none focus:border-emerald-500"
            />
            <button
              type="button"
              onClick={handleAddProduct}
              className="bg-slate-900 hover:bg-slate-800 text-emerald-400 font-bold text-xs px-4 py-2 rounded-xl whitespace-nowrap transition"
            >
              + Add Product
            </button>
          </div>
        )}
      </div>

      {loading ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-sm text-slate-500">
          Loading tool affiliate products...
        </div>
      ) : activeTab === 'catalog' ? (
        <div className="space-y-4">
          <div className="bg-slate-900 text-slate-300 text-xs rounded-xl px-4 py-3">
            <strong className="text-emerald-400">Optional dynamic tokens:</strong>{' '}
            You can keep or delete tokens like <code>{'{voltage}'}</code>,{' '}
            <code>{'{usable100}'}</code>, <code>{'{usable200}'}</code>,{' '}
            <code>{'{inverterW}'}</code>, <code>{'{fuseAmps}'}</code>, and{' '}
            <code>{'{cable}'}</code>. Plain product names (e.g.{' '}
            <em>Bluetti AC200L</em>) work cleanly without any tokens.
          </div>

          <div className="grid grid-cols-1 gap-4">
            {filteredProducts.map((product) => {
              const usedCount = usageCountById[product.id] || 0;
              return (
                <div
                  key={product.id}
                  className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                    <div className="flex items-center gap-2">
                      <code className="text-[11px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded font-bold">
                        {product.id}
                      </code>
                      <span
                        className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                          usedCount > 0
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-slate-100 text-slate-500'
                        }`}
                      >
                        Used in {usedCount} slot{usedCount === 1 ? '' : 's'}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteProduct(product.id, product.title)}
                      className="text-xs font-bold text-red-500 hover:text-red-700"
                    >
                      Delete
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5">
                    <div className="md:col-span-5">
                      <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">
                        Product Title
                      </label>
                      <input
                        type="text"
                        value={product.title}
                        onChange={(e) =>
                          updateProductField(product.id, 'title', e.target.value)
                        }
                        className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-sm text-slate-900 focus:bg-white focus:border-emerald-500 focus:outline-none"
                      />
                    </div>

                    <div className="md:col-span-4">
                      <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">
                        Badge Label
                      </label>
                      <input
                        type="text"
                        value={product.badge}
                        onChange={(e) =>
                          updateProductField(product.id, 'badge', e.target.value)
                        }
                        className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-sm text-slate-900 focus:bg-white focus:border-emerald-500 focus:outline-none"
                      />
                    </div>

                    <div className="md:col-span-3">
                      <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">
                        Button Text (CTA)
                      </label>
                      <input
                        type="text"
                        value={product.cta}
                        onChange={(e) =>
                          updateProductField(product.id, 'cta', e.target.value)
                        }
                        className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-sm text-slate-900 focus:bg-white focus:border-emerald-500 focus:outline-none"
                      />
                    </div>

                    <div className="md:col-span-7">
                      <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">
                        Affiliate URL (Amazon / EcoFlow / Renogy / Bluetti / etc.)
                      </label>
                      <input
                        type="url"
                        value={product.url}
                        onChange={(e) =>
                          updateProductField(product.id, 'url', e.target.value)
                        }
                        placeholder="https://..."
                        className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-sm text-slate-900 focus:bg-white focus:border-emerald-500 focus:outline-none"
                      />
                    </div>

                    <div className="md:col-span-5">
                      <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">
                        Image URL (Optional)
                      </label>
                      <div className="flex gap-2">
                        <input
                          type="url"
                          value={product.imageUrl}
                          onChange={(e) =>
                            updateProductField(product.id, 'imageUrl', e.target.value)
                          }
                          placeholder="Leave blank for text-only card"
                          className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs text-slate-900 focus:bg-white focus:border-emerald-500 focus:outline-none"
                        />
                        <label className="cursor-pointer bg-slate-900 hover:bg-slate-800 text-emerald-400 font-bold px-3 py-2 rounded-lg text-[11px] whitespace-nowrap flex items-center">
                          Upload
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) handleImageUpload(product.id, file);
                            }}
                          />
                        </label>
                      </div>
                    </div>

                    <div className="md:col-span-12">
                      <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">
                        Short Description / Why It Fits
                      </label>
                      <textarea
                        rows={2}
                        value={product.reason}
                        onChange={(e) =>
                          updateProductField(product.id, 'reason', e.target.value)
                        }
                        className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-sm text-slate-900 focus:bg-white focus:border-emerald-500 focus:outline-none"
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="space-y-5">
          {groupedSlots.map(([toolName, toolSlots]) => (
            <section
              key={toolName}
              className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3"
            >
              <h2 className="text-base font-black text-slate-900 uppercase tracking-wide border-b border-slate-100 pb-2">
                {toolName}
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {toolSlots.map((slot) => (
                  <div
                    key={slot.key}
                    className="bg-slate-50 rounded-xl border border-slate-200 p-3.5"
                  >
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      {slot.label}
                    </label>
                    <select
                      value={slots[slot.key] || ''}
                      onChange={(e) =>
                        setSlots((prev) => ({
                          ...prev,
                          [slot.key]: e.target.value,
                        }))
                      }
                      className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs font-semibold text-slate-900 focus:border-emerald-500 focus:outline-none"
                    >
                      {products.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.title} ({p.badge})
                        </option>
                      ))}
                    </select>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}