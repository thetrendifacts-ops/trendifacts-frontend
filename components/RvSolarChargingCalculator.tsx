'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';

type ChargerId = 'socket' | 'dc30' | 'dc50' | 'alt800';

interface ChargerOption {
  id: ChargerId;
  label: string;
  shortLabel: string;
  netWatts: number;
  hint: string;
  bestFor: string;
}

const CHARGER_OPTIONS: ChargerOption[] = [
  {
    id: 'socket',
    label: '12V Car Socket',
    shortLabel: '12V Socket',
    netWatts: 85,
    hint: '~85W net',
    bestFor: 'Emergency top-ups only',
  },
  {
    id: 'dc30',
    label: '30A DC-to-DC',
    shortLabel: '30A DC-to-DC',
    netWatts: 385,
    hint: '~385W net',
    bestFor: 'Small alternators & AGM/LiFePO4 banks',
  },
  {
    id: 'dc50',
    label: '50A DC-to-DC',
    shortLabel: '50A DC-to-DC',
    netWatts: 625,
    hint: '~625W net',
    bestFor: 'Hardwired RV & camper van house banks',
  },
  {
    id: 'alt800',
    label: '800W Alternator Charger',
    shortLabel: '800W Charger',
    netWatts: 720,
    hint: '~720W net',
    bestFor: 'High-capacity portable power stations',
  },
];

const BATTERY_PRESETS = [1024, 2048, 3600, 5120];
const RECHARGE_PCT_PRESETS = [25, 50, 80, 100];
const SOLAR_WATT_PRESETS = [100, 200, 300, 400, 600];
const SUN_HOUR_PRESETS = [
  { hours: 2.5, label: '2.5h (Overcast)' },
  { hours: 4, label: '4h (Spring/Fall)' },
  { hours: 5, label: '5h (Sunny)' },
  { hours: 6.5, label: '6.5h (Desert)' },
];
const DRIVE_HOUR_PRESETS = [1, 2, 3, 4];

const SOLAR_DERATING_FACTOR = 0.75; // Real-world losses: angle, heat, shading, MPPT conversion
const SOCKET_BASELINE_WATTS = 85;

// Replace Amazon search URLs below with your exact Amazon Associates (?tag=...) or direct brand affiliate links
function getDynamicChargingRecommendations(
  chargerId: ChargerId,
  solarWatts: number
) {
  const items = [];

  if (chargerId === 'socket' || chargerId === 'alt800') {
    items.push({
      title: 'EcoFlow 800W Alternator Charger',
      badge:
        chargerId === 'socket' ? 'Up to ~8x Faster Than 12V Socket' : 'Top Portable Station Pick',
      reason:
        'Connects directly to your vehicle starter battery/alternator to push up to ~720W net into compatible portable power stations while driving—turning an ~11.8 hr 12V socket top-up into roughly 1.4 hrs per 1,000Wh.',
      url: 'https://www.amazon.com/s?k=EcoFlow+800W+Alternator+Charger',
      cta: 'Check 800W Charger Price',
    });
  } else if (chargerId === 'dc30') {
    items.push({
      title: 'Victron Orion-Tr Smart 12/12-30A DC-to-DC Charger',
      badge: 'Best 30A Hardwired Charger',
      reason:
        'Isolated Bluetooth-monitored DC-to-DC charger engineered to protect smart alternators while safely charging 12V AGM or LiFePO4 house battery banks.',
      url: 'https://www.amazon.com/s?k=Victron+Orion-Tr+Smart+12+30A+DC+to+DC',
      cta: 'Check 30A Charger Price',
    });
  } else {
    items.push({
      title: 'Renogy DCC50S 12V 50A DC-to-DC + MPPT Charger',
      badge: 'Best 50A Dual Solar + Alternator',
      reason:
        'Combines alternator charging and built-in MPPT solar regulation in one unit, simplifying RV and van electrical installs while adding ~1,000Wh in roughly 1.6 hrs of driving.',
      url: 'https://www.amazon.com/s?k=Renogy+DCC50S+50A+DC+to+DC+MPPT',
      cta: 'Check 50A Charger Price',
    });
  }

  if (solarWatts <= 250) {
    items.push({
      title: '200W Portable Folding Solar Panel',
      badge: 'Matched to Compact Arrays',
      reason:
        'Generates roughly 750Wh/day across 5 peak sun hours (at a 0.75 real-world factor)—enough to offset most 12V cooler or CPAP overnight draws.',
      url: 'https://www.amazon.com/s?k=200W+portable+folding+solar+panel+RV',
      cta: 'Check 200W Panel Price',
    });
  } else {
    items.push({
      title: '400W Portable / Rigid RV Solar Panel Kit',
      badge: 'Matched to High-Demand Setups',
      reason:
        'Yields about 1,500Wh/day over 5 peak sun hours (0.75 factor), giving boondockers steady daytime recovery for 12V fridges, Starlink, and multi-day power banks.',
      url: 'https://www.amazon.com/s?k=400W+solar+panel+kit+RV+camping',
      cta: 'Check 400W Solar Kit Price',
    });
  }

  return items;
}

