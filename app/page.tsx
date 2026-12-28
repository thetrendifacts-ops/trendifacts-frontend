import { getLatestPosts, getCategoryBySlug } from '../lib/api';
import Link from 'next/link';
import AdSlot from '../components/AdSlot';
import HeroSearch from '../components/HeroSearch';

export const dynamic = 'force-dynamic';

const FREE_TOOLS = [
  {
    label: 'Battery Capacity',
    subtitle: 'Ah & Wh Sizing',
    href: '/tools/rv-battery-calculator',
  },
  {
    label: 'RV AC Runtime',
    subtitle: '13,500–15k BTU',
    href: '/tools/rv-ac-power-calculator',
  },
  {
    label: 'Solar & Alternator',
    subtitle: '0.75 Solar + DC-DC',
    href: '/tools/rv-solar-charging-calculator',
  },
  {
    label: 'Daily Load Builder',
    subtitle: '24-Hr Budget',
    href: '/tools/rv-power-usage-calculator',
  },
  {
    label: 'Inverter & Wire',
    subtitle: 'AWG & Fuse Size',
    href: '/tools/inverter-size-calculator',
  },
];

const DEFAULT_SIDEBAR_GEAR = [
  {
    title: 'EcoFlow DELTA 2 Max',
    badge: 'Best RV & Off-Grid',
    description:
      'Strong 2,048Wh capacity, fast solar and alternator recharge support, and quiet operation for RV boondocking.',
    image:
      'https://m.media-amazon.com/images/I/61S7BrCBj7L._AC_SL1500_.jpg',
    amazonUrl:
      'https://www.amazon.com/s?k=EcoFlow+DELTA+2+Max',
  },
  {
    title: 'Anker SOLIX C1000',
    badge: 'Best Compact Camper',
    description:
      'Compact 1,056Wh LiFePO4 build with high AC output—ideal for 12V fridges, CPAPs, and weekend truck campers.',
    image:
      'https://m.media-amazon.com/images/I/71w62O9iNXL._AC_SL1500_.jpg',
    amazonUrl:
      'https://www.amazon.com/s?k=Anker+SOLIX+C1000',
  },
];

// Helper to safely extract image URL from either format
const getImageUrl = (post: any): string => {
  if (!post) return '';
  if (typeof post.featuredImage === 'string') return post.featuredImage;
  return (
    post.featuredImage?.node?.sourceUrl ||
    post.featuredImageNode?.node?.sourceUrl ||
    ''
  );
};

// Helper to safely extract review score
const getReviewScore = (post: any): string => {
  if (!post) return '';
  return post.reviewDetails?.reviewScore || post.reviewScore || '';
};

// Extracts real Amazon product cards from your articles if present
function extractSidebarGearFromPosts(posts: any[]) {
  const extracted: {
    title: string;
    badge: string;
    description: string;
    image: string;
    amazonUrl: string;
  }[] = [];

  const regex = /\[\s*AMAZON_CARD\s*\|\|([\s\S]*?)\]/gi;

  for (const item of posts) {
    const post = item?.node || item;
    const content = String(post?.content || '');
    let match;
    while ((match = regex.exec(content)) !== null) {
      const inner = match[1]
        .replace(/<[^>]+>/g, '')
        .replace(/ /gi, ' ')
        .replace(/&/gi, '&')
        .trim();
      const parts = inner.split('||').map((s) => s.trim());
      const [title, badge, image, amazonUrl] = parts;

      if (
        title &&
        image &&
        image.startsWith('http') &&
        !extracted.some((existing) => existing.title.toLowerCase() === title.toLowerCase())
      ) {
        extracted.push({
          title,
          badge: badge || 'Top Pick',
          description: post.excerpt
            ? String(post.excerpt).replace(/<[^>]+>/g, '').slice(0, 110) + '...'
            : 'Spec-verified pick for reliable RV and off-grid power.',
          image,
          amazonUrl: amazonUrl || '#',
        });
      }
      if (extracted.length >= 2) return extracted;
    }
  }

  return extracted.length >= 2 ? extracted : DEFAULT_SIDEBAR_GEAR;
}

