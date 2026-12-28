'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';

interface LoadPreset {
  label: string;
  continuousW: number;
  surgeW: number;
}

const LOAD_PRESETS: LoadPreset[] = [
  { label: 'Laptops + TV + Starlink', continuousW: 350, surgeW: 500 },
  { label: 'Microwave (1000W)', continuousW: 1200, surgeW: 1800 },
  { label: 'Coffee Maker / Kettle', continuousW: 1100, surgeW: 1200 },
  { label: 'Induction Cooktop', continuousW: 1500, surgeW: 1650 },
  { label: '13,500 BTU AC (Soft Start)', continuousW: 1500, surgeW: 1950 },
  { label: '13,500 BTU AC (No Soft Start)', continuousW: 1500, surgeW: 3300 },
];

const INVERTER_SIZES = [300, 600, 1000, 1500, 2000, 3000, 4000, 5000];
const FUSE_SIZES = [30, 40, 50, 60, 80, 100, 125, 150, 175, 200, 225, 250, 300, 350, 400, 450, 500, 600];
const VOLTAGE_OPTIONS = [12, 24, 48] as const;
const LENGTH_PRESETS = [3, 5, 8, 10, 15];

// Copper battery cable reference: 105°C ampacity outside engine spaces & approx. 75°C stranded resistance
interface CableSpec {
  gauge: string;
  ampacity105: number;
  ohmsPer1000Ft: number;
}

const CABLE_TABLE: CableSpec[] = [
  { gauge: '10 AWG', ampacity105: 60, ohmsPer1000Ft: 1.24 },
  { gauge: '8 AWG', ampacity105: 80, ohmsPer1000Ft: 0.778 },
  { gauge: '6 AWG', ampacity105: 120, ohmsPer1000Ft: 0.491 },
  { gauge: '4 AWG', ampacity105: 160, ohmsPer1000Ft: 0.308 },
  { gauge: '3 AWG', ampacity105: 180, ohmsPer1000Ft: 0.245 },
  { gauge: '2 AWG', ampacity105: 210, ohmsPer1000Ft: 0.194 },
  { gauge: '1 AWG', ampacity105: 245, ohmsPer1000Ft: 0.154 },
  { gauge: '1/0 AWG', ampacity105: 285, ohmsPer1000Ft: 0.122 },
  { gauge: '2/0 AWG', ampacity105: 330, ohmsPer1000Ft: 0.097 },
  { gauge: '3/0 AWG', ampacity105: 385, ohmsPer1000Ft: 0.077 },
  { gauge: '4/0 AWG', ampacity105: 445, ohmsPer1000Ft: 0.061 },
];

const INVERTER_EFFICIENCY = 0.85; // Conservative full-load sizing assumption
const ENGINE_DERATE = 0.85; // Typical 15% ampacity reduction inside engine compartments

function getDynamicHardwareRecommendations(
  inverterW: number,
  voltage: number,
  fuseAmps: number,
  cableLabel: string
) {
  const isHighPower = inverterW >= 2000;
  const items = [
    {
      title: `${inverterW.toLocaleString()}W ${voltage}V Pure Sine Wave Inverter`,
      badge: isHighPower ? 'Heavy-Duty RV Pick' : 'Compact Pure Sine Pick',
      reason: `Sized for ${voltage}V DC input with pure sine output safe for laptops, chargers, microwaves, and sensitive RV electronics.`,
      url: `https://www.amazon.com/s?k=${inverterW}W+${voltage}V+pure+sine+wave+inverter+RV`,
      cta: 'Check Inverter Price',
    },
    {
      title: `${fuseAmps}A Class T Fuse Kit + ${cableLabel} Copper Cables`,
      badge: 'Matched Safety Hardware',
      reason:
        'For LiFePO4 banks with high short-circuit potential, a Class T fuse mounted close to the positive battery post helps protect your DC cables.',
      url: `https://www.amazon.com/s?k=${fuseAmps}A+Class+T+fuse+kit`,
      cta: 'Check Fuse & Cable Prices',
    },
  ];

  return items;
}

