"use client";

import type { CardType } from "@/types/payment";
import { BrandMark } from "@/components/BrandMark";
import { maxCardLength } from "@/utils/cardFormat";

interface Props {
  cardNumber: string;
  cardholderName: string;
  expiry: string;
  brand: CardType;
}

function placeholderNumber(brand: CardType): string {
  return brand === "amex" ? "•••• •••••• •••••" : "•••• •••• •••• ••••";
}

function fillNumber(value: string, brand: CardType): string {
  const digits = value.replace(/\D/g, "");
  const limit = maxCardLength(brand);
  const padded = digits.padEnd(limit, "•");
  if (brand === "amex") {
    return `${padded.slice(0, 4)} ${padded.slice(4, 10)} ${padded.slice(10, 15)}`;
  }
  return padded.match(/.{1,4}/g)?.join(" ") ?? padded;
}

// The card preview is intentionally dark in BOTH themes — it's meant to look
// like a real plastic card sitting on the page. Cream-on-near-black is the
// reference. We use fixed cream colors instead of theme-adaptive tokens.
export function CardPreview({
  cardNumber,
  cardholderName,
  expiry,
  brand,
}: Props) {
  const displayNumber = cardNumber
    ? fillNumber(cardNumber, brand)
    : placeholderNumber(brand);

  return (
    <div
      aria-hidden="true"
      className="relative w-full max-w-[420px] aspect-[1.586/1] rounded-2xl card-face shadow-[0_30px_80px_-20px_rgba(0,0,0,0.55),0_8px_20px_-8px_rgba(232,169,59,0.18)] border border-white/5"
    >
      {/* Top row */}
      <div className="absolute inset-x-6 top-5 flex items-start justify-between">
        <div className="card-text">
          <div
            className="font-mono uppercase tracking-[0.18em] text-[10px] card-text-faint"
          >
            Auric
          </div>
          <div className="display-italic text-2xl leading-none mt-0.5 card-text">
            pay
          </div>
        </div>
        <div className="text-amber-soft">
          <BrandMark brand={brand} size="lg" />
        </div>
      </div>

      {/* Chip */}
      <div className="absolute left-6 top-[46%] -translate-y-1/2">
        <div
          className="h-9 w-12 rounded-md bg-gradient-to-br from-amber-soft via-amber to-amber-deep relative overflow-hidden"
          style={{
            boxShadow:
              "inset 0 1px 0 rgba(255,255,255,0.25), inset 0 -1px 0 rgba(0,0,0,0.25)",
          }}
        >
          <div className="absolute inset-0 grid grid-cols-3 gap-[1px] p-[3px] opacity-60">
            <span className="bg-black/30" />
            <span className="bg-black/30" />
            <span className="bg-black/30" />
            <span className="bg-black/30" />
            <span className="bg-black/30" />
            <span className="bg-black/30" />
          </div>
        </div>
      </div>

      {/* Card number */}
      <div className="absolute inset-x-6 bottom-[34%]">
        <div
          className="font-mono numeric text-[20px] sm:text-[22px] card-text tracking-[0.18em]"
          style={{ textShadow: "0 1px 0 rgba(0,0,0,0.5)" }}
        >
          {displayNumber}
        </div>
      </div>

      {/* Bottom row */}
      <div className="absolute inset-x-6 bottom-5 flex items-end justify-between gap-4">
        <div className="min-w-0 flex-1 pr-2">
          <div className="font-mono uppercase tracking-[0.18em] text-[10px] card-text-faint">
            Cardholder
          </div>
          <div className="mt-1 truncate uppercase tracking-wider text-[13px] font-medium card-text">
            {cardholderName || "YOUR NAME"}
          </div>
        </div>
        <div className="shrink-0">
          <div className="font-mono uppercase tracking-[0.18em] text-[10px] card-text-faint text-right">
            Expires
          </div>
          <div className="mt-1 font-mono numeric text-[14px] font-medium tracking-wider card-text">
            {expiry || "MM/YY"}
          </div>
        </div>
      </div>
    </div>
  );
}
