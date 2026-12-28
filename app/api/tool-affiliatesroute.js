import { NextResponse } from 'next/server';
import { revalidatePath, revalidateTag } from 'next/cache';
import { db } from '@/lib/firebase-admin';
import {
  getFreshToolAffiliates,
  TOOL_AFFILIATES_TAG,
} from '@/lib/tool-affiliates-server';
import { mergeAffiliateConfig } from '@/lib/tool-affiliates-defaults';

const TOOL_PATHS = [
  '/tools',
  '/tools/rv-battery-calculator',
  '/tools/rv-ac-power-calculator',
  '/tools/rv-solar-charging-calculator',
  '/tools/rv-power-usage-calculator',
  '/tools/inverter-size-calculator',
];

function isValidHttpUrl(val) {
  if (!val) return false;
  try {
    const parsed = new URL(val);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function sanitizeProductId(raw, fallbackIdx) {
  const cleaned = String(raw || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return cleaned || `product-${Date.now()}-${fallbackIdx}`;
}

export async function GET() {
  try {
    const config = await getFreshToolAffiliates();
    return NextResponse.json(config, {
      headers: { 'Cache-Control': 'no-store' },
    });
  } catch (error) {
    console.error('GET /api/tool-affiliates error:', error);
    return NextResponse.json(
      { error: 'Failed to load tool affiliates' },
      { status: 500 }
    );
  }
}

export async function POST(req) {
  if (!db) {
    return NextResponse.json(
      { error: 'Database not initialized' },
      { status: 500 }
    );
  }

  try {
    const body = await req.json();
    const rawProducts = Array.isArray(body?.products) ? body.products : [];

    if (rawProducts.length === 0) {
      return NextResponse.json(
        { error: 'At least one affiliate product is required.' },
        { status: 400 }
      );
    }

    const seenIds = new Set();
    const sanitizedProducts = [];

    for (let i = 0; i < rawProducts.length; i++) {
      const p = rawProducts[i] || {};
      const title = String(p.title || '').trim();
      const url = String(p.url || '').trim();
      const imageUrl = String(p.imageUrl || '').trim();

      if (!title) {
        return NextResponse.json(
          { error: `Product #${i + 1} is missing a title.` },
          { status: 400 }
        );
      }

      if (!isValidHttpUrl(url)) {
        return NextResponse.json(
          { error: `"${title}" needs a valid http:// or https:// affiliate URL.` },
          { status: 400 }
        );
      }

      if (imageUrl && !isValidHttpUrl(imageUrl)) {
        return NextResponse.json(
          { error: `"${title}" has an invalid image URL.` },
          { status: 400 }
        );
      }

      let id = sanitizeProductId(p.id || title, i);
      while (seenIds.has(id)) {
        id = `${id}-${i + 1}`;
      }
      seenIds.add(id);

      sanitizedProducts.push({
        id,
        title,
        badge: String(p.badge || 'Top Pick').trim(),
        reason: String(p.reason || '').trim(),
        url,
        cta: String(p.cta || 'Check Price').trim(),
        imageUrl,
      });
    }

    const updatedAt = new Date().toISOString();
    const normalized = mergeAffiliateConfig({
      products: sanitizedProducts,
      slots: body?.slots || {},
      updatedAt,
    });

    await db.collection('settings').doc('toolAffiliates').set(normalized);

    // Next.js 16 immediate cache invalidation
    revalidateTag(TOOL_AFFILIATES_TAG, { expire: 0 });
    for (const path of TOOL_PATHS) {
      revalidatePath(path);
    }

    return NextResponse.json({ ok: true, ...normalized });
  } catch (error) {
    console.error('POST /api/tool-affiliates error:', error);
    return NextResponse.json(
      { error: 'Failed to save tool affiliates' },
      { status: 500 }
    );
  }
}