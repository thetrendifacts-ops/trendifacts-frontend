import { unstable_cache } from 'next/cache';
import { db } from './firebase-admin';
import {
  DEFAULT_AFFILIATE_CONFIG,
  mergeAffiliateConfig,
} from './tool-affiliates-defaults';

export const TOOL_AFFILIATES_TAG = 'tool-affiliates';

const fetchToolAffiliatesCached = unstable_cache(
  async () => {
    if (!db) return DEFAULT_AFFILIATE_CONFIG;
    const doc = await db.collection('settings').doc('toolAffiliates').get();
    if (!doc.exists) return DEFAULT_AFFILIATE_CONFIG;
    return mergeAffiliateConfig(doc.data());
  },
  ['tool-affiliates-config'],
  { revalidate: 300, tags: [TOOL_AFFILIATES_TAG] }
);

export async function getToolAffiliates() {
  try {
    return await fetchToolAffiliatesCached();
  } catch (error) {
    console.error('Error loading tool affiliates:', error?.message || error);
    return DEFAULT_AFFILIATE_CONFIG;
  }
}

export async function getFreshToolAffiliates() {
  if (!db) return DEFAULT_AFFILIATE_CONFIG;
  const doc = await db.collection('settings').doc('toolAffiliates').get();
  if (!doc.exists) return DEFAULT_AFFILIATE_CONFIG;
  return mergeAffiliateConfig(doc.data());
}