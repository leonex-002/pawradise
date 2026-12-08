import { az } from "@/lib/i18n";

export function FooterSleeper() {
  return (
    <div
      className="pointer-events-none relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8"
      aria-hidden="true"
    >
      <div className="flex items-end justify-end pr-4 sm:pr-10 -mb-[1px]">
        <div className="flex items-end gap-3">
          <span className="mb-3 hidden rounded-full bg-[var(--primary-soft)] px-3 py-1 text-[11px] font-medium text-[var(--primary)] sm:inline-block">
            {az.footer.sleeperCaption}
          </span>
          <svg
            width="138"
            height="62"
            viewBox="0 0 138 62"
            fill="none"
            className="block"
          >
            {/* Yuxuda sakit nəfəs alan pişik silueti (S10) */}
            <g className="paw-sleeper-body">
              {/* Bükülü bədən */}
              <path
                d="M18 62 C18 32, 46 22, 74 26 C96 29, 114 40, 116 62 Z"
                fill="var(--primary)"
              />
              {/* Yumru baş */}
              <circle cx="44" cy="40" r="17" fill="var(--primary)" />
              {/* Qulaqlar */}
              <path d="M30 30 L32 16 L42 25 Z" fill="var(--primary)" />
              <path d="M58 30 L56 16 L46 25 Z" fill="var(--primary)" />
              {/* Yumulu gözlər */}
              <path
                d="M36 41 Q39 44 42 41"
                stroke="var(--bg)"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
              <path
                d="M46 41 Q49 44 52 41"
                stroke="var(--bg)"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
              {/* İsti narıncı quyruq */}
              <path
                d="M108 56 C122 56, 130 48, 126 39 C123 32, 114 34, 110 40"
                stroke="var(--accent)"
                strokeWidth="7"
                strokeLinecap="round"
                fill="none"
              />
            </g>
            {/* Kiçik Zzz yuxu işarələri */}
            <text
              x="66"
              y="18"
              fill="var(--accent)"
              fontSize="11"
              fontWeight="700"
              opacity="0.8"
            >
              z
            </text>
            <text
              x="76"
              y="12"
              fill="var(--accent)"
              fontSize="13"
              fontWeight="700"
              opacity="0.6"
            >
              z
            </text>
          </svg>
        </div>
      </div>
    </div>
  );
}
