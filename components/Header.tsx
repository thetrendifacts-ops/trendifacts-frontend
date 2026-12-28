'use client';

import { useState, useEffect, useRef, useMemo } from 'react';
import Link from 'next/link';

const NAV_CATEGORIES = [
  { href: '/category/rv-power', label: 'RV Power & Batteries' },
  { href: '/category/charging', label: 'Solar & Alternator Charging' },
  { href: '/category/runtime-sizing-guides', label: 'Runtime & Sizing' },
  { href: '/category/portable-power', label: 'Portable Power & Backup' },
  { href: '/tools', label: 'Free Tools' },
];

interface SearchPost {
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  categoryName: string;
  featuredImage: string;
}

export default function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [posts, setPosts] = useState<SearchPost[]>([]);
  const [hasLoadedPosts, setHasLoadedPosts] = useState(false);
  const [isLoadingPosts, setIsLoadingPosts] = useState(false);

  const searchInputRef = useRef<HTMLInputElement>(null);

  // Keyboard shortcuts: Ctrl+K / Cmd+K to open, Escape to close
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsMenuOpen(false);
        setIsSearchOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setIsSearchOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Lazy-load the cached search index the first time the search modal opens
  useEffect(() => {
    if (!isSearchOpen) return;

    setTimeout(() => searchInputRef.current?.focus(), 50);

    if (hasLoadedPosts || isLoadingPosts) return;

    setIsLoadingPosts(true);
    fetch('/api/search')
      .then((res) => res.json())
      .then((data) => {
        setPosts(Array.isArray(data.posts) ? data.posts : []);
        setHasLoadedPosts(true);
      })
      .catch((err) => {
        console.error('Failed to load search index:', err);
      })
      .finally(() => {
        setIsLoadingPosts(false);
      });
  }, [isSearchOpen, hasLoadedPosts, isLoadingPosts]);

  // Real-time multi-word search across title, category, excerpt, and slug
  const filteredResults = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) return posts.slice(0, 6);

    const terms = trimmed.split(/\s+/);
    return posts
      .filter((post) => {
        const haystack =
          `${post.title} ${post.categoryName} ${post.excerpt} ${post.slug}`.toLowerCase();
        return terms.every((term) => haystack.includes(term));
      })
      .slice(0, 8);
  }, [query, posts]);

  const openSearch = () => {
    setIsMenuOpen(false);
    setIsSearchOpen(true);
  };

  const closeSearch = () => {
    setIsSearchOpen(false);
    setQuery('');
  };

  return (
    <>
      <header className="bg-slate-900 text-white sticky top-0 z-50 shadow-md border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between gap-4 relative">
          {/* Logo */}
          <Link
            href="/"
            onClick={() => setIsMenuOpen(false)}
            className="text-2xl md:text-3xl font-extrabold tracking-tight hover:text-emerald-400 transition-colors"
          >
            Trendifacts<span className="text-emerald-500">.</span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex gap-5 xl:gap-6 font-semibold text-sm tracking-wide text-slate-200 items-center">
            {NAV_CATEGORIES.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={
                  item.href === '/tools'
                    ? 'text-emerald-400 hover:text-emerald-300 font-bold transition-colors whitespace-nowrap'
                    : 'hover:text-emerald-400 transition-colors whitespace-nowrap'
                }
              >
                {item.label}
              </Link>
            ))}
          </nav>

          {/* Right Controls: Search Icon + Mobile Menu Toggle */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={openSearch}
              aria-label="Search articles"
              className="flex items-center gap-2 text-slate-200 hover:text-emerald-400 bg-slate-800/80 hover:bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 transition-colors"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={2.2}
                stroke="currentColor"
                className="w-5 h-5"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="m21 21-4.35-4.35m0 0A7.5 7.5 0 1 0 6.05 6.05a7.5 7.5 0 0 0 10.6 10.6Z"
                />
              </svg>
              <span className="hidden xl:inline text-xs font-semibold text-slate-400">
                Search
              </span>
            </button>

            <div className="lg:hidden">
              <button
                type="button"
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className="text-white hover:text-emerald-400 focus:outline-none p-2 -mr-2"
                aria-label="Toggle Menu"
              >
                {isMenuOpen ? (
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth={2}
                    stroke="currentColor"
                    className="w-7 h-7"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                ) : (
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth={2}
                    stroke="currentColor"
                    className="w-7 h-7"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M4 6h16M4 12h16M4 18h16"
                    />
                  </svg>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* FULL DIRECTORY: Mobile/Tablet Dropdown Menu */}
        {isMenuOpen && (
          <div className="lg:hidden absolute top-full left-0 w-full bg-slate-900 border-b border-slate-800 shadow-xl z-40">
            <div className="flex flex-col px-6 pt-4 pb-8 max-h-[80vh] overflow-y-auto">
              {/* 1. Main Directory */}
              <div className="flex flex-col gap-2 pb-6 border-b border-slate-800 font-bold text-lg text-slate-100">
                <Link
                  href="/"
                  onClick={() => setIsMenuOpen(false)}
                  className="block hover:text-emerald-400 transition-colors py-2"
                >
                  Home
                </Link>
                <Link
                  href="/tools"
                  onClick={() => setIsMenuOpen(false)}
                  className="block text-emerald-400 hover:text-emerald-300 transition-colors py-2"
                >
                  Free RV Power Tools
                </Link>
                <Link
                  href="/about"
                  onClick={() => setIsMenuOpen(false)}
                  className="block hover:text-emerald-400 transition-colors py-2"
                >
                  Our Methodology
                </Link>
              </div>

              {/* 2. Categories Hub */}
              <div className="flex flex-col gap-2 py-6 border-b border-slate-800 font-semibold text-slate-300">
                <span className="text-xs text-slate-500 uppercase tracking-widest font-bold mb-2">
                  Categories
                </span>
                {NAV_CATEGORIES.filter((item) => item.href !== '/tools').map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setIsMenuOpen(false)}
                    className="block hover:text-emerald-400 transition-colors py-2"
                  >
                    {item.label}
                  </Link>
                ))}
              </div>

              {/* 3. Company & Legal */}
              <div className="flex flex-col gap-3 pt-6 font-medium text-sm text-slate-400">
                <Link
                  href="/contact"
                  onClick={() => setIsMenuOpen(false)}
                  className="block hover:text-emerald-400 transition-colors"
                >
                  Contact Us
                </Link>
                <Link
                  href="/privacy-policy"
                  onClick={() => setIsMenuOpen(false)}
                  className="block hover:text-emerald-400 transition-colors"
                >
                  Privacy Policy
                </Link>
                <Link
                  href="/terms"
                  onClick={() => setIsMenuOpen(false)}
                  className="block hover:text-emerald-400 transition-colors"
                >
                  Terms of Service
                </Link>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* REAL-TIME SEARCH MODAL */}
      {isSearchOpen && (
        <div
          className="fixed inset-0 z-[60] bg-slate-950/75 backdrop-blur-sm flex items-start justify-center pt-16 sm:pt-24 px-4"
          onClick={closeSearch}
        >
          <div
            className="w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Search Input Bar */}
            <div className="flex items-center gap-3 px-5 py-4 border-b border-slate-200">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={2.2}
                stroke="currentColor"
                className="w-5 h-5 text-emerald-600 flex-shrink-0"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="m21 21-4.35-4.35m0 0A7.5 7.5 0 1 0 6.05 6.05a7.5 7.5 0 0 0 10.6 10.6Z"
                />
              </svg>
              <input
                ref={searchInputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search RV AC runtime, 12V fridge, alternator charger, LiFePO4..."
                className="w-full text-slate-900 placeholder:text-slate-400 text-base focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  className="text-xs font-bold text-slate-400 hover:text-slate-700 px-2 py-1"
                >
                  Clear
                </button>
              )}
              <button
                type="button"
                onClick={closeSearch}
                className="text-xs font-bold text-slate-500 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 px-2.5 py-1 rounded-lg transition-colors"
              >
                ESC
              </button>
            </div>

            {/* Live Results List */}
            <div className="max-h-[65vh] overflow-y-auto divide-y divide-slate-100">
              {isLoadingPosts ? (
                <div className="p-8 text-center text-sm text-slate-500">
                  Loading guides...
                </div>
              ) : filteredResults.length > 0 ? (
                <>
                  <div className="px-5 py-2.5 bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    {query.trim()
                      ? `Matching Guides (${filteredResults.length})`
                      : 'Latest RV & Off-Grid Guides'}
                  </div>
                  {filteredResults.map((post) => (
                    <Link
                      key={post.slug}
                      href={`/${post.slug}`}
                      onClick={closeSearch}
                      className="flex items-center gap-4 px-5 py-3.5 hover:bg-emerald-50/60 transition-colors group"
                    >
                      <div className="w-16 h-12 rounded-lg overflow-hidden bg-slate-100 flex-shrink-0">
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
                        <span className="inline-block text-[10px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded mb-1">
                          {post.categoryName}
                        </span>
                        <h4 className="text-sm font-bold text-slate-900 group-hover:text-emerald-700 line-clamp-1">
                          {post.title}
                        </h4>
                        {post.excerpt && (
                          <p className="text-xs text-slate-500 line-clamp-1 mt-0.5">
                            {post.excerpt}
                          </p>
                        )}
                      </div>
                    </Link>
                  ))}
                </>
              ) : (
                <div className="p-10 text-center">
                  <p className="text-slate-800 font-bold text-sm mb-1">
                    No guides matched “{query}”
                  </p>
                  <p className="text-slate-500 text-xs">
                    Try searching for “AC”, “12V fridge”,
                    “alternator”, or “LiFePO4”.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}