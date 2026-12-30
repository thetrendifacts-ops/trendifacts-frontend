'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';

type EquipmentCategory =
  | 'All'
  | 'Batteries'
  | 'Solar & Charging'
  | 'Power Stations'
  | 'AC & Wiring';

type IconKind = 'battery' | 'solar' | 'station' | 'charger' | 'ac' | 'inverter' | 'cable';

interface EquipmentItem {
  id: string;
  title: string;
  category: Exclude<EquipmentCategory, 'All'>;
  badge: string;
  specRange: string;
  description: string;
  ctaLabel: string;
  // Swap with real product/affiliate URLs later (or connect getToolAffiliates() server-side).
  href: string;
  tone: 'navy' | 'green';
  icon: IconKind;
}

const FILTER_TABS: EquipmentCategory[] = [
  'All',
  'Batteries',
  'Solar & Charging',
  'Power Stations',
  'AC & Wiring',
];

const EQUIPMENT_ITEMS: EquipmentItem[] = [
  {
    id: 'lifepo4-batteries',
    title: 'LiFePO4 House Batteries',
    category: 'Batteries',
    badge: 'Most Popular',
    specRange: '100Ah–300Ah · 80% DoD',
    description:
      'Deep-cycle lithium banks deliver more usable watt-hours at roughly half the weight of AGM.',
    ctaLabel: 'Size your bank',
    href: '/tools/rv-battery-calculator',
    tone: 'navy',
    icon: 'battery',
  },
  {
    id: 'folding-solar',
    title: 'Portable Solar Panels',
    category: 'Solar & Charging',
    badge: 'Off-Grid Essential',
    specRange: '200W–400W · 0.75× output',
    description:
      'Angle toward the sun while camping in shade to refill daily 12V fridge and Starlink loads.',
    ctaLabel: 'Estimate solar harvest',
    href: '/tools/rv-solar-charging-calculator',
    tone: 'green',
    icon: 'solar',
  },
  {
    id: 'power-stations',
    title: 'Portable Power Stations',
    category: 'Power Stations',
    badge: 'Plug & Play',
    specRange: '1,000Wh–3,600Wh LiFePO4',
    description:
      'All-in-one inverter, MPPT controller, and battery pack with zero permanent van wiring.',
    ctaLabel: 'Compare stations',
    href: '/category/portable-power',
    tone: 'navy',
    icon: 'station',
  },
  {
    id: 'dc-to-dc-chargers',
    title: 'DC-to-DC & Alternator Chargers',
    category: 'Solar & Charging',
    badge: 'Fast Road Refill',
    specRange: '30A–50A & 800W units',
    description:
      'Recharge hours faster while driving compared with a standard ~85W 12V accessory socket.',
    ctaLabel: 'Compare drive times',
    href: '/tools/rv-solar-charging-calculator',
    tone: 'green',
    icon: 'charger',
  },
  {
    id: 'ac-soft-starters',
    title: 'RV AC Soft Starters',
    category: 'AC & Wiring',
    badge: 'Roof AC Fix',
    specRange: '~3,300W → ~1,950W surge',
    description:
      'Reduces compressor inrush spike so 13,500 BTU roof units start cleanly off inverters.',
    ctaLabel: 'Check AC runtime',
    href: '/tools/rv-ac-power-calculator',
    tone: 'navy',
    icon: 'ac',
  },
  {
    id: 'pure-sine-inverters',
    title: 'Pure Sine Wave Inverters',
    category: 'AC & Wiring',
    badge: 'Core Gear',
    specRange: '2,000W–3,000W · 12–48V',
    description:
      'Clean AC waveform for laptops, microwaves, coffee makers, and compressor startups.',
    ctaLabel: 'Match inverter size',
    href: '/tools/inverter-size-calculator',
    tone: 'green',
    icon: 'inverter',
  },
  {
    id: 'awg-cables-fuses',
    title: 'AWG Cables & Class T Fuses',
    category: 'AC & Wiring',
    badge: 'Safety Spec',
    specRange: '4/0–6 AWG · ≤3% drop',
    description:
      '105°C copper battery runs and high-interrupt fuses sized safely for high-amp DC draws.',
    ctaLabel: 'Size cable & fuse',
    href: '/tools/inverter-size-calculator',
    tone: 'navy',
    icon: 'cable',
  },
];