export default function InverterSizeCalculator() {
  const [continuousWatts, setContinuousWatts] = useState<string>('1500');
  const [surgeWatts, setSurgeWatts] = useState<string>('1950');
  const [voltage, setVoltage] = useState<number>(12);
  const [oneWayFeet, setOneWayFeet] = useState<string>('5');
  const [inEngineSpace, setInEngineSpace] = useState<boolean>(false);
  const [overrideInverterW, setOverrideInverterW] = useState<number | null>(null);
  const [copied, setCopied] = useState(false);

  const applyPreset = (preset: LoadPreset) => {
    setContinuousWatts(String(preset.continuousW));
    setSurgeWatts(String(preset.surgeW));
    setOverrideInverterW(null);
  };

  const results = useMemo(() => {
    const contW = Math.max(0, parseFloat(continuousWatts) || 0);
    const surgeW = Math.max(contW, parseFloat(surgeWatts) || 0);
    const oneWayFt = Math.max(0.5, parseFloat(oneWayFeet) || 0.5);
    const roundTripFt = oneWayFt * 2;

    const minContinuousWithHeadroom = Math.ceil(contW * 1.25);

    // Auto-select smallest standard inverter covering 125% continuous & 2x typical surge
    const autoInverterW =
      contW === 0 && surgeW === 0
        ? 0
        : INVERTER_SIZES.find(
            (size) => size >= minContinuousWithHeadroom && size * 2 >= surgeW
          ) || 5000;

    const activeInverterW = overrideInverterW ?? autoInverterW;

    const ratedDcAmps =
      activeInverterW > 0
        ? activeInverterW / (voltage * INVERTER_EFFICIENCY)
        : 0;
    const actualLoadDcAmps =
      contW > 0 ? contW / (voltage * INVERTER_EFFICIENCY) : 0;

    // 125% continuous fuse rule
    const minFuseAmps = ratedDcAmps * 1.25;
    const fuseAmps =
      minFuseAmps === 0
        ? 0
        : FUSE_SIZES.find((size) => size >= minFuseAmps) || Math.ceil(minFuseAmps / 50) * 50;

    // Select minimum single cable meeting BOTH fuse ampacity & <= 3% round-trip voltage drop
    let selectedCable: CableSpec | null = null;
    let cableDropV = 0;
    let cableDropPct = 0;
    let parallelSuggestion: string | null = null;
    let needsVoltageUpgrade = false;

    if (ratedDcAmps > 0) {
      for (const cable of CABLE_TABLE) {
        const effAmpacity = inEngineSpace
          ? cable.ampacity105 * ENGINE_DERATE
          : cable.ampacity105;
        const dropV =
          ratedDcAmps * ((cable.ohmsPer1000Ft * roundTripFt) / 1000);
        const dropPct = (dropV / voltage) * 100;

        if (effAmpacity >= fuseAmps && dropPct <= 3.0) {
          selectedCable = cable;
          cableDropV = dropV;
          cableDropPct = dropPct;
          break;
        }
      }

      if (!selectedCable) {
        needsVoltageUpgrade = voltage === 12;
        // Check parallel 2x run options (1/0, 2/0, 4/0)
        const parallelCandidates = CABLE_TABLE.slice(-3); // 1/0, 2/0, 4/0
        for (const cable of parallelCandidates) {
          const effAmpacity2x =
            (inEngineSpace ? cable.ampacity105 * ENGINE_DERATE : cable.ampacity105) * 2;
          const dropV2x =
            (ratedDcAmps / 2) * ((cable.ohmsPer1000Ft * roundTripFt) / 1000);
          const dropPct2x = (dropV2x / voltage) * 100;

          if (effAmpacity2x >= fuseAmps && dropPct2x <= 3.0) {
            parallelSuggestion = `2 × ${cable.gauge} in parallel`;
            cableDropV = dropV2x;
            cableDropPct = dropPct2x;
            break;
          }
        }
        if (!parallelSuggestion) {
          parallelSuggestion = '2+ × 4/0 AWG (or step up to 24V / 48V)';
        }
      }
    }

    return {
      contW,
      surgeW,
      oneWayFt,
      roundTripFt,
      minContinuousWithHeadroom,
      autoInverterW,
      activeInverterW,
      ratedDcAmps,
      actualLoadDcAmps,
      fuseAmps,
      selectedCable,
      cableDropV,
      cableDropPct,
      parallelSuggestion,
      needsVoltageUpgrade,
      cableDisplayLabel: selectedCable
        ? `${selectedCable.gauge}`
        : parallelSuggestion || 'Check manual',
      exceedsTypicalSurge: activeInverterW > 0 && surgeW > activeInverterW * 2,
      exceedsContinuous: activeInverterW > 0 && contW > activeInverterW,
    };
  }, [continuousWatts, surgeWatts, voltage, oneWayFeet, inEngineSpace, overrideInverterW]);

  const recommendations = useMemo(
    () =>
      getDynamicHardwareRecommendations(
        results.activeInverterW || 2000,
        voltage,
        results.fuseAmps || 250,
        results.cableDisplayLabel
      ),
    [results.activeInverterW, voltage, results.fuseAmps, results.cableDisplayLabel]
  );

  const handleCopySummary = async () => {
    const summary = [
      `RV Inverter & Wire Size Estimate (trendifacts.com/tools/inverter-size-calculator)`,
      `• Load: ${results.contW.toLocaleString()}W continuous / ${results.surgeW.toLocaleString()}W surge`,
      `• Inverter Size: ${results.activeInverterW.toLocaleString()}W pure sine @ ${voltage}V DC`,
      `• Full-Load DC Current: ~${Math.round(results.ratedDcAmps)}A (85% eff.) | Main Fuse: ~${results.fuseAmps}A`,
      `• Copper Cable (${results.oneWayFt} ft one-way, ${inEngineSpace ? 'engine bay derated' : 'outside engine bay'}): ${results.cableDisplayLabel} (~${results.cableDropPct.toFixed(1)}% drop)`,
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
        {/* Load Presets Bar */}
        <div className="bg-slate-50 border-b border-slate-200 px-5 sm:px-8 py-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-extrabold uppercase tracking-wider text-slate-500 mr-1">
              Quick RV Loads:
            </span>
            {LOAD_PRESETS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => applyPreset(preset)}
                className="text-xs font-bold bg-white hover:bg-emerald-50 text-slate-700 hover:text-emerald-800 border border-slate-200 hover:border-emerald-300 px-3 py-1.5 rounded-full transition-colors"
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
                  htmlFor="inv-cont-watts"
                  className="block text-xs font-extrabold uppercase tracking-wider text-slate-700 mb-2"
                >
                  Total Continuous AC Load
                </label>
                <div className="relative">
                  <input
                    id="inv-cont-watts"
                    type="number"
                    min="0"
                    step="50"
                    value={continuousWatts}
                    onChange={(e) => {
                      setContinuousWatts(e.target.value);
                      setOverrideInverterW(null);
                    }}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-3 pr-12 text-lg font-bold text-slate-900 focus:bg-white focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 focus:outline-none"
                  />
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-bold text-slate-400">
                    W
                  </span>
                </div>
              </div>

              <div>
                <label
                  htmlFor="inv-surge-watts"
                  className="block text-xs font-extrabold uppercase tracking-wider text-slate-700 mb-2"
                >
                  Highest Startup Surge (Peak)
                </label>
                <div className="relative">
                  <input
                    id="inv-surge-watts"
                    type="number"
                    min="0"
                    step="50"
                    value={surgeWatts}
                    onChange={(e) => {
                      setSurgeWatts(e.target.value);
                      setOverrideInverterW(null);
                    }}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-3 pr-12 text-lg font-bold text-slate-900 focus:bg-white focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 focus:outline-none"
                  />
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-bold text-slate-400">
                    W
                  </span>
                </div>
              </div>
            </div>

            {/* Battery Voltage */}
            <div>
              <span className="block text-xs font-extrabold uppercase tracking-wider text-slate-700 mb-2">
                Battery Bank Voltage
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
                    {v}V Bank
                  </button>
                ))}
              </div>
            </div>

            {/* Cable Distance & Location */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="inv-cable-len"
                  className="block text-xs font-extrabold uppercase tracking-wider text-slate-700 mb-2"
                >
                  One-Way Cable Run (Feet)
                </label>
                <div className="relative">
                  <input
                    id="inv-cable-len"
                    type="number"
                    min="0.5"
                    max="40"
                    step="0.5"
                    value={oneWayFeet}
                    onChange={(e) => setOneWayFeet(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-3 pr-12 text-lg font-bold text-slate-900 focus:bg-white focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 focus:outline-none"
                  />
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-bold text-slate-400">
                    ft
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {LENGTH_PRESETS.map((len) => (
                    <button
                      key={len}
                      type="button"
                      onClick={() => setOneWayFeet(String(len))}
                      className="text-[11px] font-bold bg-slate-100 hover:bg-emerald-100 text-slate-600 hover:text-emerald-800 px-2 py-0.5 rounded-md transition-colors"
                    >
                      {len} ft
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <span className="block text-xs font-extrabold uppercase tracking-wider text-slate-700 mb-2">
                  Cable Routing Environment
                </span>
                <div className="grid grid-cols-1 gap-2">
                  <button
                    type="button"
                    onClick={() => setInEngineSpace(false)}
                    className={`py-2 px-3 rounded-xl text-xs font-bold border text-left transition-all ${
                      !inEngineSpace
                        ? 'bg-slate-900 text-emerald-400 border-slate-900'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-slate-400'
                    }`}
                  >
                    Outside Engine Bay (Living Area / Compartment)
                  </button>
                  <button
                    type="button"
                    onClick={() => setInEngineSpace(true)}
                    className={`py-2 px-3 rounded-xl text-xs font-bold border text-left transition-all ${
                      inEngineSpace
                        ? 'bg-slate-900 text-amber-400 border-slate-900'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-slate-400'
                    }`}
                  >
                    Engine Compartment (15% Heat Derate)
                  </button>
                </div>
              </div>
            </div>

            {/* Optional Inverter Size Override */}
            <div className="border-t border-slate-100 pt-5">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-extrabold uppercase tracking-wider text-slate-700">
                  Already Own an Inverter? (Size Wire & Fuse to It)
                </span>
                {overrideInverterW !== null && (
                  <button
                    type="button"
                    onClick={() => setOverrideInverterW(null)}
                    className="text-xs font-bold text-emerald-700 hover:underline"
                  >
                    Reset to Auto
                  </button>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                {INVERTER_SIZES.filter((s) => s >= 600).map((size) => {
                  const isActive =
                    overrideInverterW !== null
                      ? overrideInverterW === size
                      : results.autoInverterW === size;
                  return (
                    <button
                      key={size}
                      type="button"
                      onClick={() => setOverrideInverterW(size)}
                      className={`text-xs font-extrabold px-3 py-1.5 rounded-lg border transition-colors ${
                        isActive
                          ? 'bg-slate-900 text-emerald-400 border-slate-900'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-slate-400'
                      }`}
                    >
                      {size.toLocaleString()}W
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* RIGHT: LIVE RESULTS PANEL */}
          <div className="lg:col-span-5 bg-slate-900 text-white rounded-2xl p-6 space-y-5">
            <div>
              <span className="text-emerald-400 font-bold text-xs uppercase tracking-widest block mb-1">
                {overrideInverterW ? 'Selected Inverter' : 'Recommended Pure Sine Inverter'}
              </span>
              <div className="flex items-baseline gap-2">
                <span className="text-4xl sm:text-5xl font-black tracking-tight text-white">
                  {results.activeInverterW.toLocaleString()}
                </span>
                <span className="text-xl font-bold text-emerald-400">W</span>
                <span className="text-sm font-semibold text-slate-400">@ {voltage}V</span>
              </div>
              <p className="text-xs text-slate-400 mt-1">
                Min w/ 25% headroom: {results.minContinuousWithHeadroom.toLocaleString()}W (typ.
                2× surge ~{(results.activeInverterW * 2).toLocaleString()}W)
              </p>
            </div>

            {(results.exceedsContinuous || results.exceedsTypicalSurge) && (
              <div className="bg-amber-500/15 border border-amber-500/30 text-amber-200 text-xs font-bold px-3 py-2.5 rounded-lg">
                {results.exceedsContinuous
                  ? 'Warning: Your continuous load exceeds this inverter rating.'
                  : 'Warning: Peak surge exceeds 2× continuous rating—verify exact surge spec or add a soft starter.'}
              </div>
            )}

            {/* Key Wire & Fuse Specs */}
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-slate-800/80 rounded-xl p-4 border border-slate-700">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                  Copper Cable Size
                </span>
                <span className="text-lg sm:text-xl font-black text-emerald-400 leading-tight block">
                  {results.cableDisplayLabel}
                </span>
                <span className="text-[11px] text-slate-400 mt-1 block">
                  {results.cableDropPct > 0
                    ? `~${results.cableDropPct.toFixed(1)}% drop (${results.roundTripFt} ft loop)`
                    : '—'}
                </span>
              </div>

              <div className="bg-slate-800/80 rounded-xl p-4 border border-slate-700">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                  Main DC Fuse
                </span>
                <span className="text-lg sm:text-xl font-black text-amber-400 leading-tight block">
                  {results.fuseAmps}A
                </span>
                <span className="text-[11px] text-slate-400 mt-1 block">
                  Class T advised for LiFePO4
                </span>
              </div>
            </div>

            <div className="border-t border-slate-800 pt-4 space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-400">DC amps @ rated inverter load</span>
                <span className="font-bold text-white">~{Math.round(results.ratedDcAmps)} A</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">DC amps @ your stated load</span>
                <span className="font-bold text-slate-300">
                  ~{Math.round(results.actualLoadDcAmps)} A
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Voltage drop target</span>
                <span className="font-bold text-emerald-400">≤ 3.0% (75°C copper)</span>
              </div>
            </div>

            {results.needsVoltageUpgrade && (
              <div className="bg-emerald-500/15 border border-emerald-500/30 text-emerald-200 text-xs font-semibold px-3 py-2.5 rounded-lg">
                Tip: Stepping from 12V up to a <strong>24V</strong> or <strong>48V</strong> bank
                cuts DC amperage by 50%–75%, letting you use thinner, cooler copper cables.
              </div>
            )}

            <button
              type="button"
              onClick={handleCopySummary}
              className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-sm py-2.5 px-4 rounded-xl transition-colors"
            >
              {copied ? 'Copied Inverter Spec!' : 'Copy My Inverter & Wire Spec'}
            </button>

            <p className="text-[11px] text-slate-400 leading-relaxed">
              Reference estimate using 105°C-rated AWG copper (non-bundled), 85% inverter
              efficiency, and a 125% fuse factor. Always verify final cable gauge, fuse type, and
              torque against your inverter manual and applicable electrical codes.
            </p>
          </div>
        </div>
      </div>

      {/* DYNAMIC HARDWARE RECOMMENDATIONS */}
      <section className="bg-white rounded-2xl p-6 sm:p-8 shadow-sm border border-slate-200">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-6 pb-4 border-b border-slate-100">
          <div>
            <span className="text-emerald-600 font-bold text-xs uppercase tracking-widest block mb-1">
              Matched to Your {results.activeInverterW.toLocaleString()}W @ {voltage}V Setup
            </span>
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
              Recommended Inverter & Safety Wiring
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