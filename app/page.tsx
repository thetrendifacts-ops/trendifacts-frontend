import type { Metadata } from 'next';
import { unstable_cache } from 'next/cache';
import Link from 'next/link';
import AdSlot from '@/components/AdSlot';
import EquipmentDiscovery, {
  type EquipmentAffiliateMap,
  type EquipmentId,
} from '@/components/EquipmentDiscovery';
import { db } from '@/lib/firebase-admin';
import { getToolAffiliates } from '@/lib/tool-affiliates-server';

// 1-hour safety net to protect Firestore daily read quota;
// publishes/edits can refresh immediately via revalidateTag('posts', { expire: 0 }).
export const revalidate = 3600;

const HERO_IMAGE_URL = '/images/rv-solar-hero.jpg';

export const metadata: Metadata = {
  title: 'RV Power & Solar Calculators, Battery Guides | Trendifacts',
  description:
    'Plan your off-grid RV power setup with free battery, solar, inverter and appliance runtime calculators. Explore practical RV power guides and comparisons.',
  alternates: {
    canonical: 'https://trendifacts.com',
  },
  openGraph: {
    title: 'RV Power & Solar Calculators, Battery Guides | Trendifacts',
    description:
      'Plan your off-grid RV power setup with free battery, solar, inverter and appliance runtime calculators and practical RV power guides.',
    url: 'https://trendifacts.com',
    siteName: 'Trendifacts – RV Power & Solar',
    type: 'website',
    images: [
      {
        url: 'https://trendifacts.com/images/rv-solar-hero.jpg',
        alt: 'White Class C camper RV parked before sunlit mountains with portable folding solar panels',
      },
    ],
  },
};

interface PostSummary {
  slug: string;
  imageUrl: string;
  categoryRaw: string;
  dateMs: number;
}

interface GuideCategoryCard {
  slug: string;
  tag: string;
  title: string;
  subtitle: string;
  coverImage: string;
  coverAlt: string;
  matchTokens: string[];
}

interface AffiliateProductRecord {
  id?: string;
  url?: string;
  cta?: string;
}

const TOOL_CARDS = [
  {
    title: 'Size Your Battery',
    description: 'Calculate the Ah and Wh you need.',
    href: '/tools/rv-battery-calculator',
    icon: 'battery',
    accent: 'bg-[#19825B]',
  },
  {
    title: 'Run Your RV AC',
    description: 'Estimate runtime and startup surge.',
    href: '/tools/rv-ac-power-calculator',
    icon: 'ac',
    accent: 'bg-[#F4C452]',
  },
  {
    title: 'Plan Your Solar',
    description: 'Estimate solar output and recharge time.',
    href: '/tools/rv-solar-charging-calculator',
    icon: 'solar',
    accent: 'bg-[#F4C452]',
  },
  {
    title: 'Size Your Inverter',
    description: 'Calculate inverter, wire and fuse requirements.',
    href: '/tools/inverter-size-calculator',
    icon: 'plug',
    accent: 'bg-[#19825B]',
  },
] as const;

const ADVENTURE_STEPS = [
  {
    step: 1,
    label: 'Calculate daily consumption',
    detail: 'Log fridge, Starlink, CPAP & fan Wh',
    href: '/tools/rv-power-usage-calculator',
  },
  {
    step: 2,
    label: 'Choose your battery capacity',
    detail: 'Compare LiFePO4 (80%) vs. AGM (50%)',
    href: '/tools/rv-battery-calculator',
  },
  {
    step: 3,
    label: 'Plan your solar charging',
    detail: 'Solar panels vs. alternator chargers',
    href: '/tools/rv-solar-charging-calculator',
  },
  {
    step: 4,
    label: 'Find compatible equipment',
    detail: 'Match stations, inverters & cables',
    href: '/category/portable-power',
  },
];

