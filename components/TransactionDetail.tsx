"use client";

import { useEffect, useRef } from "react";
import type { Transaction } from "@/types/payment";
import { formatMoney } from "@/utils/currency";
import { brandLabel } from "@/utils/cardFormat";

interface Props {
  transaction: Transaction;
  onClose: () => void;
}

export function TransactionDetail({ transaction, onClose }: Props) {
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="tx-detail-title"
      className="fixed inset-0 z-40 grid place-items-center bg-bg/80 backdrop-blur-md p-5 animate-fade-in"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-md rounded-2xl border border-line/70 bg-surface/90 backdrop-blur-xl p-6 sm:p-7 animate-scale-in shadow-[0_30px_80px_-20px_rgba(0,0,0,0.4)]"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="flex items-start justify-between gap-4 mb-6">
          <div>
            <p className="eyebrow">Transaction</p>
            <h3
              id="tx-detail-title"
              className="display-italic text-2xl text-ink leading-tight mt-1"
            >
              {formatMoney(transaction.amount, transaction.currency)}
            </h3>
          </div>
          <button
            ref={closeRef}
            onClick={onClose}
            aria-label="Close"
            className="focus-ring h-9 w-9 rounded-full border border-line/70 grid place-items-center text-ink-faint hover:text-ink hover:border-line-strong transition-colors"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
              <path
                d="M6 6l12 12M18 6L6 18"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </header>

        <dl className="rounded-lg border border-line/60 divide-y divide-line/40 bg-surface-2/40">
          <Row
            label="Status"
            value={statusLabel(transaction.status)}
            accent={statusColor(transaction.status)}
          />
          <Row
            label="Card"
            value={`${brandLabel(transaction.cardBrand)} •••• ${transaction.cardLast4}`}
          />
          <Row label="Cardholder" value={transaction.cardholderName} />
          <Row label="Attempts" value={`${transaction.attempts}`} />
          <Row
            label="Created"
            value={new Date(transaction.createdAt).toLocaleString()}
          />
          <Row
            label="Updated"
            value={new Date(transaction.updatedAt).toLocaleString()}
          />
          <Row label="Reference" value={transaction.id} mono small />
          {transaction.authCode ? (
            <Row label="Auth code" value={transaction.authCode} mono />
          ) : null}
          {transaction.reason ? (
            <Row label="Reason" value={transaction.reason} accent="text-coral" />
          ) : null}
        </dl>
      </div>
    </div>
  );
}

function Row({
  label,
  value,
  mono,
  accent,
  small,
}: {
  label: string;
  value: string;
  mono?: boolean;
  accent?: string;
  small?: boolean;
}) {
  return (
    <div className="flex items-start justify-between gap-4 px-4 py-3">
      <dt className="eyebrow shrink-0 pt-0.5">{label}</dt>
      <dd
        className={[
          "text-right",
          small ? "text-[11px]" : "text-[13px]",
          mono ? "font-mono numeric break-all" : "",
          accent ?? "text-ink",
        ].join(" ")}
      >
        {value}
      </dd>
    </div>
  );
}

function statusLabel(status: Transaction["status"]): string {
  switch (status) {
    case "success":
      return "Succeeded";
    case "failed":
      return "Failed";
    case "timeout":
      return "Timed out";
    case "processing":
      return "Processing";
    default:
      return "Idle";
  }
}

function statusColor(status: Transaction["status"]): string {
  switch (status) {
    case "success":
      return "text-moss";
    case "failed":
      return "text-coral";
    case "timeout":
      return "text-amber";
    default:
      return "text-ink-faint";
  }
}
