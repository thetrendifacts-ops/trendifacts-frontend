import Link from 'next/link';
import BrandLogo from '@/components/BrandLogo';

const TOOL_LINKS = [
  { label: 'All 5 RV Calculators', href: '/tools' },
  { label: 'RV Battery Capacity (Ah/Wh)', href: '/tools/rv-battery-calculator' },
  { label: 'RV AC Power & Runtime', href: '/tools/rv-ac-power-calculator' },
  { label: 'Solar & Alternator Charging', href: '/tools/rv-solar-charging-calculator' },
  { label: 'Daily Watt-Hour Load Builder', href: '/tools/rv-power-usage-calculator' },
  { label: 'Inverter & Wire Size', href: '/tools/inverter-size-calculator' },
];

const GUIDE_LINKS = [
  { label: 'RV Batteries & Electrical', href: '/category/rv-power' },
  { label: 'Solar & Alternator Charging', href: '/category/charging' },
  { label: 'Portable Power Stations', href: '/category/portable-power' },
  { label: 'Appliance Runtime & Sizing', href: '/category/runtime-sizing-guides' },
];

// Adjust policy/contact paths below if your existing routes use different slugs
// (for example, /privacy instead of /privacy-policy).
const SITE_LINKS = [
  { label: 'About & Methodology', href: '/about' },
  { label: 'Affiliate Disclosure', href: '/about#disclosure' },
  { label: 'Privacy Policy', href: '/privacy-policy' },
  { label: 'Contact', href: '/contact' },
];

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-[#0B2026] text-[#F4F1E9] border-t border-white/10">
      <div className="max-w-6xl mx-auto px-4 py-12 sm:py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand Column */}
          <div className="space-y-4">
            <Link href="/" className="inline-block focus:outline-none">
              <BrandLogo variant="dark" showDescriptor showSlogan />
            </Link>

            <p className="text-xs text-[#F4F1E9]/70 leading-relaxed max-w-xs">
              Practical RV electrical calculators and spec-based off-grid guides.
              Built on transparent efficiency assumptions for safer battery, solar,
              and wiring decisions.
            </p>

            <div className="flex items-center gap-2.5 pt-1">
              <a
                href="https://www.pinterest.com/trendifacts/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Trendifacts on Pinterest"
                className="inline-flex items-center gap-2 bg-white/10 hover:bg-[#19825B] border border-white/15 hover:border-[#19825B] text-[#F4F1E9] text-xs font-bold px-3 py-1.5 rounded-full transition-colors"
              >
                <span className="w-2 h-2 rounded-full bg-[#F4C452]" />
                Pinterest
              </a>
            </div>
          </div>

          {/* Calculators Column */}
          <div>
            <h3
              className="text-xs font-extrabold uppercase tracking-widest text-[#F4C452] mb-4"
              style={{ fontFamily: 'var(--font-heading), Montserrat, sans-serif' }}
            >
              Free Calculators
            </h3>
            <ul className="space-y-2.5">
              {TOOL_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-xs sm:text-[13px] text-[#F4F1E9]/80 hover:text-[#F4C452] transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Guides Column */}
          <div>
            <h3
              className="text-xs font-extrabold uppercase tracking-widest text-[#F4C452] mb-4"
              style={{ fontFamily: 'var(--font-heading), Montserrat, sans-serif' }}
            >
              RV Power Guides
            </h3>
            <ul className="space-y-2.5">
              {GUIDE_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-xs sm:text-[13px] text-[#F4F1E9]/80 hover:text-[#F4C452] transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Trust & Policies Column */}
          <div>
            <h3
              className="text-xs font-extrabold uppercase tracking-widest text-[#F4C452] mb-4"
              style={{ fontFamily: 'var(--font-heading), Montserrat, sans-serif' }}
            >
              About &amp; Standards
            </h3>
            <ul className="space-y-2.5">
              {SITE_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-xs sm:text-[13px] text-[#F4F1E9]/80 hover:text-[#F4C452] transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom Legal & Disclosure Bar */}
        <div className="mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-[11px] text-[#F4F1E9]/60">
          <p>&copy; {year} Trendifacts &ndash; RV Power &amp; Solar. All rights reserved.</p>
          <p className="sm:text-right max-w-xl leading-relaxed">
            Reference estimates only—always verify ratings in equipment manuals.
            Some links may earn an affiliate commission at no extra cost to you.
          </p>
        </div>
      </div>
    </footer>
  );
}