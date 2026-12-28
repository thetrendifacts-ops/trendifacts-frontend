'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';

type CurrentType = 'DC' | 'AC';

interface ApplianceRow {
  id: string;
  name: string;
  watts: number;
  hours: number;
  qty: number;
  current: CurrentType;
  enabled: boolean;
  note?: string;
}

const DEFAULT_APPLIANCES: ApplianceRow[] = [
  {
    id: 'fridge-12v',
    name: '12V Compressor Fridge',
    watts: 45,
    hours: 24,
    qty: 1,
    current: 'DC',
    enabled: true,
    note: 'Avg duty cycle',
  },
  {
    id: 'led-lights',
    name: 'LED Interior Lights',
    watts: 20,
    hours: 4,
    qty: 1,
    current: 'DC',
    enabled: true,
  },
  {
    id: 'starlink-mini',
    name: 'Starlink Mini',
    watts: 35,
    hours: 6,
    qty: 1,
    current: 'DC',
    enabled: true,
    note: 'Avg active draw',
  },
  {
    id: 'phones',
    name: 'Phones & Tablets',
    watts: 18,
    hours: 3,
    qty: 2,
    current: 'DC',
    enabled: true,
  },
  {
    id: 'water-pump',
    name: '12V Water Pump',
    watts: 70,
    hours: 0.5,
    qty: 1,
    current: 'DC',
    enabled: true,
  },
  {
    id: 'vent-fan',
    name: 'Roof Vent Fan (MaxxFan)',
    watts: 25,
    hours: 6,
    qty: 1,
    current: 'DC',
    enabled: false,
  },
  {
    id: 'laptop',
    name: 'Laptop Charging',
    watts: 60,
    hours: 3,
    qty: 1,
    current: 'AC',
    enabled: false,
  },
  {
    id: 'cpap-dc',
    name: 'CPAP (No Humidifier, DC Cable)',
    watts: 40,
    hours: 8,
    qty: 1,
    current: 'DC',
    enabled: false,
  },
  {
    id: 'cpap-hum',
    name: 'CPAP (With Humidifier)',
    watts: 80,
    hours: 8,
    qty: 1,
    current: 'AC',
    enabled: false,
  },
  {
    id: 'furnace',
    name: 'RV Furnace Blower',
    watts: 90,
    hours: 6,
    qty: 1,
    current: 'DC',
    enabled: false,
  },
  {
    id: 'microwave',
    name: 'Microwave',
    watts: 1200,
    hours: 0.25,
    qty: 1,
    current: 'AC',
    enabled: false,
  },
  {
    id: 'rv-ac',
    name: '13,500 BTU Roof AC (65% duty)',
    watts: 1040,
    hours: 3,
    qty: 1,
    current: 'AC',
    enabled: false,
    note: '~1,500W compressor + 180W fan avg',
  },
];

const PROFILE_PRESETS: { label: string; ids: string[] }[] = [
  {
    label: 'Weekend Camper',
    ids: ['fridge-12v', 'led-lights', 'phones', 'water-pump', 'vent-fan'],
  },
  {
    label: 'Work From RV',
    ids: ['fridge-12v', 'led-lights', 'starlink-mini', 'phones', 'water-pump', 'laptop', 'vent-fan'],
  },
  {
    label: 'CPAP + Fridge',
    ids: ['fridge-12v', 'led-lights', 'phones', 'water-pump', 'cpap-dc'],
  },
  {
    label: 'Heavy / With AC',
    ids: ['fridge-12v', 'led-lights', 'starlink-mini', 'phones', 'water-pump', 'laptop', 'microwave', 'rv-ac'],
  },
];

const AC_EFFICIENCY = 0.9; // 90% inverter efficiency on AC loads
const DC_EFFICIENCY = 0.95; // ~5% wiring/conversion allowance on direct DC loads
const SOLAR_DERATING = 0.75; // Real-world solar factor matching Tool #3