const GUIDE_CATEGORIES: GuideCategoryCard[] = [
  {
    slug: 'rv-power',
    tag: 'Batteries',
    title: 'RV Batteries & Electrical',
    subtitle: 'LiFePO4 vs. AGM & house battery guides',
    coverImage: '/images/guide-rv-batteries.jpg',
    coverAlt:
      'Camper van electrical bay with four LiFePO4 batteries, copper busbars, fuse block, and wall-mounted inverter',
    matchTokens: ['rv-power', 'rv power & batteries', 'rv power and batteries', 'rv power'],
  },
  {
    slug: 'charging',
    tag: 'Charging',
    title: 'Solar & Alternator Charging',
    subtitle: 'Solar arrays & DC-to-DC road recharge',
    coverImage: '/images/guide-solar-charging.jpg',
    coverAlt:
      'Portable folding solar panels set up on grass beside a white motorhome RV with awning extended',
    matchTokens: ['charging', 'solar & alternator charging', 'solar and alternator charging'],
  },
  {
    slug: 'portable-power',
    tag: 'Portable Power',
    title: 'Portable Power Stations',
    subtitle: '2kWh–3.6kWh picks & comparisons',
    coverImage: '/images/guide-portable-power.jpg',
    coverAlt:
      'Portable power station connected to a compact folding solar panel on a mountain campsite picnic table',
    matchTokens: ['portable-power', 'portable power & backup', 'portable power and backup'],
  },
  {
    slug: 'runtime-sizing-guides',
    tag: 'Sizing Math',
    title: 'Appliance Runtime & Sizing',
    subtitle: 'Roof AC, 12V fridge, CPAP & Starlink math',
    coverImage: '/images/guide-ac-runtime.jpg',
    coverAlt:
      'White low-profile RV roof air conditioner unit mounted on a camper rooftop against a clear sky',
    matchTokens: ['runtime-sizing-guides', 'runtime & sizing', 'runtime and sizing'],
  },
];

const METHODOLOGY_ITEMS = [
  { value: '0.75×', label: 'Solar Derating' },
  { value: '85%–90%', label: 'Inverter Eff.' },
  { value: '80% / 50%', label: 'Usable DoD' },
  { value: '≤ 3%', label: 'Voltage Drop' },
];

// Maps each EquipmentDiscovery card ID to product IDs inside `products`
// from lib/tool-affiliates-defaults.js / Firestore `settings/toolAffiliates`.
const EQUIPMENT_PRODUCT_MAP: Record<
  EquipmentId,
  { productIds: string[]; defaultLabel: string }
> = {
  'lifepo4-batteries': {
    productIds: ['lifepo4-100ah', 'lifepo4-200ah'],
    defaultLabel: 'Check Price',
  },
  'folding-solar': {
    productIds: ['solar-panel-200w', 'solar-panel-400w'],
    defaultLabel: 'Check Price',
  },
  'power-stations': {
    productIds: ['ecoflow-delta-2-max', 'ecoflow-delta-pro', 'anker-solix-c1000'],
    defaultLabel: 'Check Price',
  },
  'dc-to-dc-chargers': {
    productIds: ['ecoflow-800w-alt', 'victron-orion-30a', 'renogy-dcc50s'],
    defaultLabel: 'Check Price',
  },
  'ac-soft-starters': {
    productIds: ['rv-ac-soft-starter'],
    defaultLabel: 'Check Price',
  },
  'pure-sine-inverters': {
    productIds: ['pure-sine-inverter'],
    defaultLabel: 'Check Price',
  },
  'awg-cables-fuses': {
    productIds: ['class-t-fuse-kit'],
    defaultLabel: 'Check Price',
  },
};

