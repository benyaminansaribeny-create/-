interface BrandLogoProps {
  variant?: 'header' | 'footer';
}

export default function BrandLogo({ variant = 'header' }: BrandLogoProps) {
  const isHeader = variant === 'header';

  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap select-none">
      {/* نشان مینیمال: ترازوی ظریف و مونوگرام درهم‌تنیده «هـ» و «ح» */}
      <svg
        viewBox="0 0 36 36"
        className="h-8 w-8 shrink-0"
        fill="none"
        aria-hidden="true"
      >
        <rect
          x="1.5"
          y="1.5"
          width="33"
          height="33"
          rx="9"
          stroke="#C9A96E"
          strokeWidth="1.4"
          fill={isHeader ? 'rgba(201, 169, 110, 0.1)' : 'rgba(27, 42, 74, 0.04)'}
        />
        {/* شاهین ترازوی ظریف در بالا */}
        <path
          d="M11 10.5H25M18 7.5V12.5"
          stroke="#C9A96E"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
        <path
          d="M11 10.5L9.2 14H12.8L11 10.5ZM25 10.5L23.2 14H26.8L25 10.5Z"
          stroke="#C9A96E"
          strokeWidth="1.15"
          strokeLinejoin="round"
        />
        {/* مونوگرام هندسی درهم‌تنیده هـ و ح */}
        <path
          d="M11.5 20.5H18.5C19.8 20.5 20.5 21.3 19.6 22.4L15.8 26.5C14.8 27.6 16 28.5 18 28.5H24.5"
          stroke={isHeader ? '#FFFFFF' : 'currentColor'}
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle
          cx="14.2"
          cy="23.5"
          r="2.3"
          stroke="#C9A96E"
          strokeWidth="1.45"
        />
      </svg>

      <span
        className={`font-bold tracking-[0.4px] ${
          isHeader
            ? 'text-base text-white sm:text-lg'
            : 'text-sm text-[#1B2A4A] dark:text-[#C9A96E]'
        }`}
      >
        همراه حقوق
      </span>
    </span>
  );
}
