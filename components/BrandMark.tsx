import type { CardType } from "@/types/payment";

interface Props {
  brand: CardType;
  size?: "sm" | "md" | "lg";
}

const sizeMap = {
  sm: { w: 36, h: 12 },
  md: { w: 56, h: 18 },
  lg: { w: 84, h: 26 },
} as const;

export function BrandMark({ brand, size = "md" }: Props) {
  const { w, h } = sizeMap[size];
  const common = "select-none";

  if (brand === "visa") {
    return (
      <svg
        viewBox="0 0 80 28"
        width={w}
        height={h}
        aria-label="Visa"
        className={common}
      >
        <text
          x="0"
          y="22"
          fill="currentColor"
          fontFamily="var(--font-display), Georgia, serif"
          fontStyle="italic"
          fontWeight="800"
          fontSize="26"
          letterSpacing="-0.04em"
        >
          VISA
        </text>
      </svg>
    );
  }

  if (brand === "mastercard") {
    return (
      <svg
        viewBox="0 0 64 40"
        width={w}
        height={h}
        aria-label="Mastercard"
        className={common}
      >
        <circle cx="22" cy="20" r="16" fill="#eb001b" opacity="0.95" />
        <circle cx="42" cy="20" r="16" fill="#f79e1b" opacity="0.95" />
        <path
          d="M32 8.5a16 16 0 0 1 0 23"
          fill="none"
          stroke="#ff5f00"
          strokeOpacity="0.85"
          strokeWidth="0"
        />
        <path
          d="M32 8.5a16 16 0 0 0 0 23 16 16 0 0 0 0-23z"
          fill="#ff5f00"
        />
      </svg>
    );
  }

  if (brand === "amex") {
    return (
      <svg
        viewBox="0 0 80 28"
        width={w}
        height={h}
        aria-label="American Express"
        className={common}
      >
        <rect width="80" height="28" rx="3" fill="#1a6dbe" />
        <text
          x="40"
          y="14"
          textAnchor="middle"
          fill="white"
          fontFamily="var(--font-sans), system-ui"
          fontWeight="800"
          fontSize="9"
          letterSpacing="0.12em"
        >
          AMERICAN
        </text>
        <text
          x="40"
          y="23"
          textAnchor="middle"
          fill="white"
          fontFamily="var(--font-sans), system-ui"
          fontWeight="800"
          fontSize="9"
          letterSpacing="0.12em"
        >
          EXPRESS
        </text>
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 56 18"
      width={w}
      height={h}
      aria-label="Card"
      className={common}
    >
      <rect
        x="0.5"
        y="0.5"
        width="55"
        height="17"
        rx="2.5"
        fill="none"
        stroke="currentColor"
        strokeOpacity="0.4"
      />
      <circle cx="14" cy="9" r="3.5" fill="currentColor" fillOpacity="0.3" />
      <circle cx="20" cy="9" r="3.5" fill="currentColor" fillOpacity="0.3" />
    </svg>
  );
}
