import type { Metadata } from 'next';
import Link from 'next/link';
import RvSolarChargingCalculator from '@/components/RvSolarChargingCalculator';
import AdSlot from '@/components/AdSlot';
import { getToolAffiliates } from '@/lib/tool-affiliates-server';

export const revalidate = 60;

export const metadata: Metadata = {
  title: 'RV Solar Panel & Alternator Recharge Calculator | Trendifacts',
  description:
    'Compare real-world RV solar panel harvest (0.75 factor) against 12V socket, 30A/50A DC-to-DC, and 800W alternator chargers to see exact battery refill times.',
  alternates: {
    canonical: 'https://trendifacts.com/tools/rv-solar-charging-calculator',
  },
  openGraph: {
    title: 'RV Solar Panel & Alternator Recharge Calculator | Trendifacts',
    description:
      'Estimate how fast portable solar panels and DC-to-DC alternator chargers recharge your RV battery or portable power station.',
    url: 'https://trendifacts.com/tools/rv-solar-charging-calculator',
    siteName: 'Trendifacts',
    type: 'website',
  },
};

export default async function RvSolarChargingCalculatorPage() {
  const affiliateConfig = await getToolAffiliates();

  const schemaData = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: 'Trendifacts RV Solar Panel & Alternator Recharge Calculator',
    url: 'https://trendifacts.com/tools/rv-solar-charging-calculator',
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

      <header className="bg-slate-900 py-12 px-4 border-t-4 border-emerald-500">
        <div className="max-w-5xl mx-auto">
          <Link
            href="/tools"
            className="text-emerald-400 hover:text-emerald-300 text-xs font-bold uppercase tracking-widest inline-block mb-3"
          >
            ← All RV Power Tools
          </Link>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-white tracking-tight mb-3">
            RV Solar Panel & Alternator Recharge Calculator
          </h1>
          <p className="text-slate-300 text-base sm:text-lg max-w-2xl">
            See how quickly your solar panels, a 30A/50A DC-to-DC charger, or an 800W alternator
            charger will actually refill your RV battery bank—alone or combined.
          </p>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-4 mt-8 space-y-12">
        <RvSolarChargingCalculator affiliateConfig={affiliateConfig} />

        <div className="border-y border-slate-200 py-6">
          <AdSlot format="horizontal" responsive="true" />
        </div>

        <article className="bg-white rounded-2xl p-6 sm:p-10 shadow-sm border border-slate-200 space-y-8 text-slate-700 leading-relaxed">
          <section>
            <h2 className="text-2xl font-extrabold text-slate-900 mb-3">
              The 0.75 Solar Rule: Why Rated Watts Rarely Match Real Output
            </h2>
            <p className="mb-4">
              A 200W portable solar panel rarely delivers 200W continuously in the field. Heat
              buildup on the cells, non-ideal sun angles, partial haze, cable drop, and MPPT
              conversion efficiency usually trim real-world output by roughly 20% to 30%. Multiplying
              by a <strong>0.75 factor</strong> gives a much more realistic daily budget for RV and
              boondocking trips.
            </p>
            <div className="bg-slate-900 text-emerald-400 font-mono text-sm sm:text-base p-4 rounded-xl overflow-x-auto">
              Real Daily Solar (Wh) = Panel Watts × Peak Sun Hours × 0.75
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-extrabold text-slate-900 mb-3">
              Quick Reference: Solar Daily Harvest (5 Peak Sun Hours)
            </h2>
            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full text-left text-sm border-collapse">
                <thead className="bg-slate-900 text-white">
                  <tr>
                    <th className="px-4 py-3 font-bold">Solar Array</th>
                    <th className="px-4 py-3 font-bold">Typical Real Output</th>
                    <th className="px-4 py-3 font-bold">Daily Harvest (5h Sun)</th>
                    <th className="px-4 py-3 font-bold">Best RV Match</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  <tr>
                    <td className="px-4 py-3 font-semibold text-slate-900">100W</td>
                    <td className="px-4 py-3">~75W avg</td>
                    <td className="px-4 py-3 font-bold text-emerald-700">~375 Wh/day</td>
                    <td className="px-4 py-3">Phones, lights, Starlink Mini bursts</td>
                  </tr>
                  <tr className="bg-slate-50">
                    <td className="px-4 py-3 font-semibold text-slate-900">200W</td>
                    <td className="px-4 py-3">~150W avg</td>
                    <td className="px-4 py-3 font-bold text-emerald-700">~750 Wh/day</td>
                    <td className="px-4 py-3">CPAP + light electronics or part-time fridge</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3 font-semibold text-slate-900">300W</td>
                    <td className="px-4 py-3">~225W avg</td>
                    <td className="px-4 py-3 font-bold text-emerald-700">~1,125 Wh/day</td>
                    <td className="px-4 py-3">Full-time 12V compressor fridge + devices</td>
                  </tr>
                  <tr className="bg-slate-50">
                    <td className="px-4 py-3 font-semibold text-slate-900">400W</td>
                    <td className="px-4 py-3">~300W avg</td>
                    <td className="px-4 py-3 font-bold text-emerald-700">~1,500 Wh/day</td>
                    <td className="px-4 py-3">12V fridge + Starlink + CPAP + laptops</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3 font-semibold text-slate-900">600W</td>
                    <td className="px-4 py-3">~450W avg</td>
                    <td className="px-4 py-3 font-bold text-emerald-700">~2,250 Wh/day</td>
                    <td className="px-4 py-3">Extended boondocking & 2kWh–3kWh banks</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-extrabold text-slate-900 mb-3">
              Driving Recharge Speed: Time to Add 1,000Wh
            </h2>
            <p className="mb-4">
              Times vary by alternator temperature, smart alternator voltage behavior, and battery
              state of charge, but these typical ranges show why upgrading beyond a dashboard 12V
              socket changes multi-day travel.
            </p>
            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full text-left text-sm border-collapse">
                <thead className="bg-slate-900 text-white">
                  <tr>
                    <th className="px-4 py-3 font-bold">Charging Source</th>
                    <th className="px-4 py-3 font-bold">Typical Net Rate</th>
                    <th className="px-4 py-3 font-bold">Drive Time for 1,000Wh</th>
                    <th className="px-4 py-3 font-bold">Setup Type</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  <tr>
                    <td className="px-4 py-3 font-semibold text-slate-900">12V Car Socket</td>
                    <td className="px-4 py-3">~85W</td>
                    <td className="px-4 py-3 font-bold text-amber-700">~11.8 hrs</td>
                    <td className="px-4 py-3">Plug-in cigarette lighter cable</td>
                  </tr>
                  <tr className="bg-slate-50">
                    <td className="px-4 py-3 font-semibold text-slate-900">30A DC-to-DC Charger</td>
                    <td className="px-4 py-3">~385W</td>
                    <td className="px-4 py-3 font-bold text-emerald-700">~2.6 hrs</td>
                    <td className="px-4 py-3">Hardwired 12V house battery bank</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3 font-semibold text-slate-900">50A DC-to-DC Charger</td>
                    <td className="px-4 py-3">~625W</td>
                    <td className="px-4 py-3 font-bold text-emerald-700">~1.6 hrs</td>
                    <td className="px-4 py-3">Hardwired house bank (heavier gauge cable)</td>
                  </tr>
                  <tr className="bg-slate-50">
                    <td className="px-4 py-3 font-semibold text-slate-900">800W Alternator Charger</td>
                    <td className="px-4 py-3">~720W</td>
                    <td className="px-4 py-3 font-bold text-emerald-700">~1.4 hrs</td>
                    <td className="px-4 py-3">Direct starter battery to power station</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="text-xs text-slate-500 mt-3">
              Match DC-to-DC cable gauge, inline source fuses, and chassis ground points to the
              charger manufacturer's installation manual, and avoid charging LiFePO4 batteries
              below 32°F unless your unit includes low-temperature protection.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-extrabold text-slate-900 mb-3">
              Related RV Power Tools & Guides
            </h2>
            <ul className="list-disc pl-6 space-y-2">
              <li>
                <Link
                  href="/dc-to-dc-alternator-charger-vs-car-charging-power-station"
                  className="text-emerald-700 font-bold hover:underline"
                >
                  DC-to-DC Alternator Charger vs. 12V Car Socket: Recharge Speed Math
                </Link>
              </li>
              <li>
                <Link
                  href="/best-alternator-chargers-dc-to-dc-chargers-van-rv"
                  className="text-emerald-700 font-bold hover:underline"
                >
                  Best Alternator & DC-to-DC Chargers for Vans & RVs
                </Link>
              </li>
              <li>
                <Link
                  href="/portable-solar-panels-camping"
                  className="text-emerald-700 font-bold hover:underline"
                >
                  Portable Solar Panels for Camping: Real Daily Wattage Guide
                </Link>
              </li>
              <li>
                <Link
                  href="/tools/rv-battery-calculator"
                  className="text-emerald-700 font-bold hover:underline"
                >
                  RV Battery Capacity Calculator (Ah & Wh Sizing)
                </Link>
              </li>
              <li>
                <Link
                  href="/tools/rv-ac-power-calculator"
                  className="text-emerald-700 font-bold hover:underline"
                >
                  RV Air Conditioner Power & Runtime Calculator
                </Link>
              </li>
            </ul>
          </section>
        </article>
      </div>
    </main>
  );
}