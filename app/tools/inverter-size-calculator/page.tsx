import type { Metadata } from 'next';
import Link from 'next/link';
import InverterSizeCalculator from '@/components/InverterSizeCalculator';
import AdSlot from '@/components/AdSlot';
import { getToolAffiliates } from '@/lib/tool-affiliates-server';

export const revalidate = 60;

export const metadata: Metadata = {
  title: 'RV Inverter, Wire Gauge & Fuse Size Calculator | Trendifacts',
  description:
    'Size your RV pure sine wave inverter, DC battery cable gauge (AWG), and main Class T fuse for 12V, 24V, and 48V banks with 3% voltage drop and heat derating.',
  alternates: {
    canonical: 'https://trendifacts.com/tools/inverter-size-calculator',
  },
  openGraph: {
    title: 'RV Inverter, Wire Gauge & Fuse Size Calculator | Trendifacts',
    description:
      'Calculate pure sine inverter watts, DC current draw, AWG copper battery cables, and fuse sizing for RVs and camper vans.',
    url: 'https://trendifacts.com/tools/inverter-size-calculator',
    siteName: 'Trendifacts',
    type: 'website',
  },
};

export default async function InverterSizeCalculatorPage() {
  const affiliateConfig = await getToolAffiliates();

  const schemaData = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: 'Trendifacts RV Inverter & Wire Size Calculator',
    url: 'https://trendifacts.com/tools/inverter-size-calculator',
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
            RV Inverter & Wire Size Calculator
          </h1>
          <p className="text-slate-300 text-base sm:text-lg max-w-2xl">
            Size your pure sine wave inverter, AWG copper battery cables, and main DC fuse together
            so high-amp loads stay cool and below 3% voltage drop.
          </p>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-4 mt-8 space-y-12">
        <InverterSizeCalculator affiliateConfig={affiliateConfig} />

        <div className="border-y border-slate-200 py-6">
          <AdSlot format="horizontal" responsive="true" />
        </div>

        <article className="bg-white rounded-2xl p-6 sm:p-10 shadow-sm border border-slate-200 space-y-8 text-slate-700 leading-relaxed">
          <section>
            <h2 className="text-2xl font-extrabold text-slate-900 mb-3">
              Why Battery Cables Are Sized to the Inverter, Not Just Today's Load
            </h2>
            <p className="mb-4">
              Your main DC fuse protects the <strong>wire</strong>, not the appliance. Even if you
              only plan to run a 900W coffee maker today, someone may later plug a 1,500W space
              heater into a 2,000W inverter. Sizing your fuse and copper cable to the inverter's
              full continuous rating helps prevent nuisance trips and overheated lugs.
            </p>
            <div className="bg-slate-900 text-emerald-400 font-mono text-sm sm:text-base p-4 rounded-xl overflow-x-auto">
              Max DC Amps = Inverter Continuous Watts ÷ (Battery Voltage × 0.85 Efficiency)
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-extrabold text-slate-900 mb-3">
              Quick Reference: Common RV Inverter Wiring (5 ft One-Way, Outside Engine Bay)
            </h2>
            <p className="text-sm text-slate-600 mb-3">
              Values below are reference baselines for 105°C-rated unbundled AWG copper at 85%
              inverter efficiency and a 125% fuse factor; longer runs, engine-bay routing, or
              bundled harnesses typically require thicker wire or parallel runs.
            </p>
            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full text-left text-sm border-collapse">
                <thead className="bg-slate-900 text-white">
                  <tr>
                    <th className="px-4 py-3 font-bold">Inverter & Bank</th>
                    <th className="px-4 py-3 font-bold">Est. Full-Load DC</th>
                    <th className="px-4 py-3 font-bold">Typical Fuse</th>
                    <th className="px-4 py-3 font-bold">Suggested Copper Cable</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  <tr>
                    <td className="px-4 py-3 font-semibold text-slate-900">1,000W @ 12V</td>
                    <td className="px-4 py-3">~98 A</td>
                    <td className="px-4 py-3">125 A</td>
                    <td className="px-4 py-3 font-bold text-emerald-700">4 AWG – 2 AWG</td>
                  </tr>
                  <tr className="bg-slate-50">
                    <td className="px-4 py-3 font-semibold text-slate-900">2,000W @ 12V</td>
                    <td className="px-4 py-3">~196 A</td>
                    <td className="px-4 py-3">250 A</td>
                    <td className="px-4 py-3 font-bold text-emerald-700">1/0 AWG – 2/0 AWG</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3 font-semibold text-slate-900">3,000W @ 12V</td>
                    <td className="px-4 py-3">~294 A</td>
                    <td className="px-4 py-3">400 A Class T</td>
                    <td className="px-4 py-3 font-bold text-emerald-700">4/0 AWG</td>
                  </tr>
                  <tr className="bg-slate-50">
                    <td className="px-4 py-3 font-semibold text-slate-900">3,000W @ 24V</td>
                    <td className="px-4 py-3">~147 A</td>
                    <td className="px-4 py-3">200 A Class T</td>
                    <td className="px-4 py-3 font-bold text-emerald-700">2 AWG – 1/0 AWG</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3 font-semibold text-slate-900">3,000W @ 48V</td>
                    <td className="px-4 py-3">~74 A</td>
                    <td className="px-4 py-3">100 A Class T</td>
                    <td className="px-4 py-3 font-bold text-emerald-700">6 AWG – 4 AWG</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-extrabold text-slate-900 mb-3">
              Critical RV Wiring Safety Checks
            </h2>
            <ul className="list-disc pl-6 space-y-2">
              <li>
                <strong>Use AWG copper rather than undersized SAE or CCA:</strong> Automotive SAE
                sizes and copper-clad aluminum carry less current and run hotter than pure copper AWG
                cables.
              </li>
              <li>
                <strong>Mount the main fuse close to the positive post:</strong> Placing the Class T
                (or manufacturer-specified) fuse as close as practical to the battery minimizes
                unfused positive wire length.
              </li>
              <li>
                <strong>Double-check low-voltage cutoff surge:</strong> Some 12V inverters pull
                higher amps near 10.5V–11V battery cutoff—cross-check your inverter's
                installation manual before crimping lugs.
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-extrabold text-slate-900 mb-3">
              Related RV Power Tools & Guides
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
                  href="/best-alternator-chargers-dc-to-dc-chargers-van-rv"
                  className="text-emerald-700 font-bold hover:underline"
                >
                  Best Alternator & DC-to-DC Chargers for Vans & RVs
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