// Swap these URLs with your Amazon Associates (?tag=...) or direct RV/solar brand affiliate links
function getDynamicRigRecommendations(requiredNominalWh: number, recommendedSolarW: number) {
  if (requiredNominalWh <= 1500) {
    return {
      tierLabel: 'Compact & Weekend Boondocking Setup (Up to 1,500Wh Bank)',
      items: [
        {
          title: 'Anker SOLIX C1000 (1,056Wh)',
          badge: 'Best All-in-One Starter',
          reason:
            'Compact LiFePO4 station that handles 12V fridges, CPAPs, and lights cleanly without hardwiring.',
          url: 'https://www.amazon.com/s?k=Anker+SOLIX+C1000',
          cta: 'Check Station Price',
        },
        {
          title: `${Math.max(200, recommendedSolarW)}W Portable Folding Solar Panel`,
          badge: 'Solar Pair Match',
          reason: `Sized to help offset your daily load across typical sunny camping days.`,
          url: `https://www.amazon.com/s?k=${Math.max(200, recommendedSolarW)}W+portable+solar+panel+RV`,
          cta: 'Check Solar Panel Price',
        },
      ],
    };
  }

  if (requiredNominalWh <= 3000) {
    return {
      tierLabel: 'Multi-Day Off-Grid Setup (1,500Wh – 3,000Wh Bank)',
      items: [
        {
          title: 'EcoFlow DELTA 2 Max (2,048Wh)',
          badge: 'Best 2kWh Off-Grid Pick',
          reason:
            'Balanced capacity for full-time 12V fridges, Starlink, and laptops, with expansion battery support.',
          url: 'https://www.amazon.com/s?k=EcoFlow+DELTA+2+Max',
          cta: 'Check 2kWh Station Price',
        },
        {
          title: `${Math.max(200, recommendedSolarW)}W RV Solar Panel Kit`,
          badge: 'Matched Solar Array',
          reason: 'Rebuilds daily watt-hours while parked so you can stretch multi-day stays off-grid.',
          url: `https://www.amazon.com/s?k=${Math.max(200, recommendedSolarW)}W+solar+panel+kit+RV`,
          cta: 'Check Solar Kit Price',
        },
      ],
    };
  }

  return {
    tierLabel: 'Full-Time & Heavy-Load Setup (3,000Wh+ Bank)',
    items: [
      {
        title: 'EcoFlow DELTA Pro (3,600Wh Expandable)',
        badge: 'Best Heavy-Duty Portable',
        reason:
          'Expandable system with 30A RV shore output built for high daily watt-hour budgets and microwave or AC loads.',
        url: 'https://www.amazon.com/s?k=EcoFlow+DELTA+Pro+3600Wh',
        cta: 'Check 3,600Wh Station Price',
      },
      {
        title: '800W DC-to-DC Alternator Charger',
        badge: 'Driving Recharge Upgrade',
        reason:
          'Adds roughly 1,000Wh in about 1.4 hours of driving to supplement large solar arrays on cloudy stretches.',
        url: 'https://www.amazon.com/s?k=800W+DC+to+DC+alternator+charger+RV',
        cta: 'Check Alternator Charger Price',
      },
    ],
  };
}