function TileIcon({ name }: { name: (typeof TOOL_CARDS)[number]['icon'] }) {
  const cls = 'w-6 h-6 text-[#19825B]';
  switch (name) {
    case 'battery':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.9} className={cls} aria-hidden="true">
          <rect x="2" y="6" width="18" height="12" rx="2.5" />
          <path d="M22 10v4" strokeLinecap="round" />
          <path d="M12 8.5L9.2 12.4h2.5l-.8 3.1 2.9-3.9h-2.5l.7-3.1Z" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'ac':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.9} strokeLinecap="round" className={cls} aria-hidden="true">
          <rect x="3" y="4.5" width="18" height="7" rx="1.8" />
          <path d="M6.5 8.5h4.5M7 15c0 1.4-.9 2.3-1.6 3M12 15v3.5M17 15c0 1.4.9 2.3 1.6 3" />
        </svg>
      );
    case 'solar':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.9} strokeLinecap="round" className={cls} aria-hidden="true">
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2.5v2M12 19.5v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2.5 12h2M19.5 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
        </svg>
      );
    case 'plug':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" className={cls} aria-hidden="true">
          <path d="M12 21.5v-5M9 7.5v-4M15 7.5v-4M6.5 7.5h11v4.5a4.5 4.5 0 0 1-4.5 4.5h-2a4.5 4.5 0 0 1-4.5-4.5V7.5Z" />
        </svg>
      );
  }
}

function toSafeHttpUrl(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return null;
    // Uncomment to hide generic Amazon search fallback URLs until replaced:
    // if (parsed.hostname.includes('amazon.') && parsed.pathname === '/s') return null;
    return parsed.toString();
  } catch {
    return null;
  }
}

async function getEquipmentAffiliateLinks(): Promise<EquipmentAffiliateMap> {
  try {
    const raw = (await getToolAffiliates()) as {
      products?: AffiliateProductRecord[];
    } | null;

    const productList = Array.isArray(raw?.products) ? raw.products : [];
    const byId = new Map<string, AffiliateProductRecord>();
    for (const product of productList) {
      if (product && typeof product.id === 'string' && product.id.trim()) {
        byId.set(product.id.trim(), product);
      }
    }

    const mapped: EquipmentAffiliateMap = {};
    (Object.keys(EQUIPMENT_PRODUCT_MAP) as EquipmentId[]).forEach((equipmentId) => {
      const { productIds, defaultLabel } = EQUIPMENT_PRODUCT_MAP[equipmentId];
      for (const productId of productIds) {
        const match = byId.get(productId);
        const url = toSafeHttpUrl(match?.url);
        if (!url) continue;

        const label =
          typeof match?.cta === 'string' && match.cta.trim()
            ? match.cta.trim()
            : defaultLabel;

        mapped[equipmentId] = { url, label };
        break;
      }
    });

    return mapped;
  } catch (error) {
    console.error('Failed to load tool affiliates for homepage:', error);
    return {};
  }
}

function parseDateMs(raw: unknown): number {
  if (!raw) return 0;
  if (typeof raw === 'number') return raw;
  if (typeof raw === 'object' && raw !== null && 'toMillis' in raw) {
    const fn = (raw as { toMillis?: () => number }).toMillis;
    if (typeof fn === 'function') return fn();
  }
  const parsed = Date.parse(String(raw));
  return Number.isNaN(parsed) ? 0 : parsed;
}

function normalizeCategoryString(raw: unknown): string {
  if (Array.isArray(raw)) {
    return raw.map((v) => String(v).toLowerCase().trim()).join(' | ');
  }
  return String(raw || '').toLowerCase().trim();
}

const getPostSummaries = unstable_cache(
  async (): Promise<PostSummary[]> => {
    if (!db) return [];
    try {
      const snapshot = await db
        .collection('posts')
        .select(
          'slug',
          'status',
          'categorySlug',
          'category',
          'categoryName',
          'categories',
          'featuredImage',
          'coverImage',
          'imageUrl',
          'image',
          'updatedAt',
          'publishedAt',
          'createdAt'
        )
        .get();

      const posts: PostSummary[] = [];

      snapshot.forEach((doc) => {
        const data = doc.data() || {};
        const status = String(data.status || 'published').toLowerCase();
        if (status === 'draft' || status === 'archived') return;

        const slug = String(data.slug || doc.id || '').trim().replace(/^\/+/, '');
        if (!slug) return;

        const rawCategory =
          data.categorySlug || data.category || data.categoryName || data.categories || '';
        const imageUrl = String(
          data.featuredImage || data.coverImage || data.imageUrl || data.image || ''
        ).trim();

        posts.push({
          slug,
          imageUrl,
          categoryRaw: normalizeCategoryString(rawCategory),
          dateMs: parseDateMs(data.updatedAt || data.publishedAt || data.createdAt),
        });
      });

      posts.sort((a, b) => b.dateMs - a.dateMs);
      return posts;
    } catch (error) {
      console.error('Homepage Firestore fetch error:', error);
      return [];
    }
  },
  ['homepage-post-summaries'],
  { revalidate: 3600, tags: ['posts'] }
);

