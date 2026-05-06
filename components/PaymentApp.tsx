"use client";

import { useEffect, useMemo, useRef } from "react";
import { PaymentForm } from "@/components/PaymentForm";
import { CardPreview } from "@/components/CardPreview";
import { TransactionHistory } from "@/components/TransactionHistory";
import { TransactionDetail } from "@/components/TransactionDetail";
import { StatusScreen } from "@/components/StatusScreen";
import { ThemeToggle } from "@/components/ThemeToggle";
import { usePaymentStore } from "@/store/paymentStore";
import { usePayment } from "@/hooks/usePayment";
import { usePaymentForm } from "@/hooks/usePaymentForm";

export function PaymentApp() {
  // Lift the form state so the card preview (rendered in the right column)
  // can mirror it without prop-drilling through PaymentForm.
  const formApi = usePaymentForm();

  const hydrate = usePaymentStore((s) => s.hydrate);
  const hasHydrated = usePaymentStore((s) => s.hasHydrated);
  const transactions = usePaymentStore((s) => s.transactions);
  const selectedId = usePaymentStore((s) => s.selectedTransactionId);
  const select = usePaymentStore((s) => s.selectTransaction);
  const clearHistory = usePaymentStore((s) => s.clearHistory);

  const { status, pending, failureReason, authCode, retry, reset, canRetry } =
    usePayment();

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  const selectedTransaction = useMemo(
    () => transactions.find((t) => t.id === selectedId) ?? null,
    [transactions, selectedId]
  );

  // When a result is dismissed, return focus to the page heading.
  const headingRef = useRef<HTMLHeadingElement>(null);
  const prevStatus = useRef(status);
  useEffect(() => {
    if (prevStatus.current !== "idle" && status === "idle") {
      headingRef.current?.focus();
    }
    prevStatus.current = status;
  }, [status]);

  return (
    <main className="min-h-screen text-ink">
      <Header transactionCount={transactions.length} />

      <div className="mx-auto w-full max-w-[1240px] px-5 sm:px-8 pt-8 sm:pt-12 pb-24">
        {/* Hero */}
        <div className="mb-12 sm:mb-16 max-w-3xl">
          <p className="eyebrow mb-3">Checkout · simulated gateway</p>
          <h1
            ref={headingRef}
            tabIndex={-1}
            className="display-amount text-[40px] sm:text-[64px] text-ink focus:outline-none"
          >
            Pay with confidence,{" "}
            <span className="display-italic text-amber">every time.</span>
          </h1>
          <p className="mt-5 text-ink-dim max-w-xl text-[15px] leading-relaxed">
            A self-contained payment flow with real-time validation, an honest
            retry policy, and a transaction history that survives a refresh.
          </p>
        </div>

        {/* Single 2-column grid: form on the left, preview + activity stacked on the right */}
        <div className="grid lg:grid-cols-[minmax(0,1fr)_minmax(0,440px)] gap-10 lg:gap-16 items-start">
          {/* LEFT — form */}
          <PaymentForm formApi={formApi} />

          {/* RIGHT — sticky preview, activity, how-it-works */}
          <aside className="space-y-6 lg:sticky lg:top-8 self-start min-w-0">
            <div className="flex justify-center">
              <CardPreview
                cardNumber={formApi.card.cardNumber}
                cardholderName={formApi.card.cardholderName}
                expiry={formApi.card.expiry}
                brand={formApi.brand}
              />
            </div>

            {hasHydrated ? (
              <TransactionHistory
                transactions={transactions}
                selectedId={selectedId}
                onSelect={select}
                onClear={clearHistory}
              />
            ) : (
              <div
                aria-hidden="true"
                className="rounded-2xl border border-line/60 bg-surface/40 h-32"
              />
            )}

            <HowItWorks />
          </aside>
        </div>
      </div>

      <Footer />

      {status !== "idle" && pending ? (
        <StatusScreen
          status={status}
          amount={pending.amount}
          currency={pending.currency}
          attempt={pending.attempt}
          failureReason={failureReason}
          authCode={authCode}
          transactionId={pending.transactionId}
          cardLast4={pending.cardLast4}
          canRetry={canRetry}
          onRetry={retry}
          onDone={() => {
            // After a final outcome, also clear the form so the user can pay again.
            if (status === "success") formApi.reset();
            reset();
          }}
        />
      ) : null}

      {selectedTransaction ? (
        <TransactionDetail
          transaction={selectedTransaction}
          onClose={() => select(null)}
        />
      ) : null}
    </main>
  );
}

function Header({ transactionCount }: { transactionCount: number }) {
  return (
    <header className="mx-auto w-full max-w-[1240px] px-5 sm:px-8 pt-7 flex items-center justify-between gap-4">
      <div className="flex items-center gap-3">
        <Mark />
        <div className="leading-none">
          <div className="font-display italic text-[22px] text-ink tracking-tight">
            auric
          </div>
          <div className="eyebrow mt-1">Pay v1.0</div>
        </div>
      </div>
      <div className="flex items-center gap-3 sm:gap-5">
        <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full border border-line/70 bg-surface/40">
          <span
            className="h-1.5 w-1.5 rounded-full bg-moss animate-breathe"
            aria-hidden="true"
          />
          <span className="eyebrow">Gateway online</span>
        </div>
        <div className="hidden md:block text-[12px] text-ink-faint font-mono numeric">
          {transactionCount.toString().padStart(3, "0")} txn
        </div>
        <ThemeToggle />
      </div>
    </header>
  );
}

function Mark() {
  return (
    <svg width="34" height="34" viewBox="0 0 36 36" aria-hidden="true">
      <defs>
        <linearGradient id="mark-grad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#f3c870" />
          <stop offset="60%" stopColor="#e8a93b" />
          <stop offset="100%" stopColor="#a8741f" />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="32" height="32" rx="9" fill="url(#mark-grad)" />
      <path
        d="M11 24l5.4-13.5a1.7 1.7 0 0 1 3.2 0L25 24M13.4 19h9.2"
        stroke="#0a0807"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </svg>
  );
}

function HowItWorks() {
  return (
    <div className="rounded-2xl border border-line/60 bg-surface/40 p-5">
      <p className="eyebrow mb-3">How it works</p>
      <ol className="space-y-2.5 text-[13px] text-ink-dim leading-relaxed">
        <Step n={1}>
          Enter card details. Visa, Mastercard, and Amex are auto-detected.
        </Step>
        <Step n={2}>
          We&rsquo;ll process for ~2s, then show success, decline, or timeout.
        </Step>
        <Step n={3}>
          On failure, retry up to 3 times — same transaction ID every time.
        </Step>
      </ol>
    </div>
  );
}

function Step({ n, children }: { n: number; children: React.ReactNode }) {
  return (
    <li className="flex gap-3">
      <span className="font-mono numeric text-[10px] text-amber tracking-wider mt-0.5 shrink-0">
        {n.toString().padStart(2, "0")}
      </span>
      <span>{children}</span>
    </li>
  );
}

function Footer() {
  return (
    <footer className="mx-auto w-full max-w-[1240px] px-5 sm:px-8 pb-10">
      <div className="hairline h-px mb-6" />
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-[12px] text-ink-faint">
        <p>
          Built with Next.js, TypeScript &amp; Zustand. No real funds change
          hands — this is a simulated gateway.
        </p>
        <p className="font-mono numeric">v1.0 · {new Date().getFullYear()}</p>
      </div>
    </footer>
  );
}
