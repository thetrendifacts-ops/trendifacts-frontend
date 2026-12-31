'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import BrandLogo from '@/components/BrandLogo';
import GlobalSearch, { type SearchProduct } from '@/components/GlobalSearch';

const NAV_LINKS = [
  { label: 'RV Batteries', href: '/category/rv-power' },
  { label: 'Solar & Charging', href: '/category/charging' },
  { label: 'Inverters & Wiring', href: '/tools/inverter-size-calculator' },
  { label: 'Appliance Runtime', href: '/category/runtime-sizing-guides' },
  { label: 'Portable Power', href: '/category/portable-power' },
];

interface HeaderProps {
  searchProducts?: SearchProduct[];
}

export default function Header({ searchProducts = [] }: HeaderProps) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const isActive = (href: string) => {
    if (!pathname) return false;
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <header className="sticky top-0 z-50 bg-[#102C34]/95 backdrop-blur-md border-b border-white/10 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-[68px] flex items-center justify-between gap-3">
        {/* Brand Lockup */}
        <Link
          href="/"
          onClick={() => setMenuOpen(false)}
          className="flex flex-col justify-center shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F4C452] rounded-lg"
          aria-label="Trendifacts – RV Power & Off-Grid Energy Home"
        >
          <BrandLogo variant="dark" compact />
          <span className="hidden sm:block text-[10px] font-semibold tracking-wider uppercase text-[#F4F1E9]/65 mt-0.5 leading-none">
            RV Power &amp; Off-Grid Energy
          </span>
        </Link>

        {/* Desktop Navigation + Search Trigger */}
        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-1"
        >
          {NAV_LINKS.map((link) => {
            const active = isActive(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`px-2 py-2 rounded-lg text-[13px] font-semibold whitespace-nowrap transition-colors ${
                  active
                    ? 'text-[#F4C452] bg-white/10'
                    : 'text-[#F4F1E9]/85 hover:text-[#F4C452] hover:bg-white/5'
                }`}
              >
                {link.label}
              </Link>
            );
          })}

          <div className="ml-1.5 flex items-center gap-2">
            <GlobalSearch products={searchProducts} />

            <Link
              href="/tools"
              className="bg-[#F4C452] hover:bg-[#e6b33e] text-[#102C34] text-[13px] font-extrabold px-3.5 py-2 rounded-xl whitespace-nowrap transition-colors shadow-sm"
            >
              Free Calculators
            </Link>
          </div>
        </nav>

        {/* Mobile / Tablet Actions */}
        <div className="flex lg:hidden items-center gap-2">
          <GlobalSearch products={searchProducts} />

          <Link
            href="/tools"
            onClick={() => setMenuOpen(false)}
            className="bg-[#F4C452] hover:bg-[#e6b33e] text-[#102C34] text-xs font-extrabold px-3 py-1.5 rounded-lg whitespace-nowrap transition-colors"
          >
            Calculators
          </Link>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="w-9 h-9 rounded-lg border border-white/15 bg-white/5 hover:bg-white/10 text-white flex items-center justify-center transition-colors"
          >
            {menuOpen ? (
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" className="w-5 h-5" aria-hidden="true">
                <path d="M18 6 6 18M6 6l12 12" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" className="w-5 h-5" aria-hidden="true">
                <path d="M4 7h16M4 12h16M4 17h16" />
              </svg>
            )}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Drawer */}
      {menuOpen && (
        <nav
          id="mobile-nav"
          aria-label="Mobile navigation"
          className="lg:hidden bg-[#0D242B] border-t border-white/10 px-4 py-4 space-y-1 shadow-xl"
        >
          {NAV_LINKS.map((link) => {
            const active = isActive(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className={`block px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
                  active
                    ? 'bg-[#19825B]/25 text-[#F4C452]'
                    : 'text-[#F4F1E9]/90 hover:bg-white/5 hover:text-[#F4C452]'
                }`}
              >
                {link.label}
              </Link>
            );
          })}

          <div className="pt-3 mt-2 border-t border-white/10 flex flex-col gap-2">
            <Link
              href="/tools"
              onClick={() => setMenuOpen(false)}
              className="w-full text-center bg-[#F4C452] hover:bg-[#e6b33e] text-[#102C34] text-sm font-extrabold py-2.5 px-4 rounded-xl transition-colors"
            >
              Explore All 5 Calculators &rarr;
            </Link>
            <Link
              href="/about"
              onClick={() => setMenuOpen(false)}
              className="px-3.5 py-2 text-xs font-semibold text-[#F4F1E9]/70 hover:text-[#F4C452]"
            >
              About &amp; Methodology
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}