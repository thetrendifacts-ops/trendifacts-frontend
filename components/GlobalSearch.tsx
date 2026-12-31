'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';

export interface SearchProduct {
  id: string;
  title: string;
  badge?: string;
  reason?: string;
  url: string;
  cta?: string;
  imageUrl?: string;
}

interface SearchPost {
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  categoryName: string;
  featuredImage: string;
}

interface SearchTool {
  href: string;
  title: string;
  subtitle: string;
  badge: string;
  keywords: string;
}

type ResultTab = 'all' | 'posts' | 'products' | 'tools';

interface GlobalSearchProps {
  products?: SearchProduct[];
}

const TOOL_INDEX: SearchTool[] = [
  {
    href: '/tools/rv-battery-calculator',
    title: 'RV Battery Capacity Calculator',
    subtitle: 'Calculate Ah & Wh for LiFePO4 or AGM banks',
    badge: 'Battery Sizing',
    keywords:
      'battery bank ah wh lithium lifepo4 agm 12v 24v 48v dod fridge cpap starlink furnace capacity',
  },
  {
    href: '/tools/rv-ac-power-calculator',
    title: 'RV Air Conditioner Power Calculator',
    subtitle: 'Check runtime, duty cycle & startup surge',
    badge: 'RV AC Runtime',
    keywords:
      '13500 15000 btu rv ac air conditioner roof runtime surge soft starter duty cycle mini split',
  },
  {
    href: '/tools/rv-solar-charging-calculator',
    title: 'RV Solar & Alternator Recharge Calculator',
    subtitle: 'Compare solar panels vs. DC-to-DC chargers',
    badge: 'Solar Charging',
    keywords:
      'solar panel panels alternator charger dc-to-dc 30a 50a 800w 12v socket recharge mppt sun hours',
  },
  {
    href: '/tools/rv-power-usage-calculator',
    title: 'RV Daily Watt-Hour Load Builder',
    subtitle: 'Build a full 24-hour boondocking energy budget',
    badge: 'Daily Power Usage',
    keywords:
      'daily power usage watt hours budget load fridge starlink cpap laptop microwave lights fan lithium',
  },
  {
    href: '/tools/inverter-size-calculator',
    title: 'RV Inverter & Wire Size Calculator',
    subtitle: 'Match inverter watts, AWG cable & main fuse',
    badge: 'Inverter & Wiring',
    keywords:
      'inverter wire gauge awg copper cable fuse class t voltage drop 1000w 2000w 3000w 12v 24v 48v',
  },
];

const QUICK_CHIPS = [
  'RV air conditioner',
  'LiFePO4 battery',
  'EcoFlow',
  'Solar panels',
];

function normalizeText(value: string): string {
  return value.toLowerCase().replace(/,/g, '');
}

function toSafeHttpUrl(raw?: string): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:'
      ? parsed.toString()
      : null;
  } catch {
    return null;
  }
}

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return (
    tag === 'INPUT' ||
    tag === 'TEXTAREA' ||
    tag === 'SELECT' ||
    target.isContentEditable
  );
}

