"use client";

import { useEffect, useRef } from "react";
import type { Currency, PaymentStatus } from "@/types/payment";
import { formatMoney } from "@/utils/currency";
import { MAX_ATTEMPTS } from "@/store/paymentStore";

interface Props {
  status: Exclude<PaymentStatus, "idle">;
  amount: number;
  currency: Currency;
  attempt: number;
  failureReason: string | null;
  authCode: string | null;
  transactionId: string;
  cardLast4: string;
  canRetry: boolean;
  onRetry: () => void;
  onDone: () => void;
}

export function StatusScreen({
  status,
  amount,
  currency,
  attempt,
  failureReason,
  authCode,
  transactionId,
  cardLast4,
  canRetry,
  onRetry,
  onDone,
}: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const primaryRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (status === "processing") {
      containerRef.current?.focus();
    } else {
      primaryRef.current?.focus();
    }
  }, [status]);

  return (
    <div
      ref={containerRef}
      tabIndex={-1}
      role={status === "processing" ? "status" : "alertdialog"}
      aria-live={status === "processing" ? "polite" : "assertive"}
      aria-modal="true"
      aria-labelledby="status-title"
      className="fixed inset-0 z-50 bg-bg/95 backdrop-blur-md focus:outline-none"
    >
      <div className="absolute inset-0 dot-grid opacity-30 pointer-events-none" />
      <div className="relative h-full w-full grid place-items-center px-6 py-10">
        <div className="w-full max-w-xl mx-auto text-center stagger">
          {status === "processing" && <ProcessingBody />}
          {status === "success" && (
            <SuccessBody
              amount={amount}
              currency={currency}
              authCode={authCode}
              transactionId={transactionId}
              cardLast4={cardLast4}
              attempt={attempt}
              onDone={onDone}
              ref={primaryRef}
            />
          )}
          {status === "failed" && (
            <FailureBody
              kind="failed"
              reason={failureReason ?? "Unknown error"}
              attempt={attempt}
              canRetry={canRetry}
              transactionId={transactionId}
              onRetry={onRetry}
              onDone={onDone}
              ref={primaryRef}
            />
          )}
          {status === "timeout" && (
            <FailureBody
              kind="timeout"
              reason="The gateway didn't respond in time"
              attempt={attempt}
              canRetry={canRetry}
              transactionId={transactionId}
              onRetry={onRetry}
              onDone={onDone}
              ref={primaryRef}
            />
          )}
        </div>
      </div>
    </div>
  );
}

function ProcessingBody() {
  return (
    <>
      <div className="mx-auto spinner-ring" />
      <p id="status-title" className="eyebrow mt-6">
        Connecting to gateway
      </p>
      <h2 className="display-italic text-4xl sm:text-5xl text-ink mt-2">
        one moment
      </h2>
      <p className="text-ink-faint mt-3 max-w-sm mx-auto">
        We&rsquo;re securely processing your payment. Please don&rsquo;t close
        this tab or press back.
      </p>
      <div className="mt-8 flex justify-center gap-1.5" aria-hidden="true">
        <span className="h-1.5 w-1.5 rounded-full bg-amber animate-breathe" />
        <span className="h-1.5 w-1.5 rounded-full bg-amber animate-breathe [animation-delay:0.2s]" />
        <span className="h-1.5 w-1.5 rounded-full bg-amber animate-breathe [animation-delay:0.4s]" />
      </div>
    </>
  );
}

const SuccessBody = ({
  amount,
  currency,
  authCode,
  transactionId,
  cardLast4,
  attempt,
  onDone,
  ref,
}: {
  amount: number;
  currency: Currency;
  authCode: string | null;
  transactionId: string;
  cardLast4: string;
  attempt: number;
  onDone: () => void;
  ref: React.Ref<HTMLButtonElement>;
}) => {
  return (
    <>
      <div
        className="mx-auto h-16 w-16 rounded-full bg-moss/15 border border-moss/40 grid place-items-center"
        aria-hidden="true"
      >
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
          <path
            d="M5 12.5l4.5 4.5L19 7"
            stroke="rgb(var(--moss))"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
      <p className="eyebrow mt-6 text-moss">Payment received</p>
      <h2
        id="status-title"
        className="display-italic text-5xl sm:text-6xl text-ink mt-2"
      >
        {formatMoney(amount, currency)}
      </h2>
      <p className="text-ink-dim mt-3">
        Charged to card ending{" "}
        <span className="font-mono numeric">•••• {cardLast4}</span>
        {attempt > 1 ? ` on attempt ${attempt}` : null}.
      </p>
      <div className="mt-7 mx-auto max-w-sm text-left rounded-lg border border-line/60 bg-surface/60 divide-y divide-line/40 backdrop-blur-sm">
        <Row label="Authorization" value={authCode ?? "—"} mono />
        <Row label="Transaction" value={shortId(transactionId)} mono />
      </div>
      <div className="mt-8">
        <button
          ref={ref}
          onClick={onDone}
          className="focus-ring inline-flex items-center justify-center h-12 px-7 rounded-full bg-amber text-on-accent font-semibold text-[14px] hover:bg-amber-soft transition-colors shadow-[0_10px_30px_-10px_rgb(var(--amber)/0.6)]"
        >
          Done
        </button>
      </div>
    </>
  );
};