export default function RvPowerUsageCalculator() {
  const [appliances, setAppliances] = useState<ApplianceRow[]>(DEFAULT_APPLIANCES);
  const [autonomyDays, setAutonomyDays] = useState<number>(2);
  const [voltage, setVoltage] = useState<number>(12);
  const [dod, setDod] = useState<number>(0.8);
  const [sunHours, setSunHours] = useState<number>(5);
  const [copied, setCopied] = useState(false);

  // Custom appliance form state
  const [customName, setCustomName] = useState('');
  const [customWatts, setCustomWatts] = useState('');
  const [customHours, setCustomHours] = useState('');
  const [customCurrent, setCustomCurrent] = useState<CurrentType>('AC');

  const updateRow = (
    id: string,
    field: keyof ApplianceRow,
    value: string | number | boolean | CurrentType
  ) => {
    setAppliances((prev) =>
      prev.map((row) => (row.id === id ? { ...row, [field]: value } : row))
    );
  };

  const removeRow = (id: string) => {
    setAppliances((prev) => prev.filter((row) => row.id !== id));
  };

  const applyProfile = (ids: string[]) => {
    setAppliances((prev) =>
      prev.map((row) => ({ ...row, enabled: ids.includes(row.id) }))
    );
  };

  const clearAll = () => {
    setAppliances((prev) => prev.map((row) => ({ ...row, enabled: false })));
  };

  const handleAddCustom = (e: React.FormEvent) => {
    e.preventDefault();
    const w = parseFloat(customWatts);
    const h = parseFloat(customHours);
    if (!customName.trim() || Number.isNaN(w) || w <= 0 || Number.isNaN(h) || h < 0) {
      return;
    }

    const newRow: ApplianceRow = {
      id: `custom-${Date.now()}`,
      name: customName.trim(),
      watts: w,
      hours: h,
      qty: 1,
      current: customCurrent,
      enabled: true,
    };

    setAppliances((prev) => [...prev, newRow]);
    setCustomName('');
    setCustomWatts('');
    setCustomHours('');
  };

  const results = useMemo(() => {
    let rawDcWh = 0;
    let rawAcWh = 0;
    let peakAcWatts = 0;
    const activeItems: ApplianceRow[] = [];

    for (const row of appliances) {
      if (!row.enabled) continue;
      const w = Math.max(0, Number(row.watts) || 0);
      const h = Math.max(0, Number(row.hours) || 0);
      const q = Math.max(1, Number(row.qty) || 1);
      const wh = w * h * q;

      activeItems.push(row);
      if (row.current === 'AC') {
        rawAcWh += wh;
        peakAcWatts += w * q;
      } else {
        rawDcWh += wh;
      }
    }

    const adjustedDcWh = rawDcWh / DC_EFFICIENCY;
    const adjustedAcWh = rawAcWh / AC_EFFICIENCY;
    const dailyTotalWh = adjustedDcWh + adjustedAcWh;
    const rawDailyWh = rawDcWh + rawAcWh;

    const totalBankDrawWh = dailyTotalWh * autonomyDays;
    const requiredNominalWh = dod > 0 ? totalBankDrawWh / dod : 0;
    const requiredAh = voltage > 0 ? requiredNominalWh / voltage : 0;

    // Solar size rounded up to nearest 100W panel increment
    const rawSolarW =
      sunHours > 0 ? dailyTotalWh / (sunHours * SOLAR_DERATING) : 0;
    const recommendedSolarW = rawSolarW > 0 ? Math.ceil(rawSolarW / 100) * 100 : 0;

    const dcSharePct =
      dailyTotalWh > 0 ? (adjustedDcWh / dailyTotalWh) * 100 : 0;
    const acSharePct =
      dailyTotalWh > 0 ? (adjustedAcWh / dailyTotalWh) * 100 : 0;

    return {
      activeCount: activeItems.length,
      activeItems,
      rawDailyWh,
      rawDcWh,
      rawAcWh,
      adjustedDcWh,
      adjustedAcWh,
      dailyTotalWh,
      peakAcWatts,
      requiredNominalWh,
      requiredAh,
      recommendedSolarW,
      dcSharePct,
      acSharePct,
    };
  }, [appliances, autonomyDays, voltage, dod, sunHours]);

  const recommendations = useMemo(
    () =>
      getDynamicRigRecommendations(
        results.requiredNominalWh,
        results.recommendedSolarW
      ),
    [results.requiredNominalWh, results.recommendedSolarW]
  );

  const handleCopySummary = async () => {
    const topLoads = results.activeItems
      .slice(0, 6)
      .map((r) => `${r.name} (${r.qty > 1 ? `${r.qty}×` : ''}${r.watts}W × ${r.hours}h)`)
      .join(', ');

    const summary = [
      `RV Daily Power Budget (trendifacts.com/tools/rv-power-usage-calculator)`,
      `• Daily Usage: ~${Math.round(results.dailyTotalWh).toLocaleString()} Wh/day (raw ${Math.round(results.rawDailyWh).toLocaleString()} Wh incl. AC/DC efficiency losses)`,
      `• Key Loads: ${topLoads || 'None selected'}${results.activeItems.length > 6 ? ' + more' : ''}`,
      `• Recommended Battery (${autonomyDays}d no sun, ${voltage}V, ${Math.round(dod * 100)}% DoD): ~${Math.ceil(results.requiredAh).toLocaleString()} Ah (${Math.ceil(results.requiredNominalWh).toLocaleString()} Wh nominal)`,
      `• Suggested Solar (${sunHours}h sun, 0.75 factor): ~${results.recommendedSolarW}W`,
    ].join('\n');

    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
      setTimeout(() => setCopied(false), 3000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* MAIN BUILDER CARD */}
      <div className="bg-white rounded-2xl shadow-md border border-slate-200 overflow-hidden">
        {/* Preset Profiles Toolbar */}
        <div className="bg-slate-50 border-b border-slate-200 px-5 sm:px-8 py-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-extrabold uppercase tracking-wider text-slate-500 mr-1">
              Starter Profiles:
            </span>
            {PROFILE_PRESETS.map((profile) => (
              <button
                key={profile.label}
                type="button"
                onClick={() => applyProfile(profile.ids)}
                className="text-xs font-bold bg-white hover:bg-emerald-50 text-slate-700 hover:text-emerald-800 border border-slate-200 hover:border-emerald-300 px-3 py-1.5 rounded-full transition-colors"
              >
                {profile.label}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={clearAll}
            className="text-xs font-bold text-slate-500 hover:text-red-600 transition-colors"
          >
            Uncheck All
          </button>
        </div>

        <div className="p-5 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* LEFT: APPLIANCE CHECKLIST + CUSTOM ADDER */}
          <div className="lg:col-span-8 space-y-6">
            {/* System Settings Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 border border-slate-200 rounded-xl p-4">
              <div>
                <label className="block text-[11px] font-extrabold uppercase tracking-wider text-slate-600 mb-1">
                  Days No Sun
                </label>
                <select
                  value={autonomyDays}
                  onChange={(e) => setAutonomyDays(Number(e.target.value))}
                  className="w-full bg-white border border-slate-300 rounded-lg px-2.5 py-2 text-sm font-bold text-slate-900 focus:outline-none focus:border-emerald-500"
                >
                  <option value={1}>1 Day</option>
                  <option value={2}>2 Days</option>
                  <option value={3}>3 Days</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-extrabold uppercase tracking-wider text-slate-600 mb-1">
                  Bank Voltage
                </label>
                <select
                  value={voltage}
                  onChange={(e) => setVoltage(Number(e.target.value))}
                  className="w-full bg-white border border-slate-300 rounded-lg px-2.5 py-2 text-sm font-bold text-slate-900 focus:outline-none focus:border-emerald-500"
                >
                  <option value={12}>12V System</option>
                  <option value={24}>24V System</option>
                  <option value={48}>48V System</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-extrabold uppercase tracking-wider text-slate-600 mb-1">
                  Battery Type
                </label>
                <select
                  value={dod}
                  onChange={(e) => setDod(Number(e.target.value))}
                  className="w-full bg-white border border-slate-300 rounded-lg px-2.5 py-2 text-sm font-bold text-slate-900 focus:outline-none focus:border-emerald-500"
                >
                  <option value={0.8}>LiFePO4 (80%)</option>
                  <option value={0.5}>AGM (50%)</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-extrabold uppercase tracking-wider text-slate-600 mb-1">
                  Peak Sun Hrs
                </label>
                <select
                  value={sunHours}
                  onChange={(e) => setSunHours(Number(e.target.value))}
                  className="w-full bg-white border border-slate-300 rounded-lg px-2.5 py-2 text-sm font-bold text-slate-900 focus:outline-none focus:border-emerald-500"
                >
                  <option value={3}>3 hrs (Cloudy)</option>
                  <option value={4}>4 hrs (Moderate)</option>
                  <option value={5}>5 hrs (Sunny)</option>
                  <option value={6.5}>6.5 hrs (Desert)</option>
                </select>
              </div>
            </div>

            {/* Appliance Table */}
            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full min-w-[600px] text-left text-sm border-collapse">
                <thead className="bg-slate-900 text-white text-xs uppercase tracking-wider">
                  <tr>
                    <th className="px-3 py-3 w-10">Use</th>
                    <th className="px-3 py-3">Appliance</th>
                    <th className="px-2 py-3 w-20">Watts</th>
                    <th className="px-2 py-3 w-16">Qty</th>
                    <th className="px-2 py-3 w-20">Hrs/Day</th>
                    <th className="px-2 py-3 w-20">Type</th>
                    <th className="px-3 py-3 text-right w-24">Wh/Day</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {appliances.map((row) => {
                    const rowWh = Math.round(
                      (Number(row.watts) || 0) *
                        (Number(row.hours) || 0) *
                        Math.max(1, Number(row.qty) || 1)
                    );
                    const isCustom = row.id.startsWith('custom-');

                    return (
                      <tr
                        key={row.id}
                        className={row.enabled ? 'bg-emerald-50/40' : 'bg-white opacity-70'}
                      >
                        <td className="px-3 py-2.5 text-center">
                          <input
                            type="checkbox"
                            checked={row.enabled}
                            onChange={(e) => updateRow(row.id, 'enabled', e.target.checked)}
                            aria-label={`Include ${row.name}`}
                            className="w-4 h-4 accent-emerald-600 cursor-pointer"
                          />
                        </td>
                        <td className="px-3 py-2.5">
                          <div className="flex items-center justify-between gap-2">
                            <div>
                              <span className="font-bold text-slate-900 block leading-snug">
                                {row.name}
                              </span>
                              {row.note && (
                                <span className="text-[11px] text-slate-500">{row.note}</span>
                              )}
                            </div>
                            {isCustom && (
                              <button
                                type="button"
                                onClick={() => removeRow(row.id)}
                                className="text-xs text-slate-400 hover:text-red-600 font-bold"
                                title="Remove custom item"
                              >
                                ×
                              </button>
                            )}
                          </div>
                        </td>
                        <td className="px-2 py-2.5">
                          <input
                            type="number"
                            min="0"
                            step="1"
                            value={row.watts}
                            onChange={(e) =>
                              updateRow(row.id, 'watts', parseFloat(e.target.value) || 0)
                            }
                            className="w-full bg-white border border-slate-300 rounded-md px-2 py-1 text-xs font-bold text-slate-900 focus:outline-none focus:border-emerald-500"
                          />
                        </td>
                        <td className="px-2 py-2.5">
                          <input
                            type="number"
                            min="1"
                            step="1"
                            value={row.qty}
                            onChange={(e) =>
                              updateRow(
                                row.id,
                                'qty',
                                Math.max(1, parseInt(e.target.value, 10) || 1)
                              )
                            }
                            className="w-full bg-white border border-slate-300 rounded-md px-2 py-1 text-xs font-bold text-slate-900 focus:outline-none focus:border-emerald-500"
                          />
                        </td>
                        <td className="px-2 py-2.5">
                          <input
                            type="number"
                            min="0"
                            max="24"
                            step="0.25"
                            value={row.hours}
                            onChange={(e) =>
                              updateRow(row.id, 'hours', parseFloat(e.target.value) || 0)
                            }
                            className="w-full bg-white border border-slate-300 rounded-md px-2 py-1 text-xs font-bold text-slate-900 focus:outline-none focus:border-emerald-500"
                          />
                        </td>
                        <td className="px-2 py-2.5">
                          <button
                            type="button"
                            onClick={() =>
                              updateRow(
                                row.id,
                                'current',
                                row.current === 'DC' ? 'AC' : 'DC'
                              )
                            }
                            className={`text-[11px] font-extrabold px-2 py-1 rounded-md border w-full transition-colors ${
                              row.current === 'DC'
                                ? 'bg-emerald-100 text-emerald-900 border-emerald-300'
                                : 'bg-amber-100 text-amber-900 border-amber-300'
                            }`}
                          >
                            {row.current}
                          </button>
                        </td>
                        <td className="px-3 py-2.5 text-right font-extrabold text-slate-900">
                          {row.enabled ? rowWh.toLocaleString() : '—'}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Add Custom Appliance Form */}
            <form
              onSubmit={handleAddCustom}
              className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3"
            >
              <span className="text-xs font-extrabold uppercase tracking-wider text-slate-700 block">
                + Add Custom Appliance
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                <input
                  type="text"
                  value={customName}
                  onChange={(e) => setCustomName(e.target.value)}
                  placeholder="e.g. Diesel Heater / Drone Charger"
                  className="sm:col-span-5 bg-white border border-slate-300 rounded-lg px-3 py-2 text-sm text-slate-900 focus:outline-none focus:border-emerald-500"
                />
                <input
                  type="number"
                  min="1"
                  value={customWatts}
                  onChange={(e) => setCustomWatts(e.target.value)}
                  placeholder="Watts"
                  className="sm:col-span-2 bg-white border border-slate-300 rounded-lg px-3 py-2 text-sm text-slate-900 focus:outline-none focus:border-emerald-500"
                />
                <input
                  type="number"
                  min="0"
                  max="24"
                  step="0.25"
                  value={customHours}
                  onChange={(e) => setCustomHours(e.target.value)}
                  placeholder="Hrs/day"
                  className="sm:col-span-2 bg-white border border-slate-300 rounded-lg px-3 py-2 text-sm text-slate-900 focus:outline-none focus:border-emerald-500"
                />
                <select
                  value={customCurrent}
                  onChange={(e) => setCustomCurrent(e.target.value as CurrentType)}
                  className="sm:col-span-1 bg-white border border-slate-300 rounded-lg px-1.5 py-2 text-xs font-bold text-slate-900 focus:outline-none focus:border-emerald-500"
                >
                  <option value="DC">DC</option>
                  <option value="AC">AC</option>
                </select>
                <button
                  type="submit"
                  className="sm:col-span-2 bg-slate-900 hover:bg-emerald-600 text-white font-bold text-xs px-3 py-2 rounded-lg transition-colors"
                >
                  Add Row
                </button>
              </div>
            </form>
          </div>

          {/* RIGHT: STICKY LIVE TOTALS PANEL */}
          <div className="lg:col-span-4 lg:sticky lg:top-24 bg-slate-900 text-white rounded-2xl p-6 space-y-5">
            <div>
              <span className="text-emerald-400 font-bold text-xs uppercase tracking-widest block mb-1">
                Total Daily Power Budget ({results.activeCount} Loads)
              </span>
              <div className="flex items-baseline gap-2">
                <span className="text-4xl sm:text-5xl font-black tracking-tight text-white">
                  {Math.round(results.dailyTotalWh).toLocaleString()}
                </span>
                <span className="text-lg font-bold text-emerald-400">Wh/day</span>
              </div>
              <p className="text-xs text-slate-400 mt-1">
                Raw load: {Math.round(results.rawDailyWh).toLocaleString()} Wh (includes 90% AC &
                95% DC efficiency allowance)
              </p>
            </div>

            {/* DC vs AC Stacked Bar */}
            <div>
              <div className="w-full h-3 bg-slate-800 rounded-full overflow-hidden flex">
                <div
                  className="h-full bg-emerald-400 transition-all duration-300"
                  style={{ width: `${results.dcSharePct}%` }}
                />
                <div
                  className="h-full bg-amber-400 transition-all duration-300"
                  style={{ width: `${results.acSharePct}%` }}
                />
              </div>
              <div className="flex justify-between text-[11px] font-semibold text-slate-400 mt-1.5">
                <span className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block" />
                  DC: {Math.round(results.adjustedDcWh).toLocaleString()} Wh
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-amber-400 inline-block" />
                  AC: {Math.round(results.adjustedAcWh).toLocaleString()} Wh
                </span>
              </div>
            </div>

            <div className="border-t border-slate-800 pt-4 space-y-3 text-sm">
              <div className="flex justify-between items-start gap-2">
                <span className="text-slate-400">
                  Battery bank ({autonomyDays}d, {Math.round(dod * 100)}% DoD)
                </span>
                <span className="font-black text-emerald-400 text-right">
                  {Math.ceil(results.requiredAh).toLocaleString()} Ah @ {voltage}V
                  <span className="block text-[11px] font-semibold text-slate-400">
                    ~{Math.ceil(results.requiredNominalWh).toLocaleString()} Wh nominal
                  </span>
                </span>
              </div>

              <div className="flex justify-between items-start gap-2 border-t border-slate-800/70 pt-3">
                <span className="text-slate-400">
                  Suggested solar ({sunHours}h sun)
                </span>
                <span className="font-black text-amber-400 text-right">
                  {results.recommendedSolarW}W array
                  <span className="block text-[11px] font-semibold text-slate-400">
                    0.75 real-world factor
                  </span>
                </span>
              </div>

              {results.peakAcWatts > 0 && (
                <div className="bg-amber-500/15 border border-amber-500/30 text-amber-200 text-xs font-semibold px-3 py-2.5 rounded-lg">
                  Peak simultaneous AC loads: <strong>{results.peakAcWatts.toLocaleString()}W</strong>.{' '}
                  <Link
                    href="/tools/inverter-size-calculator"
                    className="underline font-bold text-amber-300"
                  >
                    Size your inverter & wire →
                  </Link>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={handleCopySummary}
              className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-sm py-2.5 px-4 rounded-xl transition-colors"
            >
              {copied ? 'Copied Daily Budget!' : 'Copy My Power Budget to Share'}
            </button>

            <p className="text-[11px] text-slate-400 leading-relaxed">
              Estimates omit inverter idle draw (often ~10–40W while left powered on). Actual usage
              varies with ambient temperature, fridge door openings, and appliance duty cycles.
            </p>
          </div>
        </div>
      </div>

      {/* DYNAMIC AFFILIATE RECOMMENDATIONS */}
      <section className="bg-white rounded-2xl p-6 sm:p-8 shadow-sm border border-slate-200">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-6 pb-4 border-b border-slate-100">
          <div>
            <span className="text-emerald-600 font-bold text-xs uppercase tracking-widest block mb-1">
              Sized for ~{Math.round(results.dailyTotalWh).toLocaleString()} Wh/Day
            </span>
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
              {recommendations.tierLabel}
            </h2>
          </div>
          <Link
            href="/about"
            className="text-xs font-semibold text-slate-400 hover:text-slate-700"
          >
            Affiliate Disclosure
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {recommendations.items.map((item) => (
            <div
              key={item.title}
              className="flex flex-col justify-between bg-slate-50 rounded-xl p-5 border border-slate-200"
            >
              <div>
                <span className="inline-block bg-slate-900 text-emerald-400 font-bold text-[11px] uppercase tracking-wider px-2.5 py-1 rounded-md mb-3">
                  {item.badge}
                </span>
                <h3 className="text-lg font-extrabold text-slate-900 mb-2">
                  {item.title}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed mb-5">
                  {item.reason}
                </p>
              </div>
              <a
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full bg-amber-400 hover:bg-amber-500 text-slate-900 font-extrabold py-3 px-4 rounded-xl text-center text-sm transition-colors shadow-sm"
              >
                {item.cta} →
              </a>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}