interface BrandLogoProps {
  variant?: 'dark' | 'light';
  showDescriptor?: boolean;
  descriptorText?: string;
  showSlogan?: boolean;
  compact?: boolean;
}

export default function BrandLogo({
  variant = 'dark',
  showDescriptor = false,
  descriptorText = 'RV Power • Solar • Off-Grid Living',
  showSlogan = false,
  compact = false,
}: BrandLogoProps) {
  const isDark = variant === 'dark';

  return (
    <div className="inline-flex flex-col">
      <div className="inline-flex items-center gap-2.5">
        <svg
          width={compact ? 30 : 36}
          height={compact ? 20 : 24}
          viewBox="0 0 36 24"
          fill="none"
          aria-hidden="true"
          className="flex-shrink-0"
        >
          {/* Outer Battery Body */}
          <rect
            x="2"
            y="3"
            width="26"
            height="18"
            rx="4"
            stroke="#F4C452"
            strokeWidth="2.4"
          />
          {/* Subtle Diagonal Solar Green Fill */}
          <path
            d="M5.6 5.8h8.9L10.3 18.2H5.6a1.4 1.4 0 0 1-1.4-1.4V7.2a1.4 1.4 0 0 1 1.4-1.4Z"
            fill="#19825B"
          />
          {/* Center Energy Yellow Bolt */}
          <path
            d="M18.6 6.2 13.8 12.6h3.5l-1.3 5.2 4.9-6.6h-3.6l1.3-5Z"
            fill="#F4C452"
          />
          {/* Positive Terminal Cap */}
          <rect x="29.4" y="8" width="3.8" height="8" rx="1.5" fill="#F4C452" />
        </svg>

        <span
          className={`font-extrabold tracking-tight leading-none ${
            compact ? 'text-xl' : 'text-xl sm:text-2xl'
          } ${isDark ? 'text-white' : 'text-[#102C34]'}`}
          style={{ fontFamily: 'var(--font-heading), Montserrat, sans-serif' }}
        >
          Trendi
          <span className={isDark ? 'text-[#F4C452]' : 'text-[#19825B]'}>
            facts
          </span>
        </span>
      </div>

      {showDescriptor && (
        <span
          className={`text-[11px] font-semibold tracking-wide mt-1.5 ${
            isDark ? 'text-[#F4F1E9]/80' : 'text-[#102C34]/70'
          }`}
        >
          {descriptorText}
        </span>
      )}

      {showSlogan && (
        <span
          className={`text-xs mt-2.5 pt-2.5 border-t ${
            isDark
              ? 'text-[#F4F1E9]/75 border-[#19825B]/50'
              : 'text-[#102C34]/70 border-[#102C34]/15'
          }`}
        >
          Power smarter. Travel further.
        </span>
      )}
    </div>
  );
}