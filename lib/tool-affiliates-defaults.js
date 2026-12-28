export const DEFAULT_PRODUCTS = [
  {
    id: 'lifepo4-100ah',
    title: '100Ah {voltage}V LiFePO4 Deep Cycle Battery',
    badge: 'Best DIY RV Bank',
    reason: 'Delivers ~{usable100}Wh usable energy at 80% DoD with 4,000+ cycles.',
    url: 'https://www.amazon.com/s?k=100Ah+12V+LiFePO4+battery',
    cta: 'Check Battery Price',
    imageUrl: '',
  },
  {
    id: 'lifepo4-200ah',
    title: '200Ah {voltage}V LiFePO4 Battery Bank',
    badge: 'Best Hardwired RV Setup',
    reason:
      'Provides ~{usable200}Wh usable capacity for 12V fridges, CPAPs, and Starlink.',
    url: 'https://www.amazon.com/s?k=200Ah+12V+LiFePO4+battery',
    cta: 'Check Battery Price',
    imageUrl: '',
  },
  {
    id: 'anker-solix-c1000',
    title: 'Anker SOLIX C1000 (1,056Wh)',
    badge: 'Best Plug-and-Play Station',
    reason:
      'All-in-one LiFePO4 power station with built-in inverter and fast solar/AC recharge—no wiring required.',
    url: 'https://www.amazon.com/s?k=Anker+SOLIX+C1000',
    cta: 'Check Station Price',
    imageUrl: '',
  },
  {
    id: 'ecoflow-delta-2-max',
    title: 'EcoFlow DELTA 2 Max (2,048Wh)',
    badge: 'Best Portable 2kWh Pick',
    reason:
      'Expandable LiFePO4 station that pairs cleanly with an 800W alternator charger for rapid driving recharge.',
    url: 'https://www.amazon.com/s?k=EcoFlow+DELTA+2+Max',
    cta: 'Check 2kWh Station Price',
    imageUrl: '',
  },
  {
    id: 'ecoflow-delta-pro',
    title: 'EcoFlow DELTA Pro (3,600Wh Expandable)',
    badge: 'Best High-Output Portable',
    reason:
      'High 3,600W output with a 30A RV outlet and expansion battery support for heavy off-grid loads and roof ACs.',
    url: 'https://www.amazon.com/s?k=EcoFlow+DELTA+Pro+3600Wh',
    cta: 'Check 3,600Wh Station Price',
    imageUrl: '',
  },
  {
    id: 'ecoflow-800w-alt',
    title: 'EcoFlow 800W Alternator Charger',
    badge: 'Fast Driving Recharge',
    reason:
      'Connects directly to your vehicle starter battery/alternator to recharge compatible power stations roughly 8x faster than a 12V car socket.',
    url: 'https://www.amazon.com/s?k=EcoFlow+800W+Alternator+Charger',
    cta: 'Check 800W Charger Price',
    imageUrl: '',
  },
  {
    id: 'rv-ac-soft-starter',
    title: 'RV AC Soft Starter (SoftStartRV / Micro-Air EasyStart)',
    badge: 'Cuts Startup Surge',
    reason:
      'Typically reduces locked-rotor startup amps by 50%–65%, helping a 2,000W–3,000W inverter or power station start a roof AC without tripping.',
    url: 'https://www.amazon.com/s?k=RV+AC+soft+starter+SoftStartRV',
    cta: 'Check Soft Starter Price',
    imageUrl: '',
  },
  {
    id: 'victron-orion-30a',
    title: 'Victron Orion-Tr Smart 12/12-30A DC-to-DC Charger',
    badge: 'Best 30A Hardwired Charger',
    reason:
      'Isolated Bluetooth-monitored DC-to-DC charger engineered to protect smart alternators while safely charging 12V AGM or LiFePO4 house banks.',
    url: 'https://www.amazon.com/s?k=Victron+Orion-Tr+Smart+12+30A+DC+to+DC',
    cta: 'Check 30A Charger Price',
    imageUrl: '',
  },
  {
    id: 'renogy-dcc50s',
    title: 'Renogy DCC50S 12V 50A DC-to-DC + MPPT Charger',
    badge: 'Best 50A Dual Solar + Alternator',
    reason:
      'Combines alternator charging and built-in MPPT solar regulation in one unit, adding ~1,000Wh in roughly 1.6 hrs of driving.',
    url: 'https://www.amazon.com/s?k=Renogy+DCC50S+50A+DC+to+DC+MPPT',
    cta: 'Check 50A Charger Price',
    imageUrl: '',
  },
  {
    id: 'solar-panel-200w',
    title: '200W Portable Folding Solar Panel',
    badge: 'Compact Solar Match',
    reason:
      'Generates roughly 750Wh/day across 5 peak sun hours (0.75 factor)—enough to offset most 12V cooler or CPAP overnight draws.',
    url: 'https://www.amazon.com/s?k=200W+portable+folding+solar+panel+RV',
    cta: 'Check 200W Panel Price',
    imageUrl: '',
  },
  {
    id: 'solar-panel-400w',
    title: '400W Portable / Rigid RV Solar Panel Kit',
    badge: 'High-Demand Solar Match',
    reason:
      'Yields about 1,500Wh/day over 5 peak sun hours (0.75 factor) for steady recovery across 12V fridges, Starlink, and multi-day banks.',
    url: 'https://www.amazon.com/s?k=400W+solar+panel+kit+RV+camping',
    cta: 'Check 400W Solar Kit Price',
    imageUrl: '',
  },
  {
    id: 'pure-sine-inverter',
    title: '{inverterW}W {voltage}V Pure Sine Wave Inverter',
    badge: 'Matched Pure Sine Pick',
    reason:
      'Sized for {voltage}V DC input with pure sine output safe for laptops, chargers, microwaves, and sensitive RV electronics.',
    url: 'https://www.amazon.com/s?k=2000W+12V+pure+sine+wave+inverter+RV',
    cta: 'Check Inverter Price',
    imageUrl: '',
  },
  {
    id: 'class-t-fuse-kit',
    title: '{fuseAmps}A Class T Fuse Kit + {cable} Copper Cables',
    badge: 'Matched Safety Hardware',
    reason:
      'For LiFePO4 banks with high short-circuit potential, a Class T fuse mounted close to the positive battery post helps protect your DC cables.',
    url: 'https://www.amazon.com/s?k=Class+T+fuse+kit+RV',
    cta: 'Check Fuse & Cable Prices',
    imageUrl: '',
  },
];

