import { getCategoryBySlug } from '../../../lib/api';
import Link from 'next/link';
import { notFound, permanentRedirect } from 'next/navigation';

// Redirect legacy category slugs to the new RV-focused hubs
const LEGACY_CATEGORY_REDIRECTS = {
  'gear-buying-guides': '/category/charging',
  'outage-prep-checklists': '/category/portable-power',
  'balcony-rental-solar': '/category/charging',
};

// Built-in hub titles & 2-sentence intros if CMS description is empty
const CATEGORY_META = {
  'rv-power': {
    name: 'RV Power & Batteries',
    description:
      'Practical RV electrical guides covering chassis vs. house batteries, LiFePO4 cold-weather limits, storage maintenance, and safe off-grid wiring.',
  },
  charging: {
    name: 'Solar & Alternator Charging',
    description:
      'Compare DC-to-DC alternator chargers, portable solar panel wattage math, and fast-charging setups built to keep RV and van batteries topped up on the road.',
  },
  'runtime-sizing-guides': {
    name: 'Runtime & Sizing',
    description:
      'Real-world watt-hour runtime charts and sizing breakdowns for 13,500 BTU RV air conditioners, 12V compressor fridges, CPAP machines, and boondocking loads.',
  },
  'portable-power': {
    name: 'Portable Power & Backup',
    description:
      'Spec-verified portable power station comparisons, emergency backup setups, and jump-start safety guides for RVs, campers, and home outages.',
  },
};

const getImageUrl = (post) => {
  if (!post?.featuredImage) return '';
  if (typeof post.featuredImage === 'string') return post.featuredImage;
  return post.featuredImage?.node?.sourceUrl || '';
};

export async function generateMetadata({ params }) {
  const resolvedParams = await params;
  const slug = resolvedParams.slug;

  if (LEGACY_CATEGORY_REDIRECTS[slug]) {
    return { title: 'Redirecting... | Trendifacts' };
  }

  const category = await getCategoryBySlug(slug);
  const preset = CATEGORY_META[slug];

  if (!category && !preset) {
    return { title: 'Category Not Found | Trendifacts' };
  }

  const displayName = preset?.name || category?.name;
  const description =
    category?.description ||
    preset?.description ||
    `Spec-verified ${displayName} guides and sizing charts on Trendifacts.`;

  return {
    title: `${displayName} | Trendifacts`,
    description,
    alternates: {
      canonical: `https://trendifacts.com/category/${slug}`,
    },
  };
}

export default async function CategoryPage({ params, searchParams }) {
  const resolvedParams = await params;
  const resolvedSearch = await searchParams;
  const slug = resolvedParams.slug;

  // Automatically redirect retired category archives
  if (LEGACY_CATEGORY_REDIRECTS[slug]) {
    permanentRedirect(LEGACY_CATEGORY_REDIRECTS[slug]);
  }

  const currentCursor = resolvedSearch?.after || '';
  const category = await getCategoryBySlug(slug, currentCursor);

  if (!category) {
    return notFound();
  }

  const preset = CATEGORY_META[slug];
  const displayName = preset?.name || category.name;
  const displayDescription = category.description || preset?.description || '';

  const posts = category.posts?.edges || [];
  const { hasNextPage, endCursor } = category.posts?.pageInfo || {};

  return (
    <main className="min-h-screen bg-[#f8fafc] font-sans pb-20">
      {/* Category Header */}
      <div className="bg-slate-900 py-16 px-4 mb-12 border-t-4 border-emerald-500">
        <div className="max-w-[1400px] mx-auto text-center md:text-left">
          <span className="text-emerald-400 font-bold tracking-widest uppercase text-sm mb-2 block">
            RV & Off-Grid Hub
          </span>
          <h1 className="text-4xl md:text-5xl font-extrabold text-white mb-4">
            {displayName}
          </h1>
          {displayDescription && (
            <p className="text-slate-300 text-lg max-w-2xl">
              {displayDescription}
            </p>
          )}
        </div>
      </div>

      <div className="max-w-[1400px] mx-auto px-4">
        {/* Post Grid */}
        {posts.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {posts.map(({ node }) => {
              const imgUrl = getImageUrl(node);
              return (
                <Link
                  key={node.id || node.slug}
                  href={`/${node.slug}`}
                  className="group flex flex-col bg-white rounded-2xl p-4 shadow-sm hover:shadow-lg border border-slate-100 transition-all"
                >
                  <div className="w-full aspect-[4/3] rounded-xl overflow-hidden bg-slate-100 mb-4 relative">
                    {imgUrl ? (
                      <img
                        src={imgUrl}
                        referrerPolicy="no-referrer"
                        className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                        alt={node.title}
                      />
                    ) : (
                      <div className="absolute inset-0 flex items-center justify-center text-slate-300">
                        No Image
                      </div>
                    )}
                  </div>
                  <h2 className="text-xl font-bold text-slate-900 mb-2 leading-snug group-hover:text-emerald-600 transition-colors">
                    {node.title}
                  </h2>
                  {node.excerpt && (
                    <div
                      dangerouslySetInnerHTML={{ __html: node.excerpt }}
                      className="text-slate-600 text-sm line-clamp-2 mt-auto"
                    />
                  )}
                </Link>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-20">
            <h3 className="text-2xl font-bold text-slate-800 mb-2">
              No articles found.
            </h3>
            <p className="text-slate-500">
              Check back soon for new guides in this category.
            </p>
          </div>
        )}

        {/* Pagination Controls */}
        {hasNextPage && (
          <div className="mt-16 text-center">
            <Link
              href={`/category/${slug}?after=${endCursor}`}
              className="inline-flex items-center justify-center px-8 py-4 bg-slate-900 hover:bg-emerald-600 text-white font-bold rounded-xl transition-colors shadow-md"
            >
              Load More {displayName} Guides
            </Link>
          </div>
        )}
      </div>
    </main>
  );
}