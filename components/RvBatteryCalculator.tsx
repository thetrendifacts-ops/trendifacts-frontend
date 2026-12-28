'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';

interface Preset {
  label: string;
  watts: number;
  hours: number;
  note: string;
}

const RV_PRESETS: Preset[] = [
  { label: '12V Fridge (24h)', watts: 45, hours: 24, note: 'Avg compressor duty cycle' },
  { label: 'Starlink Mini (8h)', watts: 35, hours: 8, note: 'Avg active draw' },
  { label: 'CPAP w/o Humidifier (8h)', watts: 40, hours: 8, note: '12V/24V DC cable' },
  { label: 'RV Furnace Fan (10h)', watts: 90, hours: 10, note: 'Blower cycling overnight' },
  { label: '13,500 BTU AC (3h)', watts: 1500, hours: 3, note: 'High-heat continuous draw' },
];

const VOLTAGE_OPTIONS = [12, 24, 48] as const;
const DOD_OPTIONS = [
  { value: 0.5, label: '50%', hint: 'AGM / Lead-Acid' },
  { value: 0.8, label: '80%', hint: 'LiFePO4 (Recommended)' },
  { value: 0.9, label: '90%', hint: 'LiFePO4 (Max Usable)' },
] as const;

const CONVERSION_EFFICIENCY = 0.9; // 90% conversion efficiency

// Swap these URLs with your Amazon Associates (?tag=...) or direct RV/solar brand links
function getDynamicRecommendations(requiredNominalWh: number, voltage: number) {
  if (requiredNominalWh <= 1200) {
    return {
      tierLabel: 'Compact & Weekend Boondocking Tier (Up to 1,200Wh)',
      items: [
        {
          title: `100Ah ${voltage}V LiFePO4 Deep Cycle Battery`,
          badge: 'Best DIY RV Bank',
          reason: `Delivers ~${Math.round(100 * voltage * 0.8).toLocaleString()}Wh usable energy at 80% DoD with 4,000+ cycles.`,
          url: `https://www.amazon.com/s?k=100Ah+${voltage}V+LiFePO4+battery`,
          cta: 'Check Battery Price',
        },
        {
          title: 'Anker SOLIX C1000 (1,056Wh)',
          badge: 'Best Plug-and-Play Station',
          reason: 'All-in-one LiFePO4 power station with built-in inverter and fast solar/AC recharge—no wiring required.',
          url: 'https://www.amazon.com/s?k=Anker+SOLIX+C1000',
          cta: 'Check Station Price',
        },
      ],
    };
  }

  if (requiredNominalWh <= 2500) {
    return {
      tierLabel: 'Multi-Day Off-Grid Tier (1,200Wh – 2,500Wh)',
      items: [
        {
          title: `200Ah ${voltage}V LiFePO4 Battery Bank`,
          badge: 'Best Hardwired RV Setup',
          reason: `Provides ~${Math.round(200 * voltage * 0.8).toLocaleString()}Wh usable capacity for 12V fridges, CPAPs, and Starlink.`,
          url: `https://www.amazon.com/s?k=200Ah+${voltage}V+LiFePO4+battery`,
          cta: 'Check Battery Price',
        },
        {
          title: 'EcoFlow DELTA 2 Max (2,048Wh)',
          badge: 'Best Portable 2kWh Pick',
          reason: 'Expandable LiFePO4 station that pairs cleanly with an 800W alternator charger for rapid driving recharge.',
          url: 'https://www.amazon.com/s?k=EcoFlow+DELTA+2+Max',
          cta: 'Check Station Price',
        },
      ],
    };
  }

  return {
    tierLabel: 'Heavy-Duty & RV AC Tier (2,500Wh+)',
    items: [
      {
        title: 'EcoFlow DELTA Pro (3,600Wh Expandable)',
        badge: 'Best High-Output Portable',
        reason: 'Built for heavy RV loads, high surge appliances, and 30A RV shore-power plug-in.',
        url: 'https://www.amazon.com/s?k=EcoFlow+DELTA+Pro+3600Wh',
        cta: 'Check Station Price',
      },
      {
        title: '800W DC-to-DC Alternator Charger',
        badge: 'Fast Recharge Essential',
        reason: 'Recharges large battery banks up to 8x faster while driving than a standard 12V car socket.',
        url: 'https://www.amazon.com/s?k=800W+DC+to+DC+alternator+charger+RV',
        cta: 'Check Charger Price',
      },
    ],
  };
}

export default function RvBatteryCalculator() {
  const [watts, setWatts] = useState<string>('45');
  const [hours, setHours] = useState<string>('24');
  const [voltage, setVoltage] = useState<number>(12);
  const [dod, setDod] = useState<number>(0.8);
  const [copied, setCopied] = useState(false);

  const results = useMemo(() => {
    const w = Math.max(0, parseFloat(watts) || 0);
    const h = Math.max(0, parseFloat(hours) || 0);

    const energyConsumedWh = w * h;
    const batteryDrawWh = energyConsumedWh / CONVERSION_EFFICIENCY;
    const requiredNominalWh = batteryDrawWh / dod;
    const requiredAh = voltage > 0 ? requiredNominalWh / voltage : 0;

    return {
      watts: w,
      hours: h,
      energyConsumedWh,
      batteryDrawWh,
      requiredNominalWh,
      requiredAh,
    };
  }, [watts, hours, voltage, dod]);

  const recommendations = useMemo(
    () => getDynamicRecommendations(results.requiredNominalWh, voltage),
    [results.requiredNominalWh, voltage]
  );

  const applyPreset = (preset: Preset) => {
    setWatts(String(preset.watts));
    setHours(String(preset.hours));
  };

  const handleCopySummary = async () => {
    const summary = [
      `RV Battery Sizing Estimate (trendifacts.com/tools/rv-battery-calculator)`,
      `• Load: ${results.watts}W for ${results.hours} hrs (${Math.round(results.energyConsumedWh).toLocaleString()} Wh consumed)`,
      `• System: ${voltage}V battery at ${Math.round(dod * 100)}% usable capacity (90% efficiency)`,
      `• Recommended Minimum: ${Math.ceil(results.requiredAh).toLocaleString()} Ah (${Math.ceil(results.requiredNominalWh).toLocaleString()} Wh nominal)`,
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
      {/* MAIN CALCULATOR CARD */}
      <div className="bg-white rounded-2xl shadow-md border border-slate-200 overflow-hidden">
        {/* Quick RV Presets Bar */}
        <div className="bg-slate-50 border-b border-slate-200 px-5 sm:px-8 py-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-extrabold uppercase tracking-wider text-slate-500 mr-1">
              Quick RV Presets:
            </span>
            {RV_PRESETS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => applyPreset(preset)}
                className="text-xs font-bold bg-white hover:bg-emerald-50 text-slate-700 hover:text-emerald-800 border border-slate-200 hover:border-emerald-300 px-3 py-1.5 rounded-full transition-colors shadow-xs"
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        <div className="p-5 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* LEFT: INPUT CONTROLS */}
          <div className="lg:col-span-7 space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="calc-watts"
                  className="block text-xs font-extrabold uppercase tracking-wider text-slate-700 mb-2"
                >
                  Average Load (Watts)
                </label>
                <div className="relative">
                  <input
                    id="calc-watts"
                    type="number"
                    min="0"
                    step="1"
                    value={watts}
                    onChange={(e) => setWatts(e.target.value)}
                    placeholder="e.g. 45"
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-3 pr-12 text-lg font-bold text-slate-900 focus:bg-white focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 focus:outline-none"
                  />
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-bold text-slate-400">
                    W
                  </span>
                </div>
              </div>

              <div>
                <label
                  htmlFor="calc-hours"
                  className="block text-xs font-extrabold uppercase tracking-wider text-slate-700 mb-2"
                >
                  Runtime (Hours)
                </label>
                <div className="relative">
                  <input
                    id="calc-hours"
                    type="number"
                    min="0"
                    step="0.5"
                    value={hours}
                    onChange={(e) => setHours(e.target.value)}
                    placeholder="e.g. 24"
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-3 pr-14 text-lg font-bold text-slate-900 focus:bg-white focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 focus:outline-none"
                  />
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-bold text-slate-400">
                    hrs
                  </span>
                </div>
              </div>
            </div>

            {/* Battery Voltage Selector */}
            <div>
              <span className="block text-xs font-extrabold uppercase tracking-wider text-slate-700 mb-2">
                Battery Voltage (V)
              </span>
              <div className="grid grid-cols-3 gap-3">
                {VOLTAGE_OPTIONS.map((v) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => setVoltage(v)}
                    className={`py-3 px-4 rounded-xl font-extrabold text-sm border transition-all ${
                      voltage === v
                        ? 'bg-slate-900 text-emerald-400 border-slate-900 shadow-sm'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-slate-400'
                    }`}
                  >
                    {v}V System
                  </button>
                ))}
              </div>
            </div>

            {/* Usable Capacity (DoD) Selector */}
            <div>
              <span className="block text-xs font-extrabold uppercase tracking-wider text-slate-700 mb-2">
                Usable Battery Capacity (Depth of Discharge)
              </span>
              <div className="grid grid-cols-3 gap-3">
                {DOD_OPTIONS.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setDod(option.value)}
                    className={`py-3 px-3 rounded-xl border text-center transition-all ${
                      dod === option.value
                        ? 'bg-slate-900 text-white border-slate-900 shadow-sm'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-slate-400'
                    }`}
                  >
                    <div
                      className={`text-base font-black ${
                        dod === option.value ? 'text-emerald-400' : 'text-slate-900'
                      }`}
                    >
                      {option.label}
                    </div>
                    <div
                      className={`text-[11px] font-medium mt-0.5 ${
                        dod === option.value ? 'text-slate-300' : 'text-slate-500'
                      }`}
                    >
                      {option.hint}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* RIGHT: LIVE RESULTS PANEL */}
          <div className="lg:col-span-5 bg-slate-900 text-white rounded-2xl p-6 flex flex-col justify-between h-full">
            <div>
              <span className="text-emerald-400 font-bold text-xs uppercase tracking-widest block mb-2">
                Estimated Battery Capacity Required
              </span>
              <div className="flex items-baseline gap-2 mb-1">
                <span className="text-4xl sm:text-5xl font-black tracking-tight text-white">
                  {Math.ceil(results.requiredAh).toLocaleString()}
                </span>
                <span className="text-xl font-bold text-emerald-400">Ah</span>
                <span className="text-sm font-semibold text-slate-400 ml-1">
                  @ {voltage}V
                </span>
              </div>
              <p className="text-xs text-slate-400 mb-6">
                Minimum nominal battery bank:{' '}
                <strong className="text-slate-200">
                  {Math.ceil(results.requiredNominalWh).toLocaleString()} Wh
                </strong>
              </p>

              <div className="border-t border-slate-800 pt-4 space-y-2.5 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-400">Energy consumed (load)</span>
                  <span className="font-bold text-white">
                    {Math.round(results.energyConsumedWh).toLocaleString()} Wh
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">With 90% conversion efficiency</span>
                  <span className="font-bold text-slate-200">
                    {Math.round(results.batteryDrawWh).toLocaleString()} Wh
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Usable capacity factor</span>
                  <span className="font-bold text-emerald-400">
                    {Math.round(dod * 100)}% DoD
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-slate-800 space-y-3">
              <button
                type="button"
                onClick={handleCopySummary}
                className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-sm py-2.5 px-4 rounded-xl transition-colors"
              >
                {copied ? 'Copied Setup to Clipboard!' : 'Copy My Setup to Share'}
              </button>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                Assumes 90% power conversion efficiency. Actual requirements depend on battery
                chemistry, temperature, surge loads, and inverter standby draw.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* DYNAMIC AFFILIATE RECOMMENDATIONS (BENEATH RESULTS, NON-INTRUSIVE) */}
      <section className="bg-white rounded-2xl p-6 sm:p-8 shadow-sm border border-slate-200">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-6 pb-4 border-b border-slate-100">
          <div>
            <span className="text-emerald-600 font-bold text-xs uppercase tracking-widest block mb-1">
              Matched to Your {Math.ceil(results.requiredNominalWh).toLocaleString()} Wh Result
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
                className="w-full bg-amber-400 hover:bg-amber-500 text-slate-900 font-extrabold py-3 px-4 rounded-xl text-center text-sm transition-colors shadow-xs"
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