export default function RvSolarChargingCalculator() {
  const [batteryWh, setBatteryWh] = useState<string>('2048');
  const [rechargePct, setRechargePct] = useState<number>(50);
  const [solarWatts, setSolarWatts] = useState<string>('400');
  const [sunHours, setSunHours] = useState<string>('5');
  const [chargerId, setChargerId] = useState<ChargerId>('alt800');
  const [driveHours, setDriveHours] = useState<string>('2');
  const [copied, setCopied] = useState(false);

  const activeCharger =
    CHARGER_OPTIONS.find((opt) => opt.id === chargerId) || CHARGER_OPTIONS[3];

  const results = useMemo(() => {
    const cap = Math.max(0, parseFloat(batteryWh) || 0);
    const neededWh = Math.round(cap * (rechargePct / 100));

    const panelW = Math.max(0, parseFloat(solarWatts) || 0);
    const sunHrs = Math.max(0, parseFloat(sunHours) || 0);
    const driveHrs = Math.max(0, parseFloat(driveHours) || 0);

    const effectiveSolarWatts = panelW * SOLAR_DERATING_FACTOR;
    const solarDailyWh = effectiveSolarWatts * sunHrs;
    const solarDays =
      neededWh > 0 && solarDailyWh > 0 ? neededWh / solarDailyWh : null;
    const solarPeakHours =
      neededWh > 0 && effectiveSolarWatts > 0
        ? neededWh / effectiveSolarWatts
        : null;

    const altDailyWh = activeCharger.netWatts * driveHrs;
    const altTotalDriveHours =
      neededWh > 0 && activeCharger.netWatts > 0
        ? neededWh / activeCharger.netWatts
        : null;
    const socketBaselineHours =
      neededWh > 0 ? neededWh / SOCKET_BASELINE_WATTS : 0;

    const combinedDailyWh = solarDailyWh + altDailyWh;
    const combinedDays =
      neededWh > 0 && combinedDailyWh > 0 ? neededWh / combinedDailyWh : null;

    const solarSharePct =
      neededWh > 0 ? Math.min(100, (solarDailyWh / neededWh) * 100) : 0;
    const altSharePct =
      neededWh > 0
        ? Math.min(100 - solarSharePct, (altDailyWh / neededWh) * 100)
        : 0;
    const dayOneRefillPct =
      neededWh > 0 ? Math.min(100, (combinedDailyWh / neededWh) * 100) : 0;

    return {
      cap,
      neededWh,
      panelW,
      sunHrs,
      driveHrs,
      effectiveSolarWatts,
      solarDailyWh,
      solarDays,
      solarPeakHours,
      altDailyWh,
      altTotalDriveHours,
      socketBaselineHours,
      combinedDailyWh,
      combinedDays,
      solarSharePct,
      altSharePct,
      dayOneRefillPct,
      speedupVsSocket: activeCharger.netWatts / SOCKET_BASELINE_WATTS,
    };
  }, [batteryWh, rechargePct, solarWatts, sunHours, driveHours, activeCharger]);

  const recommendations = useMemo(
    () => getDynamicChargingRecommendations(chargerId, results.panelW),
    [chargerId, results.panelW]
  );

  const handleCopySummary = async () => {
    const solarLine =
      results.solarDailyWh > 0
        ? `${results.panelW}W solar @ ${results.sunHrs}h sun (0.75 factor) = ~${Math.round(results.solarDailyWh).toLocaleString()} Wh/day (${results.solarDays ? `${results.solarDays.toFixed(1)} days` : '—'} solo)`
        : 'No solar array entered';

    const altLine = `${activeCharger.label} (~${activeCharger.netWatts}W net) × ${results.driveHrs}h/day = ~${Math.round(results.altDailyWh).toLocaleString()} Wh/day (${results.altTotalDriveHours ? `${results.altTotalDriveHours.toFixed(1)}h drive` : '—'} to refill solo)`;

    const comboLine = results.combinedDays
      ? results.combinedDailyWh >= results.neededWh
        ? `Combined daily recovery: ~${Math.round(results.combinedDailyWh).toLocaleString()} Wh/day (full refill in 1 day)`
        : `Combined daily recovery: ~${Math.round(results.combinedDailyWh).toLocaleString()} Wh/day (~${results.combinedDays.toFixed(1)} days to refill)`
      : 'Combined daily recovery: 0 Wh/day';

    const summary = [
      `RV Solar & Alternator Recharge Plan (trendifacts.com/tools/rv-solar-charging-calculator)`,
      `• Target Recharge: ${results.neededWh.toLocaleString()} Wh (${rechargePct}% of ${results.cap.toLocaleString()} Wh bank)`,
      `• Solar: ${solarLine}`,
      `• Alternator: ${altLine}`,
      `• ${comboLine}`,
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
        {/* Top Target Energy Bar */}
        <div className="bg-slate-50 border-b border-slate-200 px-5 sm:px-8 py-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-extrabold uppercase tracking-wider text-slate-500 mr-1">
                Quick Bank Size:
              </span>
              {BATTERY_PRESETS.map((cap) => (
                <button
                  key={cap}
                  type="button"
                  onClick={() => setBatteryWh(String(cap))}
                  className={`text-xs font-bold px-3 py-1.5 rounded-full border transition-colors ${
                    parseFloat(batteryWh) === cap
                      ? 'bg-slate-900 text-emerald-400 border-slate-900'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-emerald-400 hover:text-emerald-800'
                  }`}
                >
                  {cap.toLocaleString()}Wh
                </button>
              ))}
            </div>
            <div className="text-xs font-extrabold text-slate-700 bg-emerald-100 text-emerald-900 px-3 py-1.5 rounded-full">
              Target to Add: {results.neededWh.toLocaleString()} Wh
            </div>
          </div>
        </div>

        <div className="p-5 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* LEFT: INPUT CONTROLS */}
          <div className="lg:col-span-7 space-y-6">
            {/* 1. Battery Bank & % to Refill */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="solar-battery-wh"
                  className="block text-xs font-extrabold uppercase tracking-wider text-slate-700 mb-2"
                >
                  Battery / Power Station Size
                </label>
                <div className="relative">
                  <input
                    id="solar-battery-wh"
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
              </div>

              <div>
                <span className="block text-xs font-extrabold uppercase tracking-wider text-slate-700 mb-2">
                  How Much to Refill (%)
                </span>
                <div className="grid grid-cols-4 gap-2 h-[52px]">
                  {RECHARGE_PCT_PRESETS.map((pct) => (
                    <button
                      key={pct}
                      type="button"
                      onClick={() => setRechargePct(pct)}
                      className={`rounded-xl font-extrabold text-sm border transition-all ${
                        rechargePct === pct
                          ? 'bg-slate-900 text-emerald-400 border-slate-900 shadow-sm'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-slate-400'
                      }`}
                    >
                      {pct}%
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* 2. Solar Input Section */}
            <div className="border-t border-slate-100 pt-5 space-y-4">
              <h2 className="text-xs font-black uppercase tracking-widest text-emerald-700">
                Solar Array Settings (0.75 Real-World Factor)
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="solar-watts"
                    className="block text-xs font-extrabold uppercase tracking-wider text-slate-700 mb-2"
                  >
                    Total Solar Panels (Watts)
                  </label>
                  <div className="relative">
                    <input
                      id="solar-watts"
                      type="number"
                      min="0"
                      step="50"
                      value={solarWatts}
                      onChange={(e) => setSolarWatts(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-3 pr-12 text-lg font-bold text-slate-900 focus:bg-white focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 focus:outline-none"
                    />
                    <span className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-bold text-slate-400">
                      W
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {SOLAR_WATT_PRESETS.map((w) => (
                      <button
                        key={w}
                        type="button"
                        onClick={() => setSolarWatts(String(w))}
                        className="text-[11px] font-bold bg-slate-100 hover:bg-emerald-100 text-slate-600 hover:text-emerald-800 px-2 py-0.5 rounded-md transition-colors"
                      >
                        {w}W
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="sun-hours"
                    className="block text-xs font-extrabold uppercase tracking-wider text-slate-700 mb-2"
                  >
                    Peak Sun Hours / Day
                  </label>
                  <div className="relative">
                    <input
                      id="sun-hours"
                      type="number"
                      min="0"
                      max="10"
                      step="0.5"
                      value={sunHours}
                      onChange={(e) => setSunHours(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-3 pr-14 text-lg font-bold text-slate-900 focus:bg-white focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 focus:outline-none"
                    />
                    <span className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-bold text-slate-400">
                      hrs
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {SUN_HOUR_PRESETS.map((preset) => (
                      <button
                        key={preset.hours}
                        type="button"
                        onClick={() => setSunHours(String(preset.hours))}
                        className="text-[11px] font-bold bg-slate-100 hover:bg-emerald-100 text-slate-600 hover:text-emerald-800 px-2 py-0.5 rounded-md transition-colors"
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* 3. Alternator / Driving Section */}
            <div className="border-t border-slate-100 pt-5 space-y-4">
              <h2 className="text-xs font-black uppercase tracking-widest text-amber-600">
                Alternator & Driving Charge Settings
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {CHARGER_OPTIONS.map((option) => (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => setChargerId(option.id)}
                    className={`py-2.5 px-2.5 rounded-xl border text-center transition-all ${
                      chargerId === option.id
                        ? 'bg-slate-900 text-white border-slate-900 shadow-sm'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-slate-400'
                    }`}
                  >
                    <div
                      className={`text-xs font-black leading-tight ${
                        chargerId === option.id ? 'text-emerald-400' : 'text-slate-900'
                      }`}
                    >
                      {option.shortLabel}
                    </div>
                    <div
                      className={`text-[10px] font-semibold mt-1 ${
                        chargerId === option.id ? 'text-slate-300' : 'text-slate-500'
                      }`}
                    >
                      {option.hint}
                    </div>
                  </button>
                ))}
              </div>

              <div>
                <label
                  htmlFor="drive-hours"
                  className="block text-xs font-extrabold uppercase tracking-wider text-slate-700 mb-2"
                >
                  Daily Driving Time (Hours / Day)
                </label>
                <div className="flex flex-wrap items-center gap-3">
                  <div className="relative w-36">
                    <input
                      id="drive-hours"
                      type="number"
                      min="0"
                      max="16"
                      step="0.5"
                      value={driveHours}
                      onChange={(e) => setDriveHours(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-2.5 pr-12 text-base font-bold text-slate-900 focus:bg-white focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 focus:outline-none"
                    />
                    <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">
                      hrs
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {DRIVE_HOUR_PRESETS.map((h) => (
                      <button
                        key={h}
                        type="button"
                        onClick={() => setDriveHours(String(h))}
                        className={`text-xs font-bold px-3 py-2 rounded-lg border transition-colors ${
                          parseFloat(driveHours) === h
                            ? 'bg-slate-900 text-amber-400 border-slate-900'
                            : 'bg-slate-100 text-slate-600 border-transparent hover:bg-amber-100 hover:text-amber-900'
                        }`}
                      >
                        {h}h/day
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT: LIVE COMPARISON RESULTS PANEL */}
          <div className="lg:col-span-5 bg-slate-900 text-white rounded-2xl p-6 flex flex-col justify-between h-full">
            <div className="space-y-5">
              <div>
                <span className="text-emerald-400 font-bold text-xs uppercase tracking-widest block mb-1">
                  Combined Daily Recovery (Solar + Drive)
                </span>
                <div className="flex items-baseline gap-2">
                  <span className="text-4xl sm:text-5xl font-black tracking-tight text-white">
                    {Math.round(results.combinedDailyWh).toLocaleString()}
                  </span>
                  <span className="text-lg font-bold text-emerald-400">Wh / day</span>
                </div>
                <p className="text-xs text-slate-300 mt-1">
                  {results.combinedDailyWh >= results.neededWh && results.neededWh > 0 ? (
                    <>
                      Covers 100% of your{' '}
                      <strong className="text-emerald-400">
                        {results.neededWh.toLocaleString()} Wh
                      </strong>{' '}
                      target in a single day!
                    </>
                  ) : results.combinedDays ? (
                    <>
                      Refills your{' '}
                      <strong>{results.neededWh.toLocaleString()} Wh</strong> target in{' '}
                      <strong className="text-emerald-400">
                        ~{results.combinedDays.toFixed(1)} days
                      </strong>{' '}
                      ({Math.round(results.dayOneRefillPct)}% on Day 1)
                    </>
                  ) : (
                    'Enter solar watts or driving hours to estimate recharge time.'
                  )}
                </p>
              </div>

              {/* Stacked Day-1 Recovery Bar */}
              <div>
                <div className="w-full h-3.5 bg-slate-800 rounded-full overflow-hidden flex">
                  <div
                    className="h-full bg-emerald-400 transition-all duration-300"
                    style={{ width: `${results.solarSharePct}%` }}
                    title="Solar contribution"
                  />
                  <div
                    className="h-full bg-amber-400 transition-all duration-300"
                    style={{ width: `${results.altSharePct}%` }}
                    title="Alternator contribution"
                  />
                </div>
                <div className="flex items-center justify-between text-[11px] font-semibold mt-2 text-slate-400">
                  <span className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 inline-block" />
                    Solar: {Math.round(results.solarDailyWh).toLocaleString()} Wh/day
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-400 inline-block" />
                    Drive: {Math.round(results.altDailyWh).toLocaleString()} Wh/day
                  </span>
                </div>
              </div>

              {/* Side-by-Side Solo Breakdown */}
              <div className="border-t border-slate-800 pt-4 space-y-3 text-sm">
                <div className="flex justify-between items-start gap-2">
                  <div>
                    <span className="text-slate-300 font-bold block">Solar Only</span>
                    <span className="text-[11px] text-slate-400">
                      ~{Math.round(results.effectiveSolarWatts)}W real-world output
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="font-extrabold text-emerald-400 block">
                      {results.solarDays ? `~${results.solarDays.toFixed(1)} days` : '—'}
                    </span>
                    <span className="text-[11px] text-slate-400">
                      {results.solarPeakHours
                        ? `~${results.solarPeakHours.toFixed(1)} peak sun hrs`
                        : '0W entered'}
                    </span>
                  </div>
                </div>

                <div className="flex justify-between items-start gap-2 border-t border-slate-800/70 pt-3">
                  <div>
                    <span className="text-slate-300 font-bold block">
                      {activeCharger.shortLabel} Only
                    </span>
                    <span className="text-[11px] text-slate-400">
                      ~{activeCharger.netWatts}W net while driving
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="font-extrabold text-amber-400 block">
                      {results.altTotalDriveHours
                        ? `~${results.altTotalDriveHours.toFixed(1)} hrs drive`
                        : '—'}
                    </span>
                    <span className="text-[11px] text-slate-400">
                      vs. ~{results.socketBaselineHours.toFixed(1)} hrs on 12V socket
                    </span>
                  </div>
                </div>

                {chargerId !== 'socket' && (
                  <div className="bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-bold px-3 py-2 rounded-lg">
                    {activeCharger.shortLabel} recharges roughly{' '}
                    {results.speedupVsSocket.toFixed(1)}x faster than a standard 12V car socket.
                  </div>
                )}
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-slate-800 space-y-3">
              <button
                type="button"
                onClick={handleCopySummary}
                className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-sm py-2.5 px-4 rounded-xl transition-colors"
              >
                {copied ? 'Copied Recharge Plan!' : 'Copy My Recharge Plan to Share'}
              </button>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                Uses a 0.75 solar derating factor (heat, tilt, MPPT/wire losses) and approximate
                net DC-to-DC outputs. Cold weather, smart alternator voltage drop, and partial
                shade typically reduce real-world recharge speed.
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
              Matched to Your {results.panelW}W Solar + {activeCharger.shortLabel} Plan
            </span>
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
              Recommended Charging Hardware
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