"use client";

import { useId } from "react";
import type { Currency } from "@/types/payment";
import { CURRENCIES, currencySymbol } from "@/utils/currency";

interface Props {
  amount: string;
  currency: Currency;
  error?: string;
  onAmount: (value: string) => void;
  onCurrency: (value: Currency) => void;
  onBlur?: () => void;
}

export function AmountField({
  amount,
  currency,
  error,
  onAmount,
  onCurrency,
  onBlur,
}: Props) {
  const inputId = useId();
  const errorId = `${inputId}-err`;

  return (
    <div className="rounded-2xl border border-line/60 bg-surface/40 p-5 sm:p-6 backdrop-blur-sm">
      <div className="flex items-center justify-between mb-4 gap-4">
        <label htmlFor={inputId} className="eyebrow">
          Amount
        </label>
        <div
          role="radiogroup"
          aria-label="Currency"
          className="flex items-center gap-1 p-1 rounded-full bg-surface-2/70 border border-line/60"
        >
          {CURRENCIES.map((c) => {
            const active = c.code === currency;
            return (
              <button
                key={c.code}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => onCurrency(c.code)}
                className={[
                  "focus-ring px-3 py-1 rounded-full text-[11px] tracking-[0.18em] font-mono uppercase transition-colors",
                  active
                    ? "bg-amber text-on-accent font-semibold"
                    : "text-ink-faint hover:text-ink-dim",
                ].join(" ")}
              >
                {c.code}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex items-baseline gap-3">
        <span
          aria-hidden="true"
          className="display-amount text-ink-dim text-[44px] sm:text-[56px]"
        >
          {currencySymbol(currency)}
        </span>
        <input
          id={inputId}
          inputMode="decimal"
          autoComplete="transaction-amount"
          placeholder="0.00"
          value={amount}
          onChange={(e) => onAmount(e.target.value)}
          onBlur={onBlur}
          aria-invalid={Boolean(error) || undefined}
          aria-describedby={error ? errorId : undefined}
          className="display-amount numeric flex-1 min-w-0 bg-transparent text-ink placeholder:text-ink-faint/50 text-[44px] sm:text-[56px] focus:outline-none focus:ring-0"
        />
      </div>

      <div className="mt-2 min-h-[20px] text-[12px]">
        {error ? (
          <p id={errorId} role="alert" className="text-coral/90 font-medium">
            {error}
          </p>
        ) : (
          <p className="text-ink-faint">
            Enter the amount you want to charge to the card.
          </p>
        )}
      </div>
    </div>
  );
}