export const TOOL_SLOTS = [
  // Tool 1: RV Battery Capacity Calculator
  { key: 'battery-compact-diy', tool: 'RV Battery Calculator', label: 'Up to 1,200Wh — Slot 1 (DIY Battery)', defaultProductId: 'lifepo4-100ah' },
  { key: 'battery-compact-station', tool: 'RV Battery Calculator', label: 'Up to 1,200Wh — Slot 2 (Power Station)', defaultProductId: 'anker-solix-c1000' },
  { key: 'battery-mid-diy', tool: 'RV Battery Calculator', label: '1,200–2,500Wh — Slot 1 (DIY Battery)', defaultProductId: 'lifepo4-200ah' },
  { key: 'battery-mid-station', tool: 'RV Battery Calculator', label: '1,200–2,500Wh — Slot 2 (Power Station)', defaultProductId: 'ecoflow-delta-2-max' },
  { key: 'battery-heavy-station', tool: 'RV Battery Calculator', label: '2,500Wh+ — Slot 1 (Power Station)', defaultProductId: 'ecoflow-delta-pro' },
  { key: 'battery-heavy-charger', tool: 'RV Battery Calculator', label: '2,500Wh+ — Slot 2 (Alternator Charger)', defaultProductId: 'ecoflow-800w-alt' },

  // Tool 2: RV AC Power Calculator
  { key: 'ac-soft-starter', tool: 'RV AC Power Calculator', label: 'No Soft Starter — Surge Pick', defaultProductId: 'rv-ac-soft-starter' },
  { key: 'ac-heavy-station', tool: 'RV AC Power Calculator', label: 'Heavy / Extended AC Run (<2.5h or 3.5kWh+)', defaultProductId: 'ecoflow-delta-pro' },
  { key: 'ac-mid-station', tool: 'RV AC Power Calculator', label: 'Short Cool-Down Run (2.5h+)', defaultProductId: 'ecoflow-delta-2-max' },
  { key: 'ac-alt-charger', tool: 'RV AC Power Calculator', label: 'Secondary Pick (when soft starter hidden)', defaultProductId: 'ecoflow-800w-alt' },

  // Tool 3: RV Solar & Alternator Recharge Calculator
  { key: 'charging-alt800', tool: 'Solar & Alternator Calculator', label: '12V Socket / 800W Charger Pick', defaultProductId: 'ecoflow-800w-alt' },
  { key: 'charging-dc30', tool: 'Solar & Alternator Calculator', label: '30A DC-to-DC Charger Pick', defaultProductId: 'victron-orion-30a' },
  { key: 'charging-dc50', tool: 'Solar & Alternator Calculator', label: '50A DC-to-DC Charger Pick', defaultProductId: 'renogy-dcc50s' },
  { key: 'charging-solar-compact', tool: 'Solar & Alternator Calculator', label: 'Compact Solar (≤ 250W)', defaultProductId: 'solar-panel-200w' },
  { key: 'charging-solar-large', tool: 'Solar & Alternator Calculator', label: 'Larger Solar (> 250W)', defaultProductId: 'solar-panel-400w' },

  // Tool 4: RV Daily Watt-Hour Load Builder
  { key: 'usage-compact-station', tool: 'Daily Load Builder', label: 'Up to 1,500Wh Bank — Slot 1', defaultProductId: 'anker-solix-c1000' },
  { key: 'usage-compact-solar', tool: 'Daily Load Builder', label: 'Up to 1,500Wh Bank — Slot 2', defaultProductId: 'solar-panel-200w' },
  { key: 'usage-mid-station', tool: 'Daily Load Builder', label: '1,500–3,000Wh Bank — Slot 1', defaultProductId: 'ecoflow-delta-2-max' },
  { key: 'usage-mid-solar', tool: 'Daily Load Builder', label: '1,500–3,000Wh Bank — Slot 2', defaultProductId: 'solar-panel-400w' },
  { key: 'usage-heavy-station', tool: 'Daily Load Builder', label: '3,000Wh+ Bank — Slot 1', defaultProductId: 'ecoflow-delta-pro' },
  { key: 'usage-heavy-charger', tool: 'Daily Load Builder', label: '3,000Wh+ Bank — Slot 2', defaultProductId: 'ecoflow-800w-alt' },

  // Tool 5: RV Inverter & Wire Size Calculator
  { key: 'inverter-unit', tool: 'Inverter & Wire Calculator', label: 'Inverter Pick (Slot 1)', defaultProductId: 'pure-sine-inverter' },
  { key: 'inverter-fuse-kit', tool: 'Inverter & Wire Calculator', label: 'Fuse & Cable Kit Pick (Slot 2)', defaultProductId: 'class-t-fuse-kit' },
];