// 1. Compact Card for Featured Row
const CompactCard = ({ post }: { post: any }) => {
  const imgUrl = getImageUrl(post);
  const score = getReviewScore(post);

  return (
    <Link
      href={`/${post.slug}`}
      className="group flex items-center gap-4 bg-white rounded-2xl p-4 shadow-sm hover:shadow-lg border border-slate-100 transition-all h-full"
    >
      <div className="w-28 h-28 md:w-32 md:h-32 flex-shrink-0 rounded-xl overflow-hidden bg-slate-100 relative">
        {imgUrl ? (
          <img
            src={imgUrl}
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            alt={post.title}
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center text-slate-300 text-xs">
            No Image
          </div>
        )}

        {score && (
          <div className="absolute top-0 left-0 bg-slate-900 text-emerald-400 font-black text-xs px-2 py-1 rounded-br-xl shadow-md z-20">
            {score}
          </div>
        )}
      </div>

      <div className="flex flex-col justify-center">
        <h3 className="text-base md:text-lg font-bold text-slate-900 mb-1 leading-tight group-hover:text-emerald-600 transition-colors line-clamp-2">
          {post.title}
        </h3>
        {post.excerpt && (
          <div
            dangerouslySetInnerHTML={{ __html: post.excerpt }}
            className="text-slate-500 text-xs md:text-sm line-clamp-2"
          />
        )}
      </div>
    </Link>
  );
};

// 2. Standard Post Card for Categories
const PostCard = ({ post }: { post: any }) => {
  const imgUrl = getImageUrl(post);
  const score = getReviewScore(post);

  return (
    <Link
      href={`/${post.slug}`}
      className="group flex flex-col bg-white rounded-2xl p-4 shadow-sm hover:shadow-lg border border-slate-100 transition-all h-full"
    >
      <div className="w-full aspect-[4/3] rounded-xl overflow-hidden bg-slate-100 mb-4 relative">
        {imgUrl ? (
          <img
            src={imgUrl}
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            alt={post.title}
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center text-slate-300">
            No Image
          </div>
        )}

        {score && (
          <div className="absolute top-3 left-3 bg-slate-900 text-emerald-400 font-black text-sm md:text-base px-3 py-1 rounded shadow-lg z-20 flex items-center gap-1">
            {score}{' '}
            <span className="text-[10px] text-slate-300 uppercase tracking-widest font-bold">
              Score
            </span>
          </div>
        )}
      </div>

      <h3 className="text-lg font-bold text-slate-900 mb-2 leading-snug group-hover:text-emerald-600 transition-colors">
        {post.title}
      </h3>

      {post.excerpt && (
        <div
          dangerouslySetInnerHTML={{ __html: post.excerpt }}
          className="text-slate-500 text-sm line-clamp-2 mt-auto"
        />
      )}
    </Link>
  );
};

