import type { Metadata } from 'next';
import Link from 'next/link';
import RvAcPowerCalculator from '@/components/RvAcPowerCalculator';
import AdSlot from '@/components/AdSlot';
import { getToolAffiliates } from '@/lib/tool-affiliates-server';

export const revalidate = 60;

export const metadata: Metadata = {
  title: 'RV Air Conditioner Power & Runtime Calculator | Trendifacts',
  description:
    'Calculate how long a portable power station or RV battery bank can run a 13,500 BTU or 15,000 BTU RV air conditioner, including startup surge and soft starter math.',
  alternates: {
    canonical: 'https://trendifacts.com/tools/rv-ac-power-calculator',
  },
  openGraph: {
    title: 'RV Air Conditioner Power & Runtime Calculator | Trendifacts',
    description:
      'Estimate real RV AC runtime, compressor duty cycle draw, startup surge watts, and overnight battery sizing.',
    url: 'https://trendifacts.com/tools/rv-ac-power-calculator',
    siteName: 'Trendifacts',
    type: 'website',
  },
};

export default async function RvAcPowerCalculatorPage() {
  const affiliateConfig = await getToolAffiliates();

  const schemaData = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: 'Trendifacts RV Air Conditioner Power Calculator',
    url: 'https://trendifacts.com/tools/rv-ac-power-calculator',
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
            RV Air Conditioner Power Calculator
          </h1>
          <p className="text-slate-300 text-base sm:text-lg max-w-2xl">
            Check how long your battery bank or portable power station will actually run a 13,500
            BTU or 15,000 BTU roof AC—and whether you need a soft starter to clear startup surge.
          </p>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-4 mt-8 space-y-12">
        <RvAcPowerCalculator affiliateConfig={affiliateConfig} />

        <div className="border-y border-slate-200 py-6">
          <AdSlot format="horizontal" responsive="true" />
        </div>

        <article className="bg-white rounded-2xl p-6 sm:p-10 shadow-sm border border-slate-200 space-y-8 text-slate-700 leading-relaxed">
          <section>
            <h2 className="text-2xl font-extrabold text-slate-900 mb-3">
              Why RV Air Conditioners Drain Batteries Faster Than Expected
            </h2>
            <p className="mb-4">
              Two factors catch most boondockers off guard: <strong>locked-rotor startup surge</strong>{' '}
              and <strong>inverter conversion loss</strong>. A standard 13,500 BTU roof AC typically
              pulls around 1,400W–1,600W while running, but can spike above 3,000W for a fraction of
              a second when the compressor kicks on. Meanwhile, converting DC battery power to 120V
              AC usually leaves about 85% of your rated watt-hours usable.
            </p>
            <div className="bg-slate-900 text-emerald-400 font-mono text-sm sm:text-base p-4 rounded-xl overflow-x-auto">
              Est. Runtime (hrs) = (Battery Wh × 0.85) ÷ [(AC Watts × Duty Cycle) + (180W Fan × (1 - Duty Cycle))]
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-extrabold text-slate-900 mb-3">
              Related RV Power Tools & Guides
            </h2>
            <ul className="list-disc pl-6 space-y-2">
              <li>
                <Link
                  href="/2000wh-power-station-13500-btu-ac"
                  className="text-emerald-700 font-bold hover:underline"
                >
                  2,000Wh Power Station for a 13,500 BTU RV AC: Real Runtime Breakdown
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
                  href="/dc-to-dc-alternator-charger-vs-car-charging-power-station"
                  className="text-emerald-700 font-bold hover:underline"
                >
                  DC-to-DC Alternator Charger vs. 12V Car Socket: Recharge Speed Math
                </Link>
              </li>
            </ul>
          </section>
        </article>
      </div>
    </main>
  );
}