export const DEFAULT_SLOTS = Object.fromEntries(
  TOOL_SLOTS.map((slot) => [slot.key, slot.defaultProductId])
);

export const DEFAULT_AFFILIATE_CONFIG = {
  products: DEFAULT_PRODUCTS,
  slots: DEFAULT_SLOTS,
  updatedAt: null,
};

const SAFE_TOKEN_DEFAULTS = {
  voltage: '12',
  usable100: '960',
  usable200: '1,920',
  inverterW: '2,000',
  fuseAmps: '250',
  cable: '1/0 AWG',
};

export function resolveTemplateText(text, vars = {}) {
  const mergedVars = { ...SAFE_TOKEN_DEFAULTS, ...vars };
  return String(text || '').replace(/\{(\w+)\}/g, (_, key) =>
    mergedVars[key] !== undefined ? String(mergedVars[key]) : `{${key}}`
  );
}

export function mergeAffiliateConfig(raw) {
  if (!raw || typeof raw !== 'object') {
    return DEFAULT_AFFILIATE_CONFIG;
  }

  const products =
    Array.isArray(raw.products) && raw.products.length > 0
      ? raw.products.filter((p) => p && p.id && p.title)
      : DEFAULT_PRODUCTS;

  const validIds = new Set(products.map((p) => p.id));
  const fallbackId = products[0]?.id || DEFAULT_PRODUCTS[0].id;
  const slots = {};

  for (const slot of TOOL_SLOTS) {
    const requested = raw.slots?.[slot.key];
    if (requested && validIds.has(requested)) {
      slots[slot.key] = requested;
    } else if (validIds.has(slot.defaultProductId)) {
      slots[slot.key] = slot.defaultProductId;
    } else {
      slots[slot.key] = fallbackId;
    }
  }

  return {
    products,
    slots,
    updatedAt: raw.updatedAt || null,
  };
}

export function getSlotProducts(config, slotKeys, vars = {}) {
  const safeConfig = mergeAffiliateConfig(config);
  const byId = new Map(safeConfig.products.map((p) => [p.id, p]));
  const seenIds = new Set();
  const resolved = [];

  for (const key of slotKeys) {
    const productId = safeConfig.slots[key];
    if (!productId || seenIds.has(productId)) continue;
    const product = byId.get(productId);
    if (!product) continue;

    seenIds.add(productId);
    resolved.push({
      id: product.id,
      title: resolveTemplateText(product.title, vars),
      badge: resolveTemplateText(product.badge || 'Top Pick', vars),
      reason: resolveTemplateText(product.reason || '', vars),
      url: product.url || '#',
      cta: product.cta || 'Check Price',
      imageUrl: product.imageUrl || '',
    });
  }

  return resolved;
}