function EquipmentIcon({ kind }: { kind: IconKind }) {
  const cls = 'w-6 h-6 text-[#F4C452]';
  switch (kind) {
    case 'battery':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.9} className={cls} aria-hidden="true">
          <rect x="2" y="6" width="18" height="12" rx="2.5" />
          <path d="M22 10v4" strokeLinecap="round" />
          <path d="M12 8.5L9.2 12.4h2.5l-.8 3.1 2.9-3.9h-2.5l.7-3.1Z" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'solar':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className={cls} aria-hidden="true">
          <path d="M3 14.5 6.5 5h11L21 14.5H3Z" />
          <path d="M4.8 9.8h14.4M10 5l-1 9.5M14 5l1 9.5M12 14.5V19M8.5 19h7" />
        </svg>
      );
    case 'station':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" className={cls} aria-hidden="true">
          <rect x="3" y="7" width="18" height="13" rx="2.5" />
          <path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
          <path d="M12.5 10.5 10 14h2.2l-.7 3 2.5-3.5h-2.2l.7-3Z" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'charger':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" className={cls} aria-hidden="true">
          <path d="M4 12a8 8 0 0 1 13.7-5.6L20 8.5M20 12a8 8 0 0 1-13.7 5.6L4 15.5" />
          <path d="M20 4v4.5h-4.5M4 20v-4.5h4.5" />
        </svg>
      );
    case 'ac':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.9} strokeLinecap="round" className={cls} aria-hidden="true">
          <rect x="3" y="4.5" width="18" height="7" rx="1.8" />
          <path d="M6.5 8.5h4.5M7 15c0 1.4-.9 2.3-1.6 3M12 15v3.5M17 15c0 1.4.9 2.3 1.6 3" />
        </svg>
      );
    case 'inverter':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" className={cls} aria-hidden="true">
          <rect x="3" y="4" width="18" height="16" rx="2.5" />
          <path d="M6.5 9.5h4M6.5 14.5h4M13 12c.7-2 1.8-2 2.5 0s1.8 2 2.5 0" />
        </svg>
      );
    case 'cable':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" className={cls} aria-hidden="true">
          <path d="M12 21v-5M9 7.5V4M15 7.5V4M6.5 7.5h11V12a4.5 4.5 0 0 1-4.5 4.5h-2A4.5 4.5 0 0 1 6.5 12V7.5Z" />
        </svg>
      );
  }
}