export default async function HomePage() {
  const [allPosts, equipmentAffiliates] = await Promise.all([
    getPostSummaries(),
    getEquipmentAffiliateLinks(),
  ]);

  const categoryCards = GUIDE_CATEGORIES.map((category) => {
    const matches = allPosts.filter((post) =>
      category.matchTokens.some((token) => post.categoryRaw.includes(token))
    );
    return {
      ...category,
      count: matches.length,
    };
  });

  const websiteSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'Trendifacts – RV Power & Solar',
    url: 'https://trendifacts.com',
    description:
      'Plan your off-grid RV power setup with free battery, solar, inverter and appliance runtime calculators and practical RV power guides.',
  };

  return (
    <main className="min-h-screen bg-[#F4F1E9] text-[#102C34]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema) }}
      />

      {/* 1. CLEAN ATMOSPHERIC HERO WITH DEEP NAVY & SOLAR GREEN TINT */}
      <header className="relative bg-[#102C34] overflow-hidden border-t-4 border-[#19825B]">
        <img
          src={HERO_IMAGE_URL}
          alt="White Class C camper RV parked before sunlit mountains with portable folding solar panels in the foreground"
          fetchPriority="high"
          className="absolute inset-0 w-full h-full object-cover object-right md:object-center"
        />
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            backgroundImage:
              'linear-gradient(105deg, rgba(16,44,52,0.88) 0%, rgba(16,44,52,0.52) 48%, rgba(25,130,91,0.16) 100%)',
          }}
        />
        <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#102C34]/70 to-transparent pointer-events-none" />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 lg:py-24">
          <div className="bg-[#102C34]/88 backdrop-blur-md border border-[#F4C452]/25 rounded-2xl p-6 sm:p-8 max-w-xl lg:max-w-2xl shadow-2xl">
            <span className="inline-flex items-center gap-2 bg-[#19825B]/25 border border-[#19825B]/50 text-[#F4C452] text-[11px] font-bold uppercase tracking-widest px-3 py-1 rounded-full mb-4">
              <span className="w-1.5 h-1.5 rounded-full bg-[#F4C452]" />
              RV Power &bull; Solar &bull; Off-Grid Living
            </span>

            <h1
              className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight leading-[1.12]"
              style={{ fontFamily: 'var(--font-heading), Montserrat, sans-serif' }}
            >
              Stop Guessing Your RV Power Needs.
            </h1>

            <p className="text-sm sm:text-base text-[#F4F1E9]/90 leading-relaxed mt-3.5">
              Size your batteries, solar panels, and inverter. Know how long your
              appliances can run before you go off-grid.
            </p>

            <div className="mt-5 flex flex-col sm:flex-row gap-2.5">
              <Link
                href="/tools/rv-power-usage-calculator"
                className="flex-1 inline-flex items-center justify-center bg-[#F4C452] hover:bg-[#e6b33e] text-[#102C34] font-extrabold text-sm sm:text-base py-3.5 px-6 rounded-xl transition-colors shadow-md"
              >
                Build My RV Power Plan
              </Link>
              <Link
                href="#equipment-discovery"
                className="inline-flex items-center justify-center bg-white/10 hover:bg-[#19825B]/40 text-white border border-white/25 font-bold text-sm py-3.5 px-5 rounded-xl transition-colors"
              >
                Browse Gear
              </Link>
            </div>

            <p className="text-[11px] font-medium text-[#F4F1E9]/75 mt-3 text-center sm:text-left">
              Free calculators &bull; Transparent assumptions &bull; No sign-up required
            </p>
          </div>
        </div>
      </header>

      {/* 2. WARM WHITE BENTO TOOL HUB WITH SUBTLE COLOR GLOW */}
      <section className="relative bg-[#F4F1E9] overflow-hidden">
        <div
          className="absolute inset-0 pointer-events-none opacity-65"
          style={{
            backgroundImage:
              'radial-gradient(circle at 12% 18%, rgba(25,130,91,0.09) 0%, transparent 42%), radial-gradient(circle at 90% 80%, rgba(244,196,82,0.14) 0%, transparent 38%)',
          }}
        />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-5">
          <div className="text-center max-w-2xl mx-auto pb-1">
            <h2
              className="text-2xl sm:text-3xl font-extrabold text-[#102C34] tracking-tight"
              style={{ fontFamily: 'var(--font-heading), Montserrat, sans-serif' }}
            >
              What Do You Want to Power?
            </h2>
            <p className="text-sm text-[#102C34]/70 mt-1.5">
              Know what you need, how much power it takes, and how long it will last.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-[1.05fr_1fr_1fr] gap-5">
            {/* Featured Left Dark Navy Card */}
            <Link
              href="/tools/rv-power-usage-calculator"
              className="group md:col-span-2 lg:col-span-1 lg:row-span-2 rounded-2xl p-6 sm:p-8 shadow-lg hover:shadow-2xl transition-all flex flex-col justify-between gap-8 border border-[#19825B]/35"
              style={{
                backgroundImage:
                  'linear-gradient(160deg, #173E49 0%, #102C34 52%, #0A1E24 100%)',
              }}
            >
              <div>
                <div className="w-12 h-12 rounded-xl bg-[#F4C452] ring-4 ring-[#F4C452]/20 flex items-center justify-center mb-5 shadow-sm">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#102C34"
                    strokeWidth={2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="w-6 h-6"
                    aria-hidden="true"
                  >
                    <path d="M13 2L4.5 13.5h6l-1 8.5 8.5-11.5h-6L13 2Z" />
                  </svg>
                </div>

                <span className="block text-[11px] font-bold uppercase tracking-wider text-[#F4C452] mb-2.5">
                  Start Here
                </span>

                <h3
                  className="text-2xl sm:text-[26px] font-extrabold text-white leading-[1.18] tracking-tight"
                  style={{ fontFamily: 'var(--font-heading), Montserrat, sans-serif' }}
                >
                  Build Your RV Power Plan
                </h3>

                <p className="text-sm text-[#F4F1E9]/82 leading-relaxed mt-3.5">
                  Calculate your daily energy consumption and find the battery and solar
                  capacity you need.
                </p>
              </div>

              <div className="w-full bg-[#F4C452] group-hover:bg-[#e6b33e] text-[#102C34] font-extrabold text-sm px-5 py-3.5 rounded-xl flex items-center justify-between transition-colors shadow-sm">
                <span>Start planning</span>
                <span className="text-base leading-none group-hover:translate-x-0.5 transition-transform">
                  &rarr;
                </span>
              </div>
            </Link>

            {/* 4 Right-Side Calculator Cards */}
            {TOOL_CARDS.map((card) => (
              <Link
                key={card.href}
                href={card.href}
                className="group relative bg-white rounded-2xl border border-[#102C34]/10 hover:border-[#19825B] p-6 sm:p-7 shadow-sm hover:shadow-lg transition-all flex flex-col justify-start overflow-hidden"
              >
                <span
                  className={`absolute top-0 inset-x-0 h-1 ${card.accent} opacity-80 group-hover:opacity-100 transition-opacity`}
                />

                <div className="flex items-start justify-between">
                  <div className="w-11 h-11 rounded-xl bg-[#E7F3EE] group-hover:bg-[#19825B]/18 flex items-center justify-center flex-shrink-0 transition-colors">
                    <TileIcon name={card.icon} />
                  </div>
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="w-4 h-4 text-[#19825B] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform"
                    aria-hidden="true"
                  >
                    <path d="M7 17L17 7M10 7h7v7" />
                  </svg>
                </div>

                <h3
                  className="text-lg font-bold text-[#102C34] group-hover:text-[#19825B] leading-snug mt-5"
                  style={{ fontFamily: 'var(--font-heading), Montserrat, sans-serif' }}
                >
                  {card.title}
                </h3>

                <p className="text-sm text-[#102C34]/68 leading-relaxed mt-1.5">
                  {card.description}
                </p>
              </Link>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-1 px-0.5">
            <div className="inline-flex items-center gap-2 text-xs sm:text-[13px] text-[#102C34]/75">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
                className="w-4 h-4 text-[#19825B] flex-shrink-0"
                aria-hidden="true"
              >
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z" />
                <path d="m9 12 2 2 4-4" />
              </svg>
              <span>Free calculators. No registration required.</span>
            </div>

            <Link
              href="/tools"
              className="inline-flex items-center gap-1.5 text-xs sm:text-[13px] font-bold text-[#19825B] hover:underline whitespace-nowrap"
            >
              <span>View all 5 calculators</span>
              <span aria-hidden="true">&rarr;</span>
            </Link>
          </div>
        </div>
      </section>

      {/* 3. HORIZONTAL EQUIPMENT DISCOVERY SHELF */}
      <div
        id="equipment-discovery"
        className="bg-white/75 border-y border-[#102C34]/10 py-12 sm:py-14"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <EquipmentDiscovery affiliateLinks={equipmentAffiliates} />
        </div>
      </div>

      {/* 4. SOFT SOLAR GREEN BAND: "PLAN YOUR OFF-GRID ADVENTURE" */}
      <section className="bg-[#E7F3EE] border-b border-[#19825B]/15 py-12 sm:py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-7">
            <span className="inline-block text-[11px] font-extrabold uppercase tracking-widest text-[#19825B] mb-1">
              4-Step Workflow
            </span>
            <h2
              className="text-xl sm:text-2xl font-extrabold text-[#102C34] tracking-tight"
              style={{ fontFamily: 'var(--font-heading), Montserrat, sans-serif' }}
            >
              Plan Your Off-Grid Adventure
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {ADVENTURE_STEPS.map((item) => (
              <Link
                key={item.step}
                href={item.href}
                className="group bg-white rounded-xl border border-[#19825B]/20 hover:border-[#19825B] p-4 sm:p-5 shadow-sm hover:shadow-md transition-all flex items-center lg:flex-col lg:items-stretch lg:justify-between gap-3.5"
              >
                <div className="flex items-center justify-between lg:w-full flex-shrink-0">
                  <span className="w-8 h-8 rounded-full bg-[#19825B] group-hover:bg-[#102C34] text-white group-hover:text-[#F4C452] text-xs font-extrabold flex items-center justify-center flex-shrink-0 transition-colors shadow-xs">
                    {item.step}
                  </span>
                  <span className="hidden lg:inline text-[#19825B] font-bold text-sm opacity-70 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all">
                    &rarr;
                  </span>
                </div>

                <div className="flex-1 min-w-0">
                  <span className="block text-sm font-extrabold text-[#102C34] group-hover:text-[#19825B] leading-snug">
                    {item.label}
                  </span>
                  <span className="block text-xs text-[#102C34]/65 mt-1 leading-relaxed">
                    {item.detail}
                  </span>
                </div>

                <span className="lg:hidden text-[#19825B] font-bold text-sm opacity-70 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all">
                  &rarr;
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 5. WARM WHITE BAND: "EXPLORE RV POWER GUIDES" (4-ACROSS ON DESKTOP) */}
      <div className="bg-[#F4F1E9] py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <section>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-6">
              <div>
                <span className="inline-block text-[11px] font-extrabold uppercase tracking-widest text-[#19825B] mb-1">
                  Deep-Dive Library
                </span>
                <h2
                  className="text-xl sm:text-2xl font-extrabold text-[#102C34] tracking-tight"
                  style={{ fontFamily: 'var(--font-heading), Montserrat, sans-serif' }}
                >
                  Explore RV Power Guides
                </h2>
              </div>
              <span className="text-xs font-semibold text-[#102C34]/65">
                Spec-verified sizing &amp; comparison articles
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {categoryCards.map((card) => (
                <Link
                  key={card.slug}
                  href={`/category/${card.slug}`}
                  className="group bg-white rounded-2xl overflow-hidden border border-[#102C34]/10 hover:border-[#19825B] shadow-sm hover:shadow-xl transition-all flex flex-col"
                >
                  <div className="relative aspect-[16/10] w-full bg-[#102C34] overflow-hidden">
                    <img
                      src={card.coverImage}
                      alt={card.coverAlt}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-300"
                    />
                    <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#102C34]/75 via-[#102C34]/25 to-transparent" />
                    <span className="absolute top-3 left-3 bg-[#102C34]/85 backdrop-blur-xs text-[#F4C452] text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-full">
                      {card.tag}
                    </span>
                    {card.count > 0 && (
                      <span className="absolute bottom-3 right-3 bg-[#19825B] text-white text-[11px] font-bold px-2.5 py-0.5 rounded-full shadow-xs">
                        {card.count} guide{card.count === 1 ? '' : 's'}
                      </span>
                    )}
                  </div>

                  <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                    <div>
                      <h3
                        className="text-base font-extrabold text-[#102C34] group-hover:text-[#19825B] leading-snug"
                        style={{ fontFamily: 'var(--font-heading), Montserrat, sans-serif' }}
                      >
                        {card.title}
                      </h3>
                      <p className="text-xs text-[#102C34]/65 mt-1 leading-relaxed">
                        {card.subtitle}
                      </p>
                    </div>

                    <div className="flex items-center justify-between pt-2.5 border-t border-[#102C34]/8">
                      <span className="text-xs font-extrabold text-[#19825B]">
                        Explore guides
                      </span>
                      <span className="w-7 h-7 rounded-full bg-[#FDF3D7] group-hover:bg-[#F4C452] text-[#102C34] font-bold text-xs flex items-center justify-center flex-shrink-0 transition-colors">
                        &rarr;
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </section>

          <div className="border-y border-[#102C34]/12 py-5">
            <AdSlot format="horizontal" responsive="true" />
          </div>
        </div>
      </div>

      {/* 6. DEEP NAVY TRUST & SLOGAN BAND WITH ENERGY YELLOW TOP ACCENT */}
      <section
        className="relative bg-[#102C34] text-white border-t-4 border-[#F4C452] overflow-hidden"
        style={{
          backgroundImage:
            'radial-gradient(circle at 88% 20%, rgba(25,130,91,0.32) 0%, transparent 45%), linear-gradient(180deg, #102C34 0%, #0A1E24 100%)',
        }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-11 sm:py-14 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="max-w-lg space-y-2">
            <h2
              className="text-lg sm:text-xl font-extrabold tracking-tight"
              style={{ fontFamily: 'var(--font-heading), Montserrat, sans-serif' }}
            >
              Understand the Math Before You Buy.
            </h2>
            <p className="text-xs sm:text-sm text-[#F4F1E9]/85 leading-relaxed">
              Transparent calculations, manufacturer specifications, and practical
              off-grid power guidance.{' '}
              <Link
                href="/about"
                className="underline underline-offset-2 text-white hover:text-[#F4C452]"
              >
                Editorial &amp; affiliate disclosure
              </Link>
            </p>
            <p className="text-sm font-extrabold text-[#F4C452] pt-1">
              Power smarter. Travel further.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 flex-shrink-0">
            {METHODOLOGY_ITEMS.map((item) => (
              <div
                key={item.label}
                className="bg-white/10 border border-[#F4C452]/25 rounded-xl px-4 py-3 text-center backdrop-blur-xs"
              >
                <div className="text-sm sm:text-base font-black text-[#F4C452]">
                  {item.value}
                </div>
                <div className="text-[11px] font-semibold text-[#F4F1E9]/85 mt-0.5 whitespace-nowrap">
                  {item.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}