export default async function Home() {
  const [
    latestPostsData,
    rvPowerCategory,
    chargingCategory,
    runtimeCategory,
    portableCategory,
  ] = await Promise.all([
    getLatestPosts(),
    getCategoryBySlug('rv-power'),
    getCategoryBySlug('charging'),
    getCategoryBySlug('runtime-sizing-guides'),
    getCategoryBySlug('portable-power'),
  ]);

  // Works whether latestPostsData is an Array of posts OR has .edges
  const rawList = Array.isArray(latestPostsData)
    ? latestPostsData
    : latestPostsData?.edges || [];

  const normalizedPosts = rawList.map((item: any) => item?.node || item).filter(Boolean);

  const heroPost = normalizedPosts[0];
  const subPosts = [normalizedPosts[1], normalizedPosts[2]].filter(Boolean);
  const featuredPosts = normalizedPosts.slice(3, 6);

  const rvPowerPosts = rvPowerCategory?.posts?.edges?.slice(0, 2) || [];
  const chargingPosts = chargingCategory?.posts?.edges?.slice(0, 2) || [];
  const runtimePosts = runtimeCategory?.posts?.edges?.slice(0, 2) || [];
  const portablePosts = portableCategory?.posts?.edges?.slice(0, 2) || [];

  const sidebarGearPicks = extractSidebarGearFromPosts(normalizedPosts);

  const categorySections = [
    {
      title: 'RV Power & Batteries',
      slug: 'rv-power',
      posts: rvPowerPosts,
    },
    {
      title: 'Solar & Alternator Charging',
      slug: 'charging',
      posts: chargingPosts,
    },
    {
      title: 'Runtime & Sizing',
      slug: 'runtime-sizing-guides',
      posts: runtimePosts,
    },
    {
      title: 'Portable Power & Backup',
      slug: 'portable-power',
      posts: portablePosts,
    },
  ];

  return (
    <main className="min-h-screen bg-[#f8fafc] font-sans pb-20">
      <div className="max-w-[1400px] mx-auto px-4 pt-8 md:pt-10">
        {/* 0. INLINE HERO SEARCH BAR */}
        <HeroSearch />

        {/* 1. HERO MOSAIC */}
        {heroPost && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 mb-12">
            <Link
              href={`/${heroPost.slug}`}
              className="lg:col-span-8 group relative rounded-2xl overflow-hidden aspect-video md:aspect-[21/9] lg:aspect-auto lg:h-[500px]"
            >
              <div className="absolute inset-0 bg-slate-900/20 group-hover:bg-transparent transition-colors z-10" />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-900/90 via-slate-900/40 to-transparent z-10" />
              {getImageUrl(heroPost) && (
                <img
                  src={getImageUrl(heroPost)}
                  referrerPolicy="no-referrer"
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  alt={heroPost.title}
                />
              )}
              <div className="absolute bottom-0 left-0 p-6 md:p-10 z-20 w-full md:w-3/4">
                {getReviewScore(heroPost) && (
                  <span className="inline-block bg-emerald-500 text-slate-900 font-extrabold px-3 py-1 rounded text-sm mb-4">
                    {getReviewScore(heroPost)}/10
                  </span>
                )}
                <h2 className="text-3xl md:text-5xl font-extrabold text-white leading-tight mb-4">
                  {heroPost.title}
                </h2>
              </div>
            </Link>

            <div className="lg:col-span-4 flex flex-col gap-4">
              {subPosts.map((post: any) => (
                <Link
                  key={post.id || post.slug}
                  href={`/${post?.slug}`}
                  className="group relative rounded-2xl overflow-hidden flex-1 min-h-[240px]"
                >
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-900/90 to-transparent z-10" />
                  {getImageUrl(post) && (
                    <img
                      src={getImageUrl(post)}
                      referrerPolicy="no-referrer"
                      className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                      alt={post.title}
                    />
                  )}
                  {getReviewScore(post) && (
                    <div className="absolute top-4 right-4 bg-emerald-500 text-slate-900 font-bold px-2 py-1 rounded text-xs z-20 shadow-md">
                      {getReviewScore(post)}/10
                    </div>
                  )}
                  <div className="absolute bottom-0 left-0 p-6 z-20">
                    <h3 className="text-xl font-bold text-white leading-snug group-hover:text-emerald-400 transition-colors">
                      {post?.title}
                    </h3>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* 1.5 FREE RV POWER CALCULATORS SPOTLIGHT (ALL 5 TOOLS) */}
        <section className="mb-14 bg-slate-900 rounded-2xl p-5 sm:p-6 border border-slate-800 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
            <div>
              <span className="text-emerald-400 font-bold text-[11px] uppercase tracking-widest block">
                Free Interactive Utilities
              </span>
              <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">
                Size Your RV Power Setup in Seconds
              </h2>
            </div>
            <Link
              href="/tools"
              className="text-xs font-extrabold uppercase tracking-wider text-slate-950 bg-emerald-400 hover:bg-emerald-300 px-4 py-2.5 rounded-xl transition-colors whitespace-nowrap text-center"
            >
              Open All 5 Tools →
            </Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-2.5">
            {FREE_TOOLS.map((tool) => (
              <Link
                key={tool.href}
                href={tool.href}
                className="group bg-slate-800 hover:bg-slate-700 border border-slate-700 hover:border-emerald-400 rounded-xl px-3.5 py-3 text-center transition-colors last:col-span-2 md:last:col-span-1 flex flex-col items-center justify-center"
              >
                <span className="text-xs sm:text-sm font-bold text-slate-100 group-hover:text-emerald-300 transition-colors">
                  {tool.label} →
                </span>
                <span className="text-[11px] text-slate-400 mt-0.5">
                  {tool.subtitle}
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* 2. FEATURED RV & OFF-GRID GUIDES ROW */}
        {featuredPosts.length > 0 && (
          <section className="mb-16">
            <div className="flex items-end justify-between border-b-4 border-emerald-500 pb-2 mb-8">
              <h2 className="text-3xl font-black text-slate-900 tracking-tight uppercase flex items-center gap-2">
                <svg
                  className="w-8 h-8 text-amber-400"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"></path>
                </svg>
                Featured RV & Off-Grid Guides
              </h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {featuredPosts.map((post: any) => (
                <CompactCard key={post.id || post.slug} post={post} />
              ))}
            </div>
          </section>
        )}

        {/* Top AdSlot */}
        <div className="mb-16 border-t border-b border-slate-200 py-6">
          <AdSlot format="horizontal" responsive="true" />
        </div>

        {/* 3. MAIN LAYOUT */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* LEFT COLUMN: 4 RV CATEGORY SECTIONS */}
          <div className="lg:col-span-8 flex flex-col gap-16">
            {categorySections.map(
              (section) =>
                section.posts.length > 0 && (
                  <section key={section.slug}>
                    <div className="flex items-end justify-between border-b-4 border-slate-900 pb-2 mb-8">
                      <h2 className="text-2xl font-black text-slate-900 tracking-tight uppercase">
                        {section.title}
                      </h2>
                      <Link
                        href={`/category/${section.slug}`}
                        className="text-emerald-600 font-bold text-sm tracking-widest hover:text-emerald-700 transition-colors"
                      >
                        SEE ALL →
                      </Link>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      {section.posts.map(({ node }: { node: any }) => (
                        <PostCard key={node.id || node.slug} post={node} />
                      ))}
                    </div>
                  </section>
                )
            )}
          </div>

          {/* RIGHT COLUMN: STICKY AFFILIATE SIDEBAR */}
          <aside className="lg:col-span-4">
            <div className="sticky top-24 flex flex-col gap-8">
              <div className="bg-white border-2 border-emerald-500/20 rounded-2xl p-6 shadow-lg shadow-emerald-500/5">
                <h3 className="font-extrabold text-xl text-slate-900 mb-6 flex items-center gap-2">
                  <span className="w-2 h-6 bg-emerald-500 rounded-sm inline-block"></span>
                  Top RV & Off-Grid Picks
                </h3>

                {sidebarGearPicks.map((item, idx) => (
                  <div
                    key={idx}
                    className="group flex flex-col mb-8 border-b border-slate-100 pb-8 last:border-0 last:pb-0 last:mb-0"
                  >
                    <div className="aspect-square bg-white rounded-xl p-4 mb-4 flex items-center justify-center border border-slate-100 group-hover:border-emerald-200 transition-colors relative overflow-hidden">
                      {item.badge && (
                        <span className="absolute top-3 left-3 bg-slate-900 text-emerald-400 font-bold text-[11px] uppercase tracking-wider px-2.5 py-1 rounded-md z-10 shadow-sm">
                          {item.badge}
                        </span>
                      )}
                      <img
                        src={item.image}
                        alt={item.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-contain transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>
                    <h4 className="font-bold text-lg text-slate-900 mb-1">
                      {item.title}
                    </h4>
                    <p className="text-slate-500 text-sm mb-4 leading-relaxed">
                      {item.description}
                    </p>
                    <a
                      href={item.amazonUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full bg-amber-400 hover:bg-amber-500 text-slate-900 font-bold py-3 px-4 rounded-xl text-center transition-colors shadow-sm flex justify-center items-center gap-2"
                    >
                      Check Price on Amazon
                    </a>
                  </div>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}