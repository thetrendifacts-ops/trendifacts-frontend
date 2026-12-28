import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Free RV Power & Solar Calculators | Trendifacts Tools',
  description:
    'Five free, spec-verified RV electrical calculators for battery capacity (Ah/Wh), AC runtime, solar & alternator recharge speed, daily load budgeting, and inverter/wire sizing.',
  alternates: {
    canonical: 'https://trendifacts.com/tools',
  },
};

const LIVE_TOOLS = [
  {
    title: 'RV Battery Capacity Calculator',
    href: '/tools/rv-battery-calculator',
    badge: 'Battery Sizing',
    description:
      'Estimate required Amp-hours (Ah) and Watt-hours (Wh) for 12V, 24V, and 48V AGM or LiFePO4 battery banks with 1-click RV appliance presets.',
  },
  {
    title: 'RV Air Conditioner Power Calculator',
    href: '/tools/rv-ac-power-calculator',
    badge: 'AC Runtime',
    description:
      'Calculate real runtime, compressor duty cycle draw, startup surge watts, and overnight battery sizing for 13,500 BTU and 15,000 BTU RV roof ACs.',
  },
  {
    title: 'RV Solar Panel & Alternator Recharge Calculator',
    href: '/tools/rv-solar-charging-calculator',
    badge: 'Charging Speed',
    description:
      'Compare how fast solar panels (0.75 real-world factor) vs. a 12V socket, 30A/50A DC-to-DC charger, or 800W alternator charger refill your RV bank.',
  },
  {
    title: 'RV Daily Watt-Hour Load Builder',
    href: '/tools/rv-power-usage-calculator',
    badge: 'Load Budget',
    description:
      'Add up your 12V fridge, Starlink, CPAP, lights, laptop, and AC draw to build a complete 24-hour energy budget, battery size, and solar array.',
  },
  {
    title: 'RV Inverter & Wire Size Calculator',
    href: '/tools/inverter-size-calculator',
    badge: 'Wiring & Safety',
    description:
      'Size your pure sine wave inverter, AWG copper battery cables (3% voltage drop), and main Class T fuse safely for 12V, 24V, and 48V banks.',
  },
];

const RELATED_GUIDES = [
  {
    title: '2,000Wh Power Station for a 13,500 BTU RV AC: Real Runtime',
    href: '/2000wh-power-station-13500-btu-ac',
  },
  {
    title: '12V Fridge on a Car Battery: Hours-to-Dead Chart & Setup',
    href: '/how-long-can-12v-fridge-run-on-car-battery',
  },
  {
    title: 'DC-to-DC Alternator Charger vs. 12V Car Socket: Recharge Math',
    href: '/dc-to-dc-alternator-charger-vs-car-charging-power-station',
  },
  {
    title: 'RV Chassis Battery vs. House Battery: Why One Dies First',
    href: '/rv-chassis-battery-vs-house-battery',
  },
];

export default function ToolsHubPage() {
  return (
    <main className="min-h-screen bg-[#f8fafc] font-sans pb-20">
      <header className="bg-slate-900 py-14 px-4 border-t-4 border-emerald-500">
        <div className="max-w-6xl mx-auto">
          <span className="text-emerald-400 font-bold tracking-widest uppercase text-xs block mb-2">
            5 Free Off-Grid Utilities
          </span>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-white mb-4">
            RV Power & Solar Calculators
          </h1>
          <p className="text-slate-300 text-lg max-w-2xl">
            No sign-ups or guesswork. Use these spec-verified calculators to size RV battery banks,
            roof AC setups, solar arrays, alternator chargers, inverters, and DC cables accurately.
          </p>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 mt-10 space-y-12">
        {/* All 5 Live Calculators */}
        <section>
          <h2 className="text-2xl font-black text-slate-900 uppercase tracking-tight border-b-4 border-emerald-500 pb-2 mb-6">
            All Free Calculators
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {LIVE_TOOLS.map((tool) => (
              <Link
                key={tool.href}
                href={tool.href}
                className="group bg-white rounded-2xl p-6 shadow-sm hover:shadow-lg border-2 border-emerald-500/25 hover:border-emerald-500 transition-all flex flex-col justify-between"
              >
                <div>
                  <span className="inline-block bg-emerald-100 text-emerald-800 font-extrabold text-[11px] uppercase tracking-wider px-2.5 py-1 rounded-md mb-3">
                    {tool.badge}
                  </span>
                  <h3 className="text-xl font-extrabold text-slate-900 group-hover:text-emerald-700 mb-2">
                    {tool.title}
                  </h3>
                  <p className="text-slate-600 text-sm leading-relaxed mb-6">
                    {tool.description}
                  </p>
                </div>
                <span className="inline-flex items-center font-extrabold text-sm text-emerald-600 group-hover:translate-x-1 transition-transform">
                  Open Calculator →
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* Deep-Dive Math Guides */}
        <section className="bg-white rounded-2xl p-6 sm:p-8 shadow-sm border border-slate-200">
          <h2 className="text-xl font-black text-slate-900 uppercase tracking-tight mb-4">
            Deep-Dive RV Power Guides
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {RELATED_GUIDES.map((guide) => (
              <Link
                key={guide.href}
                href={guide.href}
                className="flex items-center justify-between gap-3 p-4 rounded-xl bg-slate-50 hover:bg-emerald-50 border border-slate-200 hover:border-emerald-300 transition-colors"
              >
                <span className="text-sm font-bold text-slate-900">{guide.title}</span>
                <span className="text-emerald-600 font-black flex-shrink-0">→</span>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}