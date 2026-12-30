'use client';

import { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import Link from 'next/link';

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
  '12V fridge',
  'Solar panels',
  'Lithium battery',
];

function normalizeText(value: string): string {
  return value.toLowerCase().replace(/,/g, '');
}

export default function HeroSearch() {
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [posts, setPosts] = useState<SearchPost[]>([]);
  const [hasLoaded, setHasLoaded] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [searchError, setSearchError] = useState('');

  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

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
          'Could not load article results right now. Calculators are still searchable below.'
        );
      } finally {
        setIsLoading(false);
      }
    },
    [hasLoaded, isLoading]
  );

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
        inputRef.current?.blur();
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const { matchedTools, matchedPosts, isEmptyQuery } = useMemo(() => {
    const trimmed = normalizeText(query.trim());
    if (!trimmed) {
      return {
        isEmptyQuery: true,
        matchedTools: TOOL_INDEX,
        matchedPosts: posts.slice(0, 3),
      };
    }

    const terms = trimmed.split(/\s+/).filter(Boolean);

    const tools = TOOL_INDEX.filter((tool) => {
      const haystack = normalizeText(
        `${tool.title} ${tool.subtitle} ${tool.badge} ${tool.keywords}`
      );
      return terms.every((term) => haystack.includes(term));
    }).slice(0, 4);

    const postLimit = Math.max(4, 7 - tools.length);
    const filteredPosts = posts
      .filter((post) => {
        const haystack = normalizeText(
          `${post.title} ${post.categoryName} ${post.excerpt} ${post.slug}`
        );
        return terms.every((term) => haystack.includes(term));
      })
      .slice(0, postLimit);

    return {
      isEmptyQuery: false,
      matchedTools: tools,
      matchedPosts: filteredPosts,
    };
  }, [query, posts]);

  const handleChipClick = (chip: string) => {
    setQuery(chip);
    setIsOpen(true);
    loadSearchIndex();
    inputRef.current?.focus();
  };

  const hasAnyResults = matchedTools.length > 0 || matchedPosts.length > 0;

  return (
    <div
      ref={containerRef}
      className="bg-white rounded-2xl border border-[#102C34]/10 p-4 sm:p-5 shadow-sm"
    >
      <div className="relative">
        {/* Green magnifying glass outside the pill input border */}
        <div className="flex items-center gap-3">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={2.2}
            stroke="currentColor"
            className="w-4 h-4 text-[#19825B] flex-shrink-0"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="m21 21-4.35-4.35m0 0A7.5 7.5 0 1 0 6.05 6.05a7.5 7.5 0 0 0 10.6 10.6Z"
            />
          </svg>

          <div className="flex-1 flex items-center rounded-full border border-[#102C34]/15 bg-white focus-within:border-[#19825B] focus-within:ring-2 focus-within:ring-[#19825B]/20 transition-all">
            <input
              ref={inputRef}
              type="text"
              value={query}
              onFocus={() => {
                setIsOpen(true);
                loadSearchIndex();
              }}
              onChange={(e) => {
                setQuery(e.target.value);
                setIsOpen(true);
                if (!hasLoaded && !isLoading) loadSearchIndex();
              }}
              placeholder="Search RV power questions or calculators..."
              aria-label="Search RV power questions or calculators"
              className="w-full py-2.5 sm:py-3 px-4 bg-transparent text-sm text-[#102C34] placeholder:text-[#102C34]/45 focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  inputRef.current?.focus();
                }}
                className="mr-2 text-xs font-bold text-[#102C34]/70 hover:text-[#102C34] bg-[#F4F1E9] hover:bg-[#e8e3d6] px-3 py-1 rounded-full transition-colors"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        {/* Dropdown: Popular Calculators Before Typing + Live Matches + Error State */}
        {isOpen && (
          <div className="absolute left-0 right-0 mt-2.5 bg-white rounded-2xl shadow-xl border border-[#102C34]/15 overflow-hidden z-40 text-left">
            <div className="max-h-[400px] overflow-y-auto">
              <div className="px-4 py-2 bg-[#F4F1E9] text-[11px] font-bold uppercase tracking-wider text-[#102C34]/70 flex items-center justify-between border-b border-[#102C34]/10">
                <span>
                  {isEmptyQuery
                    ? 'Popular Calculators'
                    : `Matching Results (${matchedTools.length + matchedPosts.length})`}
                </span>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="text-[#102C34]/60 hover:text-[#102C34]"
                >
                  Close
                </button>
              </div>

              {searchError && (
                <div className="px-4 py-3 bg-[#F4C452]/20 border-b border-[#F4C452]/50 flex items-center justify-between gap-3">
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

              {matchedTools.length > 0 && (
                <div className="divide-y divide-[#102C34]/10">
                  {matchedTools.map((tool) => (
                    <Link
                      key={tool.href}
                      href={tool.href}
                      onClick={() => setIsOpen(false)}
                      className="flex items-center justify-between gap-3 px-4 py-3 hover:bg-[#19825B]/10 transition-colors group"
                    >
                      <div className="min-w-0 flex-1">
                        <span className="inline-block text-[10px] font-extrabold uppercase tracking-wider text-[#19825B] bg-[#19825B]/10 px-2 py-0.5 rounded mb-0.5">
                          {tool.badge}
                        </span>
                        <p className="text-sm font-bold text-[#102C34] group-hover:text-[#19825B] line-clamp-1">
                          {tool.title}
                        </p>
                        {isEmptyQuery && (
                          <p className="text-xs text-[#102C34]/60 line-clamp-1">
                            {tool.subtitle}
                          </p>
                        )}
                      </div>
                      <span className="text-[#19825B] font-bold text-sm flex-shrink-0">
                        &rarr;
                      </span>
                    </Link>
                  ))}
                </div>
              )}

              {matchedPosts.length > 0 && (
                <div className="border-t border-[#102C34]/10">
                  {isEmptyQuery && (
                    <div className="px-4 py-1.5 bg-[#F4F1E9]/60 text-[10px] font-bold uppercase tracking-wider text-[#102C34]/60">
                      Recent RV Guides
                    </div>
                  )}
                  <div className="divide-y divide-[#102C34]/10">
                    {matchedPosts.map((post) => (
                      <Link
                        key={post.slug}
                        href={`/${post.slug}`}
                        onClick={() => setIsOpen(false)}
                        className="flex items-center gap-3 px-4 py-2.5 hover:bg-[#F4F1E9]/80 transition-colors group"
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
                            <div className="w-full h-full flex items-center justify-center text-[10px] font-bold text-[#102C34]/40">
                              Guide
                            </div>
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <span className="inline-block text-[10px] font-bold uppercase tracking-wider text-[#102C34]/65 bg-[#F4F1E9] px-1.5 py-0.5 rounded mb-0.5">
                            {post.categoryName}
                          </span>
                          <p className="text-sm font-bold text-[#102C34] group-hover:text-[#19825B] line-clamp-1">
                            {post.title}
                          </p>
                        </div>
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

              {!isLoading && !searchError && !hasAnyResults && (
                <div className="p-6 text-center">
                  <p className="text-sm font-bold text-[#102C34] mb-1">
                    No matches for “{query}”
                  </p>
                  <p className="text-xs text-[#102C34]/60">
                    Try “RV air conditioner”, “12V fridge”, “Solar panels”, or “Lithium battery”.
                  </p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Popular Label + Pill Chips */}
      <div className="flex flex-wrap items-center gap-2 mt-3.5">
        <span className="text-xs font-medium text-[#102C34]/65 mr-0.5">
          Popular:
        </span>
        {QUICK_CHIPS.map((chip) => (
          <button
            key={chip}
            type="button"
            onClick={() => handleChipClick(chip)}
            className="text-xs font-semibold text-[#102C34] bg-white hover:bg-[#F4C452]/25 border border-[#102C34]/15 hover:border-[#F4C452] px-3.5 py-1.5 rounded-full transition-colors whitespace-nowrap"
          >
            {chip}
          </button>
        ))}
      </div>
    </div>
  );
}