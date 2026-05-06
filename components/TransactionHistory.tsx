"use client";

import type { Transaction, PaymentStatus } from "@/types/payment";
import { formatMoney } from "@/utils/currency";
import { brandLabel } from "@/utils/cardFormat";

interface Props {
  transactions: Transaction[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onClear: () => void;
}

export function TransactionHistory({
  transactions,
  selectedId,
  onSelect,
  onClear,
}: Props) {
  return (
    <section
      aria-labelledby="history-title"
      className="rounded-2xl border border-line/60 bg-surface/50 backdrop-blur-md overflow-hidden"
    >
      <header className="flex items-center justify-between gap-3 px-5 py-4 border-b border-line/50">
        <div className="min-w-0">
          <p className="eyebrow">Activity</p>
          <h3
            id="history-title"
            className="display-italic text-xl text-ink leading-tight truncate"
          >
            recent transactions
          </h3>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <span className="text-[12px] text-ink-faint font-mono numeric">
            {transactions.length.toString().padStart(2, "0")}
          </span>
          {transactions.length > 0 ? (
            <button
              onClick={onClear}
              className="focus-ring text-[11px] text-ink-faint hover:text-coral transition-colors uppercase tracking-[0.18em] font-mono"
            >
              Clear
            </button>
          ) : null}
        </div>
      </header>

      {transactions.length === 0 ? (
        <div className="px-5 py-10 text-center">
          <div className="mx-auto h-10 w-10 rounded-full border border-line/70 grid place-items-center text-ink-faint">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
              <path
                d="M3 7h18M3 12h18M3 17h12"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>
          </div>
          <p className="mt-3 text-[13px] text-ink-faint">
            No transactions yet. Your payment history will appear here.
          </p>
        </div>
      ) : (
        <ul
          role="list"
          className="thin-scroll max-h-[380px] overflow-y-auto divide-y divide-line/40"
        >
          {transactions.map((t) => {
            const isSelected = t.id === selectedId;
            return (
              <li key={t.id}>
                <button
                  onClick={() => onSelect(t.id)}
                  aria-pressed={isSelected}
                  className={[
                    "focus-ring w-full text-left px-5 py-4 grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4 transition-colors",
                    isSelected ? "bg-amber/10" : "hover:bg-surface-2/40",
                  ].join(" ")}
                >
                  <StatusDot status={t.status} />
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-[13px] text-ink font-medium truncate">
                      <span className="truncate">{brandLabel(t.cardBrand)}</span>
                      <span className="text-ink-faint">•</span>
                      <span className="font-mono numeric text-ink-dim">
                        {t.cardLast4}
                      </span>
                    </div>
                    <div className="mt-0.5 flex items-center gap-2 text-[11px] text-ink-faint">
                      <span>{formatRelative(t.updatedAt)}</span>
                      {t.attempts > 1 ? (
                        <>
                          <span>•</span>
                          <span>{t.attempts} attempts</span>
                        </>
                      ) : null}
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="font-mono numeric text-[14px] text-ink">
                      {formatMoney(t.amount, t.currency)}
                    </div>
                    <div
                      className={[
                        "text-[10px] uppercase tracking-[0.18em] font-mono mt-0.5",
                        statusColor(t.status),
                      ].join(" ")}
                    >
                      {statusLabel(t.status)}
                    </div>
                  </div>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

function StatusDot({ status }: { status: PaymentStatus }) {
  const color =
    status === "success"
      ? "bg-moss"
      : status === "failed"
        ? "bg-coral"
        : status === "timeout"
          ? "bg-amber"
          : "bg-ink-faint";
  const ring =
    status === "success"
      ? "ring-moss/30"
      : status === "failed"
        ? "ring-coral/30"
        : status === "timeout"
          ? "ring-amber/30"
          : "ring-line/40";
  return (
    <span
      aria-hidden="true"
      className={`h-2 w-2 rounded-full ${color} ring-4 ${ring}`}
    />
  );
}

function statusColor(status: PaymentStatus): string {
  switch (status) {
    case "success":
      return "text-moss";
    case "failed":
      return "text-coral";
    case "timeout":
      return "text-amber";
    case "processing":
      return "text-amber-soft";
    default:
      return "text-ink-faint";
  }
}

function statusLabel(status: PaymentStatus): string {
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

function formatRelative(timestamp: number): string {
  const diff = Date.now() - timestamp;
  const sec = Math.round(diff / 1000);
  if (sec < 5) return "just now";
  if (sec < 60) return `${sec}s ago`;
  const min = Math.round(sec / 60);
  if (min < 60) return `${min}m ago`;
  const hr = Math.round(min / 60);
  if (hr < 24) return `${hr}h ago`;
  const day = Math.round(hr / 24);
  if (day < 30) return `${day}d ago`;
  return new Date(timestamp).toLocaleDateString();
}