export default function EquipmentDiscovery() {
  const [activeCategory, setActiveCategory] = useState<EquipmentCategory>('All');
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);
  const trackRef = useRef<HTMLDivElement>(null);

  const visibleItems = useMemo(() => {
    if (activeCategory === 'All') return EQUIPMENT_ITEMS;
    return EQUIPMENT_ITEMS.filter((item) => item.category === activeCategory);
  }, [activeCategory]);

  const updateScrollState = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    updateScrollState();
    const el = trackRef.current;
    if (!el) return;
    window.addEventListener('resize', updateScrollState);
    return () => window.removeEventListener('resize', updateScrollState);
  }, [updateScrollState, visibleItems]);

  const handleCategoryChange = (cat: EquipmentCategory) => {
    setActiveCategory(cat);
    if (trackRef.current) {
      trackRef.current.scrollTo({ left: 0, behavior: 'smooth' });
    }
  };

  const scrollTrack = (direction: 'left' | 'right') => {
    const el = trackRef.current;
    if (!el) return;
    const distance = Math.max(280, Math.round(el.clientWidth * 0.72));
    el.scrollBy({
      left: direction === 'right' ? distance : -distance,
      behavior: 'smooth',
    });
  };

  return (
    <section className="space-y-5">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-widest text-[#19825B] mb-1">
            <span className="w-2 h-2 rounded-full bg-[#F4C452]" />
            Equipment Discovery
          </span>
          <h2
            className="text-2xl sm:text-3xl font-extrabold text-[#102C34] tracking-tight"
            style={{ fontFamily: 'var(--font-heading), Montserrat, sans-serif' }}
          >
            Gear Up by Real Power Specs
          </h2>
          <p className="text-sm text-[#102C34]/70 mt-1">
            Swipe or scroll core RV equipment categories to match specs before buying.
          </p>
        </div>

        {/* Desktop Prev / Next Buttons */}
        <div className="hidden sm:flex items-center gap-2 flex-shrink-0">
          <button
            type="button"
            onClick={() => scrollTrack('left')}
            disabled={!canScrollLeft}
            aria-label="Scroll equipment left"
            className="w-9 h-9 rounded-full border border-[#102C34]/15 bg-white text-[#102C34] hover:border-[#19825B] hover:bg-[#19825B] hover:text-white disabled:opacity-35 disabled:hover:bg-white disabled:hover:text-[#102C34] disabled:hover:border-[#102C34]/15 transition-colors flex items-center justify-center shadow-sm"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4" aria-hidden="true">
              <path d="m15 18-6-6 6-6" />
            </svg>
          </button>
          <button
            type="button"
            onClick={() => scrollTrack('right')}
            disabled={!canScrollRight}
            aria-label="Scroll equipment right"
            className="w-9 h-9 rounded-full border border-[#102C34]/15 bg-white text-[#102C34] hover:border-[#19825B] hover:bg-[#19825B] hover:text-white disabled:opacity-35 disabled:hover:bg-white disabled:hover:text-[#102C34] disabled:hover:border-[#102C34]/15 transition-colors flex items-center justify-center shadow-sm"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4" aria-hidden="true">
              <path d="m9 18 6-6-6-6" />
            </svg>
          </button>
        </div>
      </div>

      {/* Category Filter Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 [&::-webkit-scrollbar]:hidden" style={{ scrollbarWidth: 'none' }}>
        {FILTER_TABS.map((tab) => {
          const active = tab === activeCategory;
          return (
            <button
              key={tab}
              type="button"
              onClick={() => handleCategoryChange(tab)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all border ${
                active
                  ? 'bg-[#102C34] text-[#F4C452] border-[#102C34] shadow-sm'
                  : 'bg-white text-[#102C34]/80 border-[#102C34]/15 hover:border-[#19825B] hover:text-[#19825B]'
              }`}
            >
              {tab}
            </button>
          );
        })}
      </div>

      {/* Horizontal Scroll Track */}
      <div
        ref={trackRef}
        onScroll={updateScrollState}
        className="flex gap-4 overflow-x-auto snap-x snap-mandatory scroll-smooth pb-3 -mx-4 px-4 sm:mx-0 sm:px-0 [&::-webkit-scrollbar]:hidden"
        style={{ scrollbarWidth: 'none' }}
      >
        {visibleItems.map((item) => {
          const isNavy = item.tone === 'navy';
          return (
            <Link
              key={item.id}
              href={item.href}
              className="group snap-start shrink-0 w-[272px] sm:w-[292px] bg-white rounded-2xl border border-[#102C34]/10 hover:border-[#19825B] shadow-sm hover:shadow-xl hover:-translate-y-0.5 transition-all overflow-hidden flex flex-col"
            >
              {/* Rich Colored Card Top Band */}
              <div
                className="relative px-5 pt-4 pb-5 flex items-start justify-between overflow-hidden"
                style={{
                  backgroundImage: isNavy
                    ? 'linear-gradient(135deg, #102C34 0%, #173E49 70%, #19825B 135%)'
                    : 'linear-gradient(135deg, #136647 0%, #19825B 72%, #102C34 140%)',
                }}
              >
                <div
                  className="absolute -right-6 -bottom-8 w-24 h-24 rounded-full opacity-20 pointer-events-none"
                  style={{ backgroundColor: '#F4C452' }}
                />

                <div className="space-y-2 relative z-10">
                  <span className="inline-block bg-[#F4C452] text-[#102C34] text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full">
                    {item.badge}
                  </span>
                  <div className="text-[11px] font-semibold text-[#F4F1E9]/85">
                    {item.category}
                  </div>
                </div>

                <div className="relative z-10 w-11 h-11 rounded-xl bg-white/12 border border-white/20 backdrop-blur-xs flex items-center justify-center flex-shrink-0">
                  <EquipmentIcon kind={item.icon} />
                </div>
              </div>

              {/* Card Body */}
              <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                <div>
                  <h3
                    className="text-base font-extrabold text-[#102C34] group-hover:text-[#19825B] leading-snug"
                    style={{ fontFamily: 'var(--font-heading), Montserrat, sans-serif' }}
                  >
                    {item.title}
                  </h3>

                  <div className="inline-block mt-2 bg-[#E7F3EE] text-[#102C34] border border-[#19825B]/20 text-[11px] font-bold px-2.5 py-0.5 rounded-md">
                    {item.specRange}
                  </div>

                  <p className="text-xs sm:text-[13px] text-[#102C34]/70 leading-relaxed mt-2.5">
                    {item.description}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-[#102C34]/10 text-xs font-extrabold text-[#19825B]">
                  <span>{item.ctaLabel}</span>
                  <span className="group-hover:translate-x-1 transition-transform" aria-hidden="true">
                    &rarr;
                  </span>
                </div>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Subtle Helper Row */}
      <div className="flex items-center justify-between text-[11px] text-[#102C34]/60 px-0.5">
        <span>Swipe horizontally to see all {visibleItems.length} gear categories.</span>
        <Link href="/tools" className="font-bold text-[#19825B] hover:underline whitespace-nowrap">
          Open Calculators Hub &rarr;
        </Link>
      </div>
    </section>
  );
}