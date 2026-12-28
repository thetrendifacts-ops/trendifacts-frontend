'use client';

import { useState, useEffect, useRef, useMemo } from 'react';
import Link from 'next/link';

interface SearchPost {
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  categoryName: string;
  featuredImage: string;
}

const QUICK_TOPICS = [
  '13,500 BTU AC',
  '12V Fridge',
  'Alternator Charger',
  'LiFePO4',
  'CPAP',
];

export default function HeroSearch() {
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [posts, setPosts] = useState<SearchPost[]>([]);
  const [hasLoaded, setHasLoaded] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const loadSearchIndex = async () => {
    if (hasLoaded || isLoading) return;
    setIsLoading(true);
    try {
      const res = await fetch('/api/search');
      const data = await res.json();
      setPosts(Array.isArray(data.posts) ? data.posts : []);
      setHasLoaded(true);
    } catch (err) {
      console.error('Failed to load hero search index:', err);
    } finally {
      setIsLoading(false);
    }
  };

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

  const filteredResults = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) return posts.slice(0, 5);

    const terms = trimmed.split(/\s+/);
    return posts
      .filter((post) => {
        const haystack =
          `${post.title} ${post.categoryName} ${post.excerpt} ${post.slug}`.toLowerCase();
        return terms.every((term) => haystack.includes(term));
      })
      .slice(0, 7);
  }, [query, posts]);

  const handleTopicClick = (topic: string) => {
    setQuery(topic);
    setIsOpen(true);
    loadSearchIndex();
    inputRef.current?.focus();
  };

  return (
    <section className="mb-8" ref={containerRef}>
      <h1 className="sr-only">Trendifacts: RV Power, Solar & Runtime Sizing Guides</h1>

      <div className="bg-white rounded-2xl px-4 py-3.5 shadow-sm border border-slate-200">
        <div className="flex flex-col lg:flex-row lg:items-center gap-3">
          {/* Compact Search Input */}
          <div className="relative flex-1">
            <div className="flex items-center bg-slate-50 rounded-xl border border-slate-200 focus-within:border-emerald-500 focus-within:bg-white transition-colors">
              <div className="pl-3.5 pr-2 text-emerald-600 flex-shrink-0">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth={2.2}
                  stroke="currentColor"
                  className="w-4 h-4"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="m21 21-4.35-4.35m0 0A7.5 7.5 0 1 0 6.05 6.05a7.5 7.5 0 0 0 10.6 10.6Z"
                  />
                </svg>
              </div>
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
                  if (!hasLoaded) loadSearchIndex();
                }}
                placeholder="Search RV AC runtime, 12V fridge, alternator chargers..."
                aria-label="Search RV power guides"
                className="w-full py-2.5 pr-3 bg-transparent text-slate-900 placeholder:text-slate-400 text-sm focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    inputRef.current?.focus();
                  }}
                  className="mr-2 text-xs font-bold text-slate-500 hover:text-slate-900 bg-slate-200/70 hover:bg-slate-200 px-2 py-1 rounded-md transition-colors"
                >
                  Clear
                </button>
              )}
            </div>

            {/* Real-Time Dropdown */}
            {isOpen && (
              <div className="absolute left-0 right-0 mt-2 bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden z-40">
                <div className="max-h-[380px] overflow-y-auto divide-y divide-slate-100">
                  {isLoading ? (
                    <div className="p-5 text-center text-sm text-slate-500">
                      Loading RV power guides...
                    </div>
                  ) : filteredResults.length > 0 ? (
                    <>
                      <div className="px-4 py-2 bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500 flex items-center justify-between">
                        <span>
                          {query.trim()
                            ? `Matching Guides (${filteredResults.length})`
                            : 'Latest Guides'}
                        </span>
                        <button
                          type="button"
                          onClick={() => setIsOpen(false)}
                          className="text-slate-400 hover:text-slate-700"
                        >
                          Close
                        </button>
                      </div>
                      {filteredResults.map((post) => (
                        <Link
                          key={post.slug}
                          href={`/${post.slug}`}
                          onClick={() => setIsOpen(false)}
                          className="flex items-center gap-3.5 px-4 py-3 hover:bg-emerald-50/70 transition-colors group"
                        >
                          <div className="w-14 h-10 rounded-lg overflow-hidden bg-slate-100 flex-shrink-0">
                            {post.featuredImage ? (
                              <img
                                src={post.featuredImage}
                                referrerPolicy="no-referrer"
                                alt={post.title}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-[10px] text-slate-400">
                                Guide
                              </div>
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            <span className="inline-block text-[10px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded mb-0.5">
                              {post.categoryName}
                            </span>
                            <h3 className="text-sm font-bold text-slate-900 group-hover:text-emerald-700 line-clamp-1">
                              {post.title}
                            </h3>
                          </div>
                        </Link>
                      ))}
                    </>
                  ) : (
                    <div className="p-6 text-center">
                      <p className="text-sm font-bold text-slate-800 mb-1">
                        No guides matched “{query}”
                      </p>
                      <p className="text-xs text-slate-500">
                        Try “AC”, “12V fridge”, “alternator”, or “LiFePO4”.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Inline Popular Topic Chips */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs font-bold text-slate-400 mr-1">Quick:</span>
            {QUICK_TOPICS.map((topic) => (
              <button
                key={topic}
                type="button"
                onClick={() => handleTopicClick(topic)}
                className="text-xs font-semibold text-slate-600 hover:text-emerald-800 bg-slate-100 hover:bg-emerald-100 px-2.5 py-1 rounded-full transition-colors whitespace-nowrap"
              >
                {topic}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}