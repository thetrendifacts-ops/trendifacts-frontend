import { NextResponse } from 'next/server';
import { getLatestPosts } from '@/lib/api';

export async function GET() {
  try {
    const latestPosts = await getLatestPosts(200);
    const list = Array.isArray(latestPosts)
      ? latestPosts
      : latestPosts?.edges?.map((e) => e.node) || [];

    const posts = list
      .filter((p) => p && p.slug && p.status !== 'draft')
      .map((p) => ({
        slug: p.slug,
        title: p.title || '',
        excerpt: String(p.excerpt || '')
          .replace(/<[^>]+>/g, '')
          .trim(),
        category: p.category || '',
        categoryName: p.categoryName || 'Guide',
        featuredImage:
          typeof p.featuredImage === 'string'
            ? p.featuredImage
            : p.featuredImage?.node?.sourceUrl || '',
      }));

    return NextResponse.json(
      { posts },
      {
        headers: {
          'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300',
        },
      }
    );
  } catch (error) {
    console.error('Search index error:', error);
    return NextResponse.json({ posts: [] }, { status: 500 });
  }
}