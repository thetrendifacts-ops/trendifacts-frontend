import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Free RV Power & Solar Calculators | Trendifacts Tools',
  description:
    'Free, spec-verified RV electrical calculators for battery capacity (Ah/Wh), AC runtime, solar panel sizing, alternator recharge times, and inverter sizing.',
  alternates: {
    canonical: 'https://trendifacts.com/tools',
  },
};

const LIVE_TOOLS = [
  {
    title: 'RV Battery Capacity Calculator',
    href: '/tools/rv-battery-calculator',
    badge: 'Live Tool',
    description:
      'Estimate required Amp-hours (Ah) and Watt-hours (Wh) for 12V, 24V, and 48V AGM or LiFePO4 battery banks with 1-click RV appliance presets.',
  },
  {
    title: 'RV Air Conditioner Power Calculator',
    href: '/tools/rv-ac-power-calculator',
    badge: 'Live Tool',
    description:
      'Calculate real runtime, compressor duty cycle draw, startup surge watts, and overnight battery sizing for 13,500 BTU and 15,000 BTU RV roof ACs.',
  },
  {
    title: 'RV Solar Panel & Alternator Recharge Calculator',
    href: '/tools/rv-solar-charging-calculator',
    badge: 'Live Tool',
    description:
      'Compare how fast solar panels (0.75 real-world factor) vs. a 12V socket, 30A/50A DC-to-DC charger, or 800W alternator charger refill your RV bank.',
  },
];

const UPCOMING_TOOLS = [
  {
    title: 'RV Daily Watt-Hour Load Builder',
    description:
      'Add up your 12V fridge, Starlink, CPAP, furnace, and laptop usage to build a complete 24-hour boondocking energy budget.',
    relatedGuide: '/run-cpap-and-fridge-on-one-power-station',
    relatedLabel: 'Read Multi-Load Sizing Guide',
  },
  {
    title: 'RV Inverter & Wire Size Calculator',
    description:
      'Size your pure sine wave inverter, DC cable gauge, and main fuse safely based on peak wattage and battery voltage.',
    relatedGuide: '/best-alternator-chargers-dc-to-dc-chargers-van-rv',
    relatedLabel: 'Read RV Wiring & Charger Guide',
  },
];

export default function ToolsHubPage() {
  return (
    <main className="min-h-screen bg-[#f8fafc] font-sans pb-20">
      <header className="bg-slate-900 py-14 px-4 border-t-4 border-emerald-500">
        <div className="max-w-6xl mx-auto">
          <span className="text-emerald-400 font-bold tracking-widest uppercase text-xs block mb-2">
            Free Off-Grid Utilities
          </span>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-white mb-4">
            RV Power & Solar Calculators
          </h1>
          <p className="text-slate-300 text-lg max-w-2xl">
            No sign-ups or guesswork. Use these spec-verified calculators to size RV battery banks,
            solar arrays, alternator chargers, and portable power stations accurately.
          </p>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 mt-10 space-y-12">
        {/* Live Calculators */}
        <section>
          <h2 className="text-2xl font-black text-slate-900 uppercase tracking-tight border-b-4 border-emerald-500 pb-2 mb-6">
            Available Now
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {LIVE_TOOLS.map((tool) => (
              <Link
                key={tool.href}
                href={tool.href}
                className="group bg-white rounded-2xl p-6 shadow-sm hover:shadow-lg border-2 border-emerald-500/30 hover:border-emerald-500 transition-all flex flex-col justify-between"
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

        {/* Next Tools on Roadmap */}
        <section>
          <h2 className="text-2xl font-black text-slate-900 uppercase tracking-tight border-b-4 border-slate-900 pb-2 mb-6">
            Coming Next (With Live Math Guides)
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {UPCOMING_TOOLS.map((tool) => (
              <div
                key={tool.title}
                className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 flex flex-col justify-between"
              >
                <div>
                  <span className="inline-block bg-slate-100 text-slate-600 font-bold text-[11px] uppercase tracking-wider px-2.5 py-1 rounded-md mb-3">
                    In Development
                  </span>
                  <h3 className="text-xl font-extrabold text-slate-900 mb-2">
                    {tool.title}
                  </h3>
                  <p className="text-slate-600 text-sm leading-relaxed mb-4">
                    {tool.description}
                  </p>
                </div>
                <Link
                  href={tool.relatedGuide}
                  className="text-sm font-bold text-emerald-700 hover:underline"
                >
                  {tool.relatedLabel} →
                </Link>
              </div>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}