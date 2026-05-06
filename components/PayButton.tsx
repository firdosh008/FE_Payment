"use client";

import type { ButtonHTMLAttributes, ReactNode } from "react";

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  loading?: boolean;
  children: ReactNode;
}

export function PayButton({
  loading,
  children,
  disabled,
  className = "",
  ...rest
}: Props) {
  const isDisabled = Boolean(disabled || loading);
  return (
    <button
      {...rest}
      disabled={isDisabled}
      aria-busy={loading || undefined}
      className={[
        "focus-ring group relative w-full overflow-hidden rounded-full",
        "h-14 px-7 text-[15px] font-semibold tracking-tight",
        "transition-all duration-200",
        isDisabled
          ? "bg-surface-2 text-ink-faint cursor-not-allowed border border-line/60"
          : "bg-amber text-on-accent hover:bg-amber-soft active:scale-[0.99] shadow-[0_10px_30px_-10px_rgb(var(--amber)/0.6)]",
        className,
      ].join(" ")}
    >
      <span className="relative z-10 flex items-center justify-center gap-3">
        {loading ? (
          <>
            <span
              className="inline-block h-3.5 w-3.5 rounded-full border-[1.5px] border-on-accent/30 border-t-on-accent animate-spin"
              aria-hidden="true"
            />
            <span>Processing…</span>
          </>
        ) : (
          <>
            <span>{children}</span>
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
              className="translate-x-0 transition-transform duration-200 group-hover:translate-x-0.5"
            >
              <path
                d="M5 12h14M13 6l6 6-6 6"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </>
        )}
      </span>
      {!isDisabled && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-on-accent/25 to-transparent group-hover:translate-x-full transition-transform duration-700"
        />
      )}
    </button>
  );
}
