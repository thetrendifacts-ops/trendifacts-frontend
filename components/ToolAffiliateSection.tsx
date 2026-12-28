import Link from 'next/link';

export interface ResolvedAffiliateItem {
  id: string;
  title: string;
  badge: string;
  reason: string;
  url: string;
  cta: string;
  imageUrl?: string;
}

interface ToolAffiliateSectionProps {
  eyebrow: string;
  heading: string;
  items: ResolvedAffiliateItem[];
}

export default function ToolAffiliateSection({
  eyebrow,
  heading,
  items,
}: ToolAffiliateSectionProps) {
  if (!items || items.length === 0) return null;

  return (
    <section className="bg-white rounded-2xl p-6 sm:p-8 shadow-sm border border-slate-200">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-6 pb-4 border-b border-slate-100">
        <div>
          <span className="text-emerald-600 font-bold text-xs uppercase tracking-widest block mb-1">
            {eyebrow}
          </span>
          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
            {heading}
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
        {items.map((item) => (
          <div
            key={item.id}
            className="flex flex-col justify-between bg-slate-50 rounded-xl p-5 border border-slate-200"
          >
            <div>
              {item.imageUrl && (
                <div className="w-full h-44 bg-white rounded-lg border border-slate-200 p-3 mb-4 flex items-center justify-center overflow-hidden">
                  <img
                    src={item.imageUrl}
                    alt={item.title}
                    referrerPolicy="no-referrer"
                    className="max-h-full max-w-full object-contain"
                  />
                </div>
              )}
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
              rel="noopener noreferrer sponsored"
              className="w-full bg-amber-400 hover:bg-amber-500 text-slate-900 font-extrabold py-3 px-4 rounded-xl text-center text-sm transition-colors shadow-sm"
            >
              {item.cta} →
            </a>
          </div>
        ))}
      </div>
    </section>
  );
}