const FailureBody = ({
  kind,
  reason,
  attempt,
  canRetry,
  transactionId,
  onRetry,
  onDone,
  ref,
}: {
  kind: "failed" | "timeout";
  reason: string;
  attempt: number;
  canRetry: boolean;
  transactionId: string;
  onRetry: () => void;
  onDone: () => void;
  ref: React.Ref<HTMLButtonElement>;
}) => {
  const exhausted = !canRetry;
  const headline = exhausted
    ? "we couldn't process this"
    : kind === "timeout"
      ? "the gateway timed out"
      : "we couldn't approve it";

  return (
    <>
      <div
        className="mx-auto h-16 w-16 rounded-full bg-coral/10 border border-coral/40 grid place-items-center"
        aria-hidden="true"
      >
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
          {kind === "timeout" ? (
            <>
              <circle
                cx="12"
                cy="12"
                r="9"
                stroke="rgb(var(--coral))"
                strokeWidth="2.2"
              />
              <path
                d="M12 7v5l3 2"
                stroke="rgb(var(--coral))"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
            </>
          ) : (
            <path
              d="M12 8v5m0 3.5h.01M5 19h14a2 2 0 0 0 1.74-3l-7-12a2 2 0 0 0-3.48 0l-7 12A2 2 0 0 0 5 19z"
              stroke="rgb(var(--coral))"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}
        </svg>
      </div>
      <p className="eyebrow mt-6 text-coral">
        {kind === "timeout" ? "Timed out" : "Declined"}
      </p>
      <h2
        id="status-title"
        className="display-italic text-4xl sm:text-5xl text-ink mt-2 leading-[1.05]"
      >
        {headline}
      </h2>
      <p className="text-ink-dim mt-3 max-w-sm mx-auto">{reason}.</p>
      <div className="mt-6 inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-line/70 bg-surface/50 backdrop-blur-sm">
        <span className="h-1.5 w-1.5 rounded-full bg-coral" aria-hidden />
        <span className="eyebrow text-ink-dim">
          Attempt {Math.min(attempt, MAX_ATTEMPTS)} of {MAX_ATTEMPTS}
        </span>
      </div>
      <div className="mt-8 flex flex-col-reverse sm:flex-row items-center justify-center gap-3">
        <button
          onClick={onDone}
          className="focus-ring h-12 px-6 rounded-full border border-line/70 text-ink-dim hover:text-ink hover:border-line-strong text-[14px] font-medium transition-colors"
        >
          {exhausted ? "Start over" : "Cancel"}
        </button>
        {!exhausted ? (
          <button
            ref={ref}
            onClick={onRetry}
            className="focus-ring h-12 px-7 rounded-full bg-amber text-on-accent font-semibold text-[14px] hover:bg-amber-soft transition-colors shadow-[0_10px_30px_-10px_rgb(var(--amber)/0.6)]"
          >
            Retry payment
          </button>
        ) : (
          <button
            ref={ref}
            onClick={onDone}
            className="focus-ring h-12 px-7 rounded-full bg-surface-2 text-ink-faint font-semibold text-[14px] cursor-not-allowed border border-line/60"
            disabled
          >
            No retries left
          </button>
        )}
      </div>
      <p className="mt-6 text-[11px] font-mono text-ink-faint">
        ref: {shortId(transactionId)}
      </p>
    </>
  );
};

function Row({
  label,
  value,
  mono,
}: {
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <div className="flex items-center justify-between px-4 py-3">
      <span className="eyebrow">{label}</span>
      <span
        className={[
          "text-[13px] text-ink",
          mono ? "font-mono numeric" : "",
        ].join(" ")}
      >
        {value}
      </span>
    </div>
  );
}

function shortId(id: string): string {
  if (id.length <= 16) return id;
  return `${id.slice(0, 8)}…${id.slice(-4)}`;
}
