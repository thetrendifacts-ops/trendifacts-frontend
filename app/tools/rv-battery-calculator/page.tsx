import type { Metadata } from 'next';
import Link from 'next/link';
import RvBatteryCalculator from '@/components/RvBatteryCalculator';
import AdSlot from '@/components/AdSlot';
import { getToolAffiliates } from '@/lib/tool-affiliates-server';

export const revalidate = 60;

export const metadata: Metadata = {
  title: 'RV Battery Capacity Calculator (Ah & Wh Sizing) | Trendifacts',
  description:
    'Free RV battery capacity calculator to estimate required Amp-hours (Ah) and Watt-hours (Wh) for 12V, 24V, and 48V AGM or LiFePO4 off-grid systems.',
  alternates: {
    canonical: 'https://trendifacts.com/tools/rv-battery-calculator',
  },
  openGraph: {
    title: 'RV Battery Capacity Calculator (Ah & Wh Sizing) | Trendifacts',
    description:
      'Calculate exact RV battery Ah and Wh capacity for 12V fridges, CPAP machines, Starlink, and boondocking loads.',
    url: 'https://trendifacts.com/tools/rv-battery-calculator',
    siteName: 'Trendifacts',
    type: 'website',
  },
};

export default async function RvBatteryCalculatorPage() {
  const affiliateConfig = await getToolAffiliates();

  const schemaData = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: 'Trendifacts RV Battery Capacity Calculator',
    url: 'https://trendifacts.com/tools/rv-battery-calculator',
    applicationCategory: 'UtilitiesApplication',
    operatingSystem: 'All',
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
    },
  };

  return (
    <main className="min-h-screen bg-[#f8fafc] font-sans pb-20">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schemaData) }}
      />

      {/* Dark Tool Header */}
      <header className="bg-slate-900 py-12 px-4 border-t-4 border-emerald-500">
        <div className="max-w-5xl mx-auto">
          <Link
            href="/tools"
            className="text-emerald-400 hover:text-emerald-300 text-xs font-bold uppercase tracking-widest inline-block mb-3"
          >
            ← All RV Power Tools
          </Link>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-white tracking-tight mb-3">
            RV Battery Capacity Calculator
          </h1>
          <p className="text-slate-300 text-base sm:text-lg max-w-2xl">
            Estimate the exact battery bank size (in Amp-hours and Watt-hours) needed to run your
            RV or camper loads off-grid without draining your bank too low.
          </p>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-4 mt-8 space-y-12">
        <RvBatteryCalculator affiliateConfig={affiliateConfig} />

        <div className="border-y border-slate-200 py-6">
          <AdSlot format="horizontal" responsive="true" />
        </div>

        <article className="bg-white rounded-2xl p-6 sm:p-10 shadow-sm border border-slate-200 space-y-8 text-slate-700 leading-relaxed">
          <section>
            <h2 className="text-2xl font-extrabold text-slate-900 mb-3">
              How This RV Battery Sizing Formula Works
            </h2>
            <p className="mb-4">
              To avoid buying an undersized RV battery bank, you have to account for two real-world
              losses that spec sheets rarely highlight: <strong>conversion efficiency</strong>{' '}
              (inverter and wiring heat loss, modeled at 90% here) and{' '}
              <strong>Depth of Discharge (DoD)</strong>—the percentage of the battery you can safely
              use without shortening its lifespan.
            </p>
            <div className="bg-slate-900 text-emerald-400 font-mono text-sm sm:text-base p-4 rounded-xl overflow-x-auto">
              Required Ah = (Watts × Hours) ÷ (0.90 Efficiency × Usable DoD × Battery Voltage)
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-extrabold text-slate-900 mb-3">
              AGM (50%) vs. LiFePO4 (80%–90%) Usable Capacity
            </h2>
            <p className="mb-4">
              A 100Ah 12V lead-acid or AGM battery stores roughly 1,200Wh on paper, but draining it
              below 50% regularly causes permanent sulfation—leaving only about <strong>600Wh</strong>{' '}
              of usable power. A 100Ah 12V LiFePO4 lithium battery safely delivers{' '}
              <strong>80% to 90%</strong> of its rated capacity (~1,024Wh to 1,152Wh) while weighing
              roughly half as much.
            </p>

            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full text-left text-sm border-collapse">
                <thead className="bg-slate-900 text-white">
                  <tr>
                    <th className="px-4 py-3 font-bold">Common RV Load</th>
                    <th className="px-4 py-3 font-bold">Avg Draw</th>
                    <th className="px-4 py-3 font-bold">24-Hr Load (Wh)</th>
                    <th className="px-4 py-3 font-bold">Min 12V LiFePO4 (80% DoD)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  <tr>
                    <td className="px-4 py-3 font-semibold text-slate-900">12V Compressor Fridge</td>
                    <td className="px-4 py-3">45W avg</td>
                    <td className="px-4 py-3">1,080 Wh</td>
                    <td className="px-4 py-3 font-bold text-emerald-700">125 Ah</td>
                  </tr>
                  <tr className="bg-slate-50">
                    <td className="px-4 py-3 font-semibold text-slate-900">CPAP (8 hrs, no humidifier)</td>
                    <td className="px-4 py-3">40W avg</td>
                    <td className="px-4 py-3">320 Wh</td>
                    <td className="px-4 py-3 font-bold text-emerald-700">38 Ah</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3 font-semibold text-slate-900">Starlink Mini (8 hrs/day)</td>
                    <td className="px-4 py-3">35W avg</td>
                    <td className="px-4 py-3">280 Wh</td>
                    <td className="px-4 py-3 font-bold text-emerald-700">33 Ah</td>
                  </tr>
                  <tr className="bg-slate-50">
                    <td className="px-4 py-3 font-semibold text-slate-900">13,500 BTU RV AC (3 hrs)</td>
                    <td className="px-4 py-3">1,500W avg</td>
                    <td className="px-4 py-3">4,500 Wh</td>
                    <td className="px-4 py-3 font-bold text-emerald-700">521 Ah (24V/48V advised)</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-extrabold text-slate-900 mb-3">
              Related Deep-Dive RV Power Guides
            </h2>
            <ul className="list-disc pl-6 space-y-2">
              <li>
                <Link
                  href="/rv-chassis-battery-vs-house-battery"
                  className="text-emerald-700 font-bold hover:underline"
                >
                  RV Chassis Battery vs. House Battery: Why One Dies First
                </Link>
              </li>
              <li>
                <Link
                  href="/how-long-can-12v-fridge-run-on-car-battery"
                  className="text-emerald-700 font-bold hover:underline"
                >
                  12V Fridge on a Car Battery: Hours-to-Dead Chart & Setup
                </Link>
              </li>
              <li>
                <Link
                  href="/2000wh-power-station-13500-btu-ac"
                  className="text-emerald-700 font-bold hover:underline"
                >
                  2,000Wh Power Station for a 13,500 BTU RV AC: Real Runtime
                </Link>
              </li>
              <li>
                <Link
                  href="/dc-to-dc-alternator-charger-vs-car-charging-power-station"
                  className="text-emerald-700 font-bold hover:underline"
                >
                  DC-to-DC Alternator Charger vs. 12V Car Socket: Recharge Math
                </Link>
              </li>
            </ul>
          </section>
        </article>
      </div>
    </main>
  );
}