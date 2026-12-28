import type { Metadata } from 'next';
import Link from 'next/link';
import RvPowerUsageCalculator from '@/components/RvPowerUsageCalculator';
import AdSlot from '@/components/AdSlot';
import { getToolAffiliates } from '@/lib/tool-affiliates-server';

export const revalidate = 60;

export const metadata: Metadata = {
  title: 'RV Daily Electricity Usage & Load Calculator | Trendifacts',
  description:
    'Add up your 12V fridge, Starlink, CPAP, lights, laptop, and AC draw to build a complete 24-hour RV boondocking power budget, battery bank size, and solar array.',
  alternates: {
    canonical: 'https://trendifacts.com/tools/rv-power-usage-calculator',
  },
  openGraph: {
    title: 'RV Daily Electricity Usage & Load Calculator | Trendifacts',
    description:
      'Interactive RV watt-hour load builder to calculate daily energy use, battery Amp-hours, and recommended solar wattage.',
    url: 'https://trendifacts.com/tools/rv-power-usage-calculator',
    siteName: 'Trendifacts',
    type: 'website',
  },
};

export default async function RvPowerUsageCalculatorPage() {
  const affiliateConfig = await getToolAffiliates();

  const schemaData = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: 'Trendifacts RV Daily Watt-Hour Load Builder',
    url: 'https://trendifacts.com/tools/rv-power-usage-calculator',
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
        <div className="max-w-6xl mx-auto">
          <Link
            href="/tools"
            className="text-emerald-400 hover:text-emerald-300 text-xs font-bold uppercase tracking-widest inline-block mb-3"
          >
            ← All RV Power Tools
          </Link>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-white tracking-tight mb-3">
            RV Daily Watt-Hour Load Builder
          </h1>
          <p className="text-slate-300 text-base sm:text-lg max-w-2xl">
            Build your full 24-hour boondocking energy budget across DC and AC appliances to size
            your battery bank and solar panels in one pass.
          </p>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 mt-8 space-y-12">
        <RvPowerUsageCalculator affiliateConfig={affiliateConfig} />

        <div className="border-y border-slate-200 py-6">
          <AdSlot format="horizontal" responsive="true" />
        </div>

        <article className="bg-white rounded-2xl p-6 sm:p-10 shadow-sm border border-slate-200 space-y-8 text-slate-700 leading-relaxed">
          <section>
            <h2 className="text-2xl font-extrabold text-slate-900 mb-3">
              Why DC Appliances Stretch Your RV Battery Further Than AC
            </h2>
            <p className="mb-4">
              Every time you power a 120V AC plug inside an RV off-grid, your inverter converts DC
              battery energy to AC—typically losing <strong>8% to 15%</strong> as heat, plus any
              continuous idle draw while the inverter sits turned on. Running items like a 12V
              compressor fridge, Starlink Mini on a DC adapter, or a CPAP machine on its dedicated
              DC cord skips that conversion step and usually cuts overnight drain noticeably.
            </p>
            <div className="bg-slate-900 text-emerald-400 font-mono text-sm sm:text-base p-4 rounded-xl overflow-x-auto">
              Daily Wh = (DC Load Wh ÷ 0.95) + (AC Load Wh ÷ 0.90)
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-extrabold text-slate-900 mb-3">
              Three Quick Tips for Accurate Boondocking Budgets
            </h2>
            <ul className="list-disc pl-6 space-y-2">
              <li>
                <strong>Use average duty-cycle watts for cycling gear:</strong> Fridges and RV air
                conditioners do not draw peak wattage every second. Enter average hourly watts
                rather than nameplate maximums so you do not massively oversize your battery bank.
              </li>
              <li>
                <strong>Add a cloudy-day buffer:</strong> Choosing <strong>2 days without sun</strong>{' '}
                gives you margin for tree shade, storms, or moving camp later in the day.
              </li>
              <li>
                <strong>Protect medical gear first:</strong> If you sleep with a CPAP, turn off the
                heated humidifier/hose if possible or budget a separate reserve bank before factoring
                in kitchen gadgets.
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
                  href="/run-cpap-and-fridge-on-one-power-station"
                  className="text-emerald-700 font-bold hover:underline"
                >
                  Run a CPAP and Fridge on One Power Station: Real 24-Hour Math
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
                  href="/tools/rv-solar-charging-calculator"
                  className="text-emerald-700 font-bold hover:underline"
                >
                  RV Solar Panel & Alternator Recharge Calculator
                </Link>
              </li>
              <li>
                <Link
                  href="/tools/inverter-size-calculator"
                  className="text-emerald-700 font-bold hover:underline"
                >
                  RV Inverter & Wire Size Calculator
                </Link>
              </li>
            </ul>
          </section>
        </article>
      </div>
    </main>
  );
}