export default function GlobalSearch({ products = [] }: GlobalSearchProps) {
  const [mounted, setMounted] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [activeTab, setActiveTab] = useState<ResultTab>('all');
  const [posts, setPosts] = useState<SearchPost[]>([]);
  const [hasLoaded, setHasLoaded] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [searchError, setSearchError] = useState('');
  const [isMac, setIsMac] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setMounted(true);
    setIsMac(/Mac|iPhone|iPad|iPod/i.test(navigator.userAgent));
  }, []);

  const loadSearchIndex = useCallback(
    async (force = false) => {
      if ((hasLoaded && !force) || isLoading) return;
      setIsLoading(true);
      setSearchError('');
      try {
        const res = await fetch('/api/search');
        if (!res.ok) {
          throw new Error(`Search request failed (${res.status})`);
        }
        const data = await res.json();
        if (!Array.isArray(data?.posts)) {
          throw new Error('Invalid search response');
        }
        setPosts(data.posts);
        setHasLoaded(true);
      } catch (err) {
        console.error('Failed to load search index:', err);
        setSearchError(
          'Article search is temporarily unavailable. Products and calculators are still searchable below.'
        );
      } finally {
        setIsLoading(false);
      }
    },
    [hasLoaded, isLoading]
  );

  const openModal = useCallback(() => {
    setIsOpen(true);
    loadSearchIndex();
  }, [loadSearchIndex]);

  const closeModal = useCallback(() => {
    setIsOpen(false);
  }, []);

  // Global keyboard shortcuts: Ctrl/Cmd+K, "/", and Escape
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (isOpen) {
          closeModal();
        } else {
          openModal();
        }
        return;
      }

      if (e.key === '/' && !isOpen && !isEditableTarget(e.target)) {
        e.preventDefault();
        openModal();
        return;
      }

      if (e.key === 'Escape' && isOpen) {
        e.preventDefault();
        closeModal();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, openModal, closeModal]);

  // Focus input & lock page scroll while modal is open
  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const timer = window.setTimeout(() => inputRef.current?.focus(), 20);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.clearTimeout(timer);
    };
  }, [isOpen]);

  const safeProducts = useMemo(
    () =>
      (Array.isArray(products) ? products : [])
        .map((product) => {
          const safeUrl = toSafeHttpUrl(product?.url);
          if (!safeUrl || !product?.title) return null;
          return {
            id: String(product.id || safeUrl),
            title: String(product.title),
            badge: product.badge ? String(product.badge) : '',
            reason: product.reason ? String(product.reason) : '',
            url: safeUrl,
            cta: product.cta ? String(product.cta) : 'Check Price',
            imageUrl: toSafeHttpUrl(product.imageUrl) || '',
          };
        })
        .filter((item): item is NonNullable<typeof item> => item !== null),
    [products]
  );

  const { matchedPosts, matchedProducts, matchedTools, isEmptyQuery } = useMemo(() => {
    const trimmed = normalizeText(query.trim());
    if (!trimmed) {
      return {
        isEmptyQuery: true,
        matchedPosts: posts.slice(0, 3),
        matchedProducts: safeProducts.slice(0, 4),
        matchedTools: TOOL_INDEX,
      };
    }

    const terms = trimmed.split(/\s+/).filter(Boolean);

    const filteredPosts = posts
      .filter((post) => {
        const haystack = normalizeText(
          `${post.title || ''} ${post.categoryName || ''} ${post.excerpt || ''} ${post.slug || ''}`
        );
        return terms.every((term) => haystack.includes(term));
      })
      .slice(0, 6);

    const filteredProducts = safeProducts
      .filter((product) => {
        const haystack = normalizeText(
          `${product.id} ${product.title} ${product.badge} ${product.reason}`
        );
        return terms.every((term) => haystack.includes(term));
      })
      .slice(0, 6);

    const filteredTools = TOOL_INDEX.filter((tool) => {
      const haystack = normalizeText(
        `${tool.title} ${tool.subtitle} ${tool.badge} ${tool.keywords}`
      );
      return terms.every((term) => haystack.includes(term));
    }).slice(0, 5);

    return {
      isEmptyQuery: false,
      matchedPosts: filteredPosts,
      matchedProducts: filteredProducts,
      matchedTools: filteredTools,
    };
  }, [query, posts, safeProducts]);

  const totalMatches =
    matchedPosts.length + matchedProducts.length + matchedTools.length;

  const showPosts =
    (activeTab === 'all' || activeTab === 'posts') && matchedPosts.length > 0;
  const showProducts =
    (activeTab === 'all' || activeTab === 'products') && matchedProducts.length > 0;
  const showTools =
    (activeTab === 'all' || activeTab === 'tools') && matchedTools.length > 0;

  return (
    <>
      {/* Sleek Navbar Trigger (pill on xl+, icon button below xl) */}
      <button
        type="button"
        onClick={openModal}
        aria-label="Search guides, products, and calculators"
        className="group inline-flex items-center justify-center xl:justify-between gap-2.5 w-9 h-9 xl:w-auto xl:h-9 xl:min-w-[205px] xl:px-3 rounded-lg xl:rounded-full bg-white/10 hover:bg-white/15 border border-white/15 hover:border-[#F4C452]/60 text-[#F4F1E9]/85 hover:text-white transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F4C452] flex-shrink-0"
      >
        <span className="inline-flex items-center gap-2">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={2.2}
            stroke="currentColor"
            className="w-4 h-4 text-[#F4C452]"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="m21 21-4.35-4.35m0 0A7.5 7.5 0 1 0 6.05 6.05a7.5 7.5 0 0 0 10.6 10.6Z"
            />
          </svg>
          <span className="hidden xl:inline text-xs font-medium text-[#F4F1E9]/80 group-hover:text-white whitespace-nowrap">
            Search guides &amp; gear...
          </span>
        </span>

        <kbd className="hidden xl:inline-flex items-center px-1.5 py-0.5 text-[10px] font-bold text-[#F4F1E9]/70 bg-[#0B2026]/80 border border-white/15 rounded leading-none">
          {isMac ? '⌘K' : 'Ctrl K'}
        </kbd>
      </button>

      {/* Command-Palette Modal rendered into document.body */}
      {mounted &&
        isOpen &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Search Trendifacts"
            className="fixed inset-0 z-[100] flex items-start justify-center px-4 pt-14 sm:pt-20 pb-6"
          >
            {/* Dark Navy Frosted Backdrop */}
            <div
              onClick={closeModal}
              className="fixed inset-0 bg-[#0B2026]/75 backdrop-blur-sm"
              aria-hidden="true"
            />

            {/* Search Panel */}
            <div className="relative z-10 w-full max-w-2xl bg-white rounded-2xl border border-[#102C34]/15 shadow-2xl overflow-hidden flex flex-col max-h-[82vh]">
              {/* Top Navy Accent Bar + Input */}
              <div className="bg-[#102C34] px-4 py-3.5 sm:px-5 border-b border-[#19825B]/40">
                <div className="flex items-center gap-3">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth={2.2}
                    stroke="#F4C452"
                    className="w-5 h-5 flex-shrink-0"
                    aria-hidden="true"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="m21 21-4.35-4.35m0 0A7.5 7.5 0 1 0 6.05 6.05a7.5 7.5 0 0 0 10.6 10.6Z"
                    />
                  </svg>

                  <input
                    ref={inputRef}
                    type="text"
                    value={query}
                    onChange={(e) => {
                      setQuery(e.target.value);
                      setActiveTab('all');
                      if (!hasLoaded && !isLoading) loadSearchIndex();
                    }}
                    placeholder="Search RV posts, batteries, EcoFlow, solar panels, or tools..."
                    aria-label="Search RV posts, products, or calculators"
                    className="flex-1 bg-transparent text-sm sm:text-base text-white placeholder:text-[#F4F1E9]/55 focus:outline-none min-w-0"
                  />

                  {query && (
                    <button
                      type="button"
                      onClick={() => {
                        setQuery('');
                        setActiveTab('all');
                        inputRef.current?.focus();
                      }}
                      className="text-[11px] font-bold text-[#102C34] bg-[#F4C452] hover:bg-[#e6b33e] px-2.5 py-1 rounded-full transition-colors flex-shrink-0"
                    >
                      Clear
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={closeModal}
                    aria-label="Close search"
                    className="text-[11px] font-bold text-[#F4F1E9]/80 hover:text-white bg-white/10 hover:bg-white/20 border border-white/15 px-2.5 py-1 rounded-lg transition-colors flex-shrink-0"
                  >
                    Esc
                  </button>
                </div>

                {/* Popular Quick Chips */}
                <div className="flex flex-wrap items-center gap-1.5 mt-3">
                  <span className="text-[11px] font-medium text-[#F4F1E9]/60 mr-0.5">
                    Try:
                  </span>
                  {QUICK_CHIPS.map((chip) => (
                    <button
                      key={chip}
                      type="button"
                      onClick={() => {
                        setQuery(chip);
                        setActiveTab('all');
                        loadSearchIndex();
                        inputRef.current?.focus();
                      }}
                      className="text-[11px] font-semibold text-[#F4F1E9]/90 hover:text-[#102C34] bg-white/10 hover:bg-[#F4C452] border border-white/15 hover:border-[#F4C452] px-2.5 py-1 rounded-full transition-colors whitespace-nowrap"
                    >
                      {chip}
                    </button>
                  ))}
                </div>
              </div>

              {/* Filter Tabs */}
              <div className="px-4 sm:px-5 py-2.5 bg-[#F4F1E9] border-b border-[#102C34]/10 flex flex-wrap items-center gap-1.5">
                {(
                  [
                    { id: 'all', label: `All (${totalMatches})` },
                    { id: 'posts', label: `Guides (${matchedPosts.length})` },
                    { id: 'products', label: `Products (${matchedProducts.length})` },
                    { id: 'tools', label: `Tools (${matchedTools.length})` },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`px-3 py-1 rounded-full text-[11px] font-bold transition-colors ${
                      activeTab === tab.id
                        ? 'bg-[#102C34] text-[#F4C452]'
                        : 'bg-white text-[#102C34]/75 hover:text-[#19825B] border border-[#102C34]/10'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* Scrollable Results */}
              <div className="overflow-y-auto flex-1">
                {searchError && (
                  <div className="px-4 sm:px-5 py-3 bg-[#F4C452]/20 border-b border-[#F4C452]/50 flex items-center justify-between gap-3">
                    <p className="text-xs font-semibold text-[#102C34]">{searchError}</p>
                    <button
                      type="button"
                      onClick={() => loadSearchIndex(true)}
                      className="text-xs font-extrabold text-[#19825B] hover:underline flex-shrink-0"
                    >
                      Retry
                    </button>
                  </div>
                )}

                {/* 1. Affiliate Products */}
                {showProducts && (
                  <div className="border-b border-[#102C34]/10">
                    <div className="px-4 sm:px-5 py-1.5 bg-[#FDF3D7]/60 text-[10px] font-extrabold uppercase tracking-wider text-[#102C34]/70">
                      {isEmptyQuery ? 'Popular RV Gear & Products' : 'Matching Products'}
                    </div>
                    <div className="divide-y divide-[#102C34]/10">
                      {matchedProducts.map((product) => (
                        <a
                          key={product.id}
                          href={product.url}
                          target="_blank"
                          rel="sponsored noopener noreferrer"
                          className="flex items-center gap-3 px-4 sm:px-5 py-3 hover:bg-[#FDF3D7]/45 transition-colors group"
                        >
                          <div className="w-12 h-12 rounded-lg overflow-hidden bg-[#102C34] border border-[#102C34]/10 flex-shrink-0 flex items-center justify-center">
                            {product.imageUrl ? (
                              <img
                                src={product.imageUrl}
                                referrerPolicy="no-referrer"
                                alt={product.title}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <svg
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="#F4C452"
                                strokeWidth={2}
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                className="w-5 h-5"
                                aria-hidden="true"
                              >
                                <path d="M13 2L4.5 13.5h6l-1 8.5 8.5-11.5h-6L13 2Z" />
                              </svg>
                            )}
                          </div>

                          <div className="min-w-0 flex-1">
                            {product.badge && (
                              <span className="inline-block text-[10px] font-extrabold uppercase tracking-wider text-[#102C34] bg-[#F4C452] px-2 py-0.5 rounded mb-0.5">
                                {product.badge}
                              </span>
                            )}
                            <p className="text-sm font-bold text-[#102C34] group-hover:text-[#19825B] line-clamp-1">
                              {product.title}
                            </p>
                            {product.reason && (
                              <p className="text-xs text-[#102C34]/65 line-clamp-1">
                                {product.reason}
                              </p>
                            )}
                          </div>

                          <span className="hidden sm:inline-flex items-center gap-1 bg-[#F4C452] group-hover:bg-[#e6b33e] text-[#102C34] text-[11px] font-extrabold px-2.5 py-1.5 rounded-lg whitespace-nowrap flex-shrink-0 transition-colors">
                            <span>{product.cta}</span>
                            <span aria-hidden="true">&#8599;</span>
                          </span>
                        </a>
                      ))}
                    </div>
                  </div>
                )}

                {/* 2. Guides & Posts */}
                {showPosts && (
                  <div className="border-b border-[#102C34]/10">
                    <div className="px-4 sm:px-5 py-1.5 bg-[#F4F1E9]/60 text-[10px] font-extrabold uppercase tracking-wider text-[#102C34]/65">
                      {isEmptyQuery ? 'Recent RV Guides' : 'Matching Guides & Posts'}
                    </div>
                    <div className="divide-y divide-[#102C34]/10">
                      {matchedPosts.map((post) => (
                        <Link
                          key={post.slug}
                          href={`/${post.slug}`}
                          onClick={closeModal}
                          className="flex items-center gap-3 px-4 sm:px-5 py-2.5 hover:bg-[#E7F3EE]/60 transition-colors group"
                        >
                          <div className="w-12 h-9 rounded-lg overflow-hidden bg-[#F4F1E9] flex-shrink-0">
                            {post.featuredImage ? (
                              <img
                                src={post.featuredImage}
                                referrerPolicy="no-referrer"
                                alt={post.title}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-[10px] font-bold text-[#102C34]/45">
                                Guide
                              </div>
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            {post.categoryName && (
                              <span className="inline-block text-[10px] font-bold uppercase tracking-wider text-[#19825B] bg-[#E7F3EE] px-1.5 py-0.5 rounded mb-0.5">
                                {post.categoryName}
                              </span>
                            )}
                            <p className="text-sm font-bold text-[#102C34] group-hover:text-[#19825B] line-clamp-1">
                              {post.title}
                            </p>
                          </div>
                          <span className="text-[#19825B] font-bold text-sm flex-shrink-0">
                            &rarr;
                          </span>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}

                {/* 3. Calculators */}
                {showTools && (
                  <div>
                    <div className="px-4 sm:px-5 py-1.5 bg-[#E7F3EE]/50 text-[10px] font-extrabold uppercase tracking-wider text-[#19825B]">
                      {isEmptyQuery ? 'Popular Calculators' : 'Matching Calculators'}
                    </div>
                    <div className="divide-y divide-[#102C34]/10">
                      {matchedTools.map((tool) => (
                        <Link
                          key={tool.href}
                          href={tool.href}
                          onClick={closeModal}
                          className="flex items-center justify-between gap-3 px-4 sm:px-5 py-3 hover:bg-[#E7F3EE]/60 transition-colors group"
                        >
                          <div className="min-w-0 flex-1">
                            <span className="inline-block text-[10px] font-extrabold uppercase tracking-wider text-[#19825B] bg-[#19825B]/10 px-2 py-0.5 rounded mb-0.5">
                              {tool.badge}
                            </span>
                            <p className="text-sm font-bold text-[#102C34] group-hover:text-[#19825B] line-clamp-1">
                              {tool.title}
                            </p>
                            <p className="text-xs text-[#102C34]/60 line-clamp-1">
                              {tool.subtitle}
                            </p>
                          </div>
                          <span className="text-[#19825B] font-bold text-sm flex-shrink-0">
                            &rarr;
                          </span>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}

                {isLoading && (
                  <div className="px-4 py-3 text-center text-xs text-[#102C34]/60 border-t border-[#102C34]/10">
                    Loading RV power guides...
                  </div>
                )}

                {!isLoading && !showPosts && !showProducts && !showTools && (
                  <div className="p-8 text-center">
                    <p className="text-sm font-bold text-[#102C34] mb-1">
                      No {activeTab === 'all' ? 'matches' : activeTab} for “{query}”
                    </p>
                    <p className="text-xs text-[#102C34]/60">
                      Try “RV air conditioner”, “LiFePO4 battery”, “EcoFlow”, or “Solar panels”.
                    </p>
                  </div>
                )}
              </div>

              {/* Footer Hint */}
              <div className="px-4 sm:px-5 py-2.5 bg-[#F4F1E9] border-t border-[#102C34]/10 flex items-center justify-between gap-3 text-[10px] text-[#102C34]/60">
                <span>
                  {showProducts
                    ? 'Product links may earn an affiliate commission at no extra cost to you.'
                    : 'Press / or Ctrl+K anywhere on Trendifacts to open search.'}
                </span>
                <span className="hidden sm:inline font-semibold whitespace-nowrap">
                  Esc to close
                </span>
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}