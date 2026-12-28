'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';

interface AcPreset {
  id: string;
  label: string;
  runningWatts: number;
  baseSurgeWatts: number;
  softStartSurgeWatts: number;
  hasBuiltInInverter?: boolean;
}

const AC_PRESETS: AcPreset[] = [
  {
    id: '13500',
    label: '13,500 BTU Roof AC',
    runningWatts: 1500,
    baseSurgeWatts: 3300,
    softStartSurgeWatts: 1950,
  },
  {
    id: '15000',
    label: '15,000 BTU Roof AC',
    runningWatts: 1800,
    baseSurgeWatts: 3900,
    softStartSurgeWatts: 2250,
  },
  {
    id: 'inverter',
    label: 'Inverter / Mini-Split (12k BTU)',
    runningWatts: 950,
    baseSurgeWatts: 1250,
    softStartSurgeWatts: 1250,
    hasBuiltInInverter: true,
  },
];

const CAPACITY_PRESETS = [1024, 2048, 3600, 5120];

const DUTY_CYCLES = [
  { value: 0.4, label: '40% Duty', hint: 'Mild / Night' },
  { value: 0.65, label: '65% Duty', hint: 'Warm Day' },
  { value: 1.0, label: '100% Duty', hint: 'Peak Heat / Sun' },
] as const;

const SYSTEM_EFFICIENCY = 0.85; // Typical AC inverter usable capacity
const FAN_ONLY_WATTS = 180; // Typical blower fan draw between compressor cycles

function getDynamicAcRecommendations(
  hasSoftStarter: boolean,
  isInverterAc: boolean,
  runtimeHours: number,
  overnightWhNeeded: number
) {
  const items = [];

  if (!hasSoftStarter && !isInverterAc) {
    items.push({
      title: 'RV AC Soft Starter (SoftStartRV / Micro-Air EasyStart)',
      badge: 'Cuts Startup Surge',
      reason:
        'Typically reduces locked-rotor startup amps by 50%–65%, allowing a 2,000W–3,000W inverter or power station to start a 13,500–15,000 BTU roof AC without tripping.',
      url: 'https://www.amazon.com/s?k=RV+AC+soft+starter+SoftStartRV',
      cta: 'Check Soft Starter Price',
    });
  }

  if (runtimeHours < 2.5 || overnightWhNeeded > 3500) {
    items.push({
      title: 'EcoFlow DELTA Pro (3,600Wh Expandable)',
      badge: 'Best for Extended RV AC',
      reason:
        'High 3,600W continuous / 7,200W surge output with a built-in 30A RV outlet and expansion battery support for multi-hour cooling.',
      url: 'https://www.amazon.com/s?k=EcoFlow+DELTA+Pro+3600Wh',
      cta: 'Check 3,600Wh Station Price',
    });
  } else {
    items.push({
      title: 'EcoFlow DELTA 2 Max (2,048Wh)',
      badge: 'Best 2kWh Boondocking Pick',
      reason:
        'Handles short afternoon cool-downs when paired with a soft starter, and expands up to 6kWh if you add extra batteries later.',
      url: 'https://www.amazon.com/s?k=EcoFlow+DELTA+2+Max',
      cta: 'Check 2,048Wh Station Price',
    });
  }

  if (items.length < 2) {
    items.push({
      title: '800W DC-to-DC Alternator Charger',
      badge: 'Fast Recharge Between Stops',
      reason:
        'Refills 1,000Wh in roughly 1.4 hours of driving so your battery bank is ready before you park for the night.',
      url: 'https://www.amazon.com/s?k=800W+DC+to+DC+alternator+charger+RV',
      cta: 'Check Alternator Charger Price',
    });
  }

  return items;
}

export default function RvAcPowerCalculator() {
  const [selectedPresetId, setSelectedPresetId] = useState<string>('13500');
  const [runningWatts, setRunningWatts] = useState<string>('1500');
  const [batteryWh, setBatteryWh] = useState<string>('2048');
  const [dutyCycle, setDutyCycle] = useState<number>(0.65);
  const [hasSoftStarter, setHasSoftStarter] = useState<boolean>(false);
  const [copied, setCopied] = useState(false);

  const activePreset =
    AC_PRESETS.find((p) => p.id === selectedPresetId) || AC_PRESETS[0];

  const handlePresetSelect = (preset: AcPreset) => {
    setSelectedPresetId(preset.id);
    setRunningWatts(String(preset.runningWatts));
    if (preset.hasBuiltInInverter) {
      setHasSoftStarter(true);
    }
  };

  const results = useMemo(() => {
    const runW = Math.max(100, parseFloat(runningWatts) || 0);
    const capWh = Math.max(0, parseFloat(batteryWh) || 0);

    // Effective average load: compressor running for dutyCycle, blower fan running the rest of the hour
    const avgWatts = runW * dutyCycle + FAN_ONLY_WATTS * (1 - dutyCycle);
    const usableWh = capWh * SYSTEM_EFFICIENCY;
    const runtimeHours = avgWatts > 0 ? usableWh / avgWatts : 0;

    // Estimate startup surge
    const surgeWatts = activePreset.hasBuiltInInverter
      ? Math.round(runW * 1.3)
      : hasSoftStarter
        ? Math.round(runW * 1.3)
        : Math.round(runW * 2.2);

    // Nominal battery Wh required for an 8-hour overnight run at current duty cycle
    const overnightWhNeeded = (avgWatts * 8) / SYSTEM_EFFICIENCY;

    return {
      runW,
      capWh,
      avgWatts,
      usableWh,
      runtimeHours,
      surgeWatts,
      overnightWhNeeded,
    };
  }, [runningWatts, batteryWh, dutyCycle, hasSoftStarter, activePreset]);

  const recommendations = useMemo(
    () =>
      getDynamicAcRecommendations(
        hasSoftStarter,
        Boolean(activePreset.hasBuiltInInverter),
        results.runtimeHours,
        results.overnightWhNeeded
      ),
    [hasSoftStarter, activePreset, results.runtimeHours, results.overnightWhNeeded]
  );

  const handleCopySummary = async () => {
    const summary = [
      `RV AC Power Estimate (trendifacts.com/tools/rv-ac-power-calculator)`,
      `• AC Unit: ${activePreset.label} (~${results.runW}W running, ${Math.round(dutyCycle * 100)}% duty cycle)`,
      `• Battery Bank: ${results.capWh.toLocaleString()} Wh nominal (${Math.round(results.usableWh).toLocaleString()} Wh usable @ 85%)`,
      `• Est. Runtime: ~${results.runtimeHours.toFixed(1)} hrs | Est. Startup Surge: ~${results.surgeWatts.toLocaleString()}W (${hasSoftStarter ? 'with soft starter' : 'no soft starter'})`,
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
        {/* AC Unit Presets */}
        <div className="bg-slate-50 border-b border-slate-200 px-5 sm:px-8 py-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-extrabold uppercase tracking-wider text-slate-500 mr-1">
              Select RV AC Type:
            </span>
            {AC_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => handlePresetSelect(preset)}
                className={`text-xs font-bold px-3.5 py-1.5 rounded-full border transition-colors ${
                  selectedPresetId === preset.id
                    ? 'bg-slate-900 text-emerald-400 border-slate-900'
                    : 'bg-white text-slate-700 border-slate-200 hover:border-emerald-400 hover:text-emerald-800'
                }`}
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
                  htmlFor="ac-watts"
                  className="block text-xs font-extrabold uppercase tracking-wider text-slate-700 mb-2"
                >
                  AC Running Load (Watts)
                </label>
                <div className="relative">
                  <input
                    id="ac-watts"
                    type="number"
                    min="100"
                    step="50"
                    value={runningWatts}
                    onChange={(e) => setRunningWatts(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-3 pr-12 text-lg font-bold text-slate-900 focus:bg-white focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 focus:outline-none"
                  />
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-bold text-slate-400">
                    W
                  </span>
                </div>
              </div>

              <div>
                <label
                  htmlFor="ac-battery-wh"
                  className="block text-xs font-extrabold uppercase tracking-wider text-slate-700 mb-2"
                >
                  Battery / Power Station (Wh)
                </label>
                <div className="relative">
                  <input
                    id="ac-battery-wh"
                    type="number"
                    min="0"
                    step="100"
                    value={batteryWh}
                    onChange={(e) => setBatteryWh(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-3 pr-14 text-lg font-bold text-slate-900 focus:bg-white focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 focus:outline-none"
                  />
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-bold text-slate-400">
                    Wh
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {CAPACITY_PRESETS.map((cap) => (
                    <button
                      key={cap}
                      type="button"
                      onClick={() => setBatteryWh(String(cap))}
                      className="text-[11px] font-bold bg-slate-100 hover:bg-emerald-100 text-slate-600 hover:text-emerald-800 px-2 py-0.5 rounded-md transition-colors"
                    >
                      {cap.toLocaleString()}Wh
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Duty Cycle Selector */}
            <div>
              <span className="block text-xs font-extrabold uppercase tracking-wider text-slate-700 mb-2">
                Weather & Compressor Duty Cycle
              </span>
              <div className="grid grid-cols-3 gap-3">
                {DUTY_CYCLES.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setDutyCycle(option.value)}
                    className={`py-3 px-3 rounded-xl border text-center transition-all ${
                      dutyCycle === option.value
                        ? 'bg-slate-900 text-white border-slate-900 shadow-sm'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-slate-400'
                    }`}
                  >
                    <div
                      className={`text-sm sm:text-base font-black ${
                        dutyCycle === option.value ? 'text-emerald-400' : 'text-slate-900'
                      }`}
                    >
                      {option.label}
                    </div>
                    <div
                      className={`text-[11px] font-medium mt-0.5 ${
                        dutyCycle === option.value ? 'text-slate-300' : 'text-slate-500'
                      }`}
                    >
                      {option.hint}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Soft Starter Toggle */}
            <div>
              <span className="block text-xs font-extrabold uppercase tracking-wider text-slate-700 mb-2">
                Soft Starter Installed?
              </span>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  disabled={activePreset.hasBuiltInInverter}
                  onClick={() => setHasSoftStarter(false)}
                  className={`py-3 px-4 rounded-xl font-bold text-sm border transition-all ${
                    !hasSoftStarter && !activePreset.hasBuiltInInverter
                      ? 'bg-slate-900 text-amber-400 border-slate-900 shadow-sm'
                      : 'bg-slate-50 text-slate-600 border-slate-200 hover:border-slate-400 disabled:opacity-40'
                  }`}
                >
                  No Soft Starter
                </button>
                <button
                  type="button"
                  onClick={() => setHasSoftStarter(true)}
                  className={`py-3 px-4 rounded-xl font-bold text-sm border transition-all ${
                    hasSoftStarter || activePreset.hasBuiltInInverter
                      ? 'bg-slate-900 text-emerald-400 border-slate-900 shadow-sm'
                      : 'bg-slate-50 text-slate-600 border-slate-200 hover:border-slate-400'
                  }`}
                >
                  {activePreset.hasBuiltInInverter
                    ? 'Built-In Inverter Start'
                    : 'Yes — Soft Starter'}
                </button>
              </div>
            </div>
          </div>

          {/* RIGHT: LIVE RESULTS PANEL */}
          <div className="lg:col-span-5 bg-slate-900 text-white rounded-2xl p-6 flex flex-col justify-between h-full">
            <div>
              <span className="text-emerald-400 font-bold text-xs uppercase tracking-widest block mb-2">
                Estimated AC Runtime
              </span>
              <div className="flex items-baseline gap-2 mb-2">
                <span className="text-4xl sm:text-5xl font-black tracking-tight text-white">
                  {results.runtimeHours.toFixed(1)}
                </span>
                <span className="text-xl font-bold text-emerald-400">hours</span>
              </div>

              {/* Surge Warning Badge */}
              <div
                className={`text-xs font-bold px-3 py-2 rounded-lg mb-5 ${
                  results.surgeWatts > 2800
                    ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                    : 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                }`}
              >
                Est. Startup Surge: ~{results.surgeWatts.toLocaleString()}W{' '}
                {results.surgeWatts > 2800
                  ? '— Likely trips 2,000W inverters without a soft starter'
                  : '— Manageable for most 2,000W+ pure sine inverters'}
              </div>

              <div className="border-t border-slate-800 pt-4 space-y-2.5 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-400">Effective avg draw</span>
                  <span className="font-bold text-white">
                    ~{Math.round(results.avgWatts).toLocaleString()} W
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Usable battery (85% eff.)</span>
                  <span className="font-bold text-slate-200">
                    {Math.round(results.usableWh).toLocaleString()} Wh
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Battery for 8 hrs overnight</span>
                  <span className="font-bold text-emerald-400">
                    ~{Math.ceil(results.overnightWhNeeded).toLocaleString()} Wh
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
                {copied ? 'Copied AC Estimate to Clipboard!' : 'Copy My AC Setup to Share'}
              </button>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                Models 85% AC inverter usable capacity and ~180W continuous blower fan draw between
                compressor cycles. Actual surge and runtime vary by ambient heat, RV insulation, and
                AC age.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* DYNAMIC AFFILIATE RECOMMENDATIONS */}
      <section className="bg-white rounded-2xl p-6 sm:p-8 shadow-sm border border-slate-200">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-6 pb-4 border-b border-slate-100">
          <div>
            <span className="text-emerald-600 font-bold text-xs uppercase tracking-widest block mb-1">
              Recommended for Your {activePreset.label} Setup
            </span>
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
              Hardware Matched to Your Startup Surge & Runtime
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
          {recommendations.map((item) => (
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