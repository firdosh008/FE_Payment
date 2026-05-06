import { create } from "zustand";
import type {
  Currency,
  PaymentStatus,
  Transaction,
  CardType,
} from "@/types/payment";
import { loadTransactions, saveTransactions } from "@/utils/storage";

export const MAX_ATTEMPTS = 3;

interface PendingPayment {
  transactionId: string;
  attempt: number;
  amount: number;
  currency: Currency;
  cardLast4: string;
  cardBrand: CardType;
  cardholderName: string;
}

interface PaymentState {
  status: PaymentStatus;
  pending: PendingPayment | null;
  failureReason: string | null;
  authCode: string | null;
  transactions: Transaction[];
  selectedTransactionId: string | null;
  hasHydrated: boolean;
}

interface PaymentActions {
  hydrate: () => void;
  beginPayment: (input: Omit<PendingPayment, "attempt">) => void;
  setProcessing: () => void;
  setSuccess: (authCode: string) => void;
  setFailure: (reason: string) => void;
  setTimeout: () => void;
  retry: () => void;
  reset: () => void;
  selectTransaction: (id: string | null) => void;
  clearHistory: () => void;
}

type Store = PaymentState & PaymentActions;

const persistTransactions = (transactions: Transaction[]) => {
  saveTransactions(transactions);
};

const upsertTransaction = (
  transactions: Transaction[],
  next: Transaction
): Transaction[] => {
  const existingIndex = transactions.findIndex((t) => t.id === next.id);
  if (existingIndex === -1) return [next, ...transactions];
  const copy = transactions.slice();
  copy[existingIndex] = next;
  return copy;
};

export const usePaymentStore = create<Store>((set, get) => ({
  status: "idle",
  pending: null,
  failureReason: null,
  authCode: null,
  transactions: [],
  selectedTransactionId: null,
  hasHydrated: false,

  hydrate: () => {
    if (get().hasHydrated) return;
    set({ transactions: loadTransactions(), hasHydrated: true });
  },

  beginPayment: (input) => {
    const pending: PendingPayment = { ...input, attempt: 1 };
    const now = Date.now();
    const tx: Transaction = {
      id: pending.transactionId,
      amount: pending.amount,
      currency: pending.currency,
      status: "processing",
      cardLast4: pending.cardLast4,
      cardBrand: pending.cardBrand,
      cardholderName: pending.cardholderName,
      attempts: 1,
      createdAt: now,
      updatedAt: now,
    };
    const transactions = upsertTransaction(get().transactions, tx);
    persistTransactions(transactions);
    set({
      status: "processing",
      pending,
      failureReason: null,
      authCode: null,
      transactions,
    });
  },

  setProcessing: () => set({ status: "processing", failureReason: null }),

  setSuccess: (authCode) => {
    const { pending, transactions } = get();
    if (!pending) return;
    const tx = transactions.find((t) => t.id === pending.transactionId);
    if (!tx) return;
    const updated: Transaction = {
      ...tx,
      status: "success",
      attempts: pending.attempt,
      updatedAt: Date.now(),
      authCode,
      reason: undefined,
    };
    const next = upsertTransaction(transactions, updated);
    persistTransactions(next);
    set({ status: "success", authCode, transactions: next });
  },

  setFailure: (reason) => {
    const { pending, transactions } = get();
    if (!pending) return;
    const tx = transactions.find((t) => t.id === pending.transactionId);
    if (!tx) return;
    const updated: Transaction = {
      ...tx,
      status: "failed",
      attempts: pending.attempt,
      updatedAt: Date.now(),
      reason,
    };
    const next = upsertTransaction(transactions, updated);
    persistTransactions(next);
    set({ status: "failed", failureReason: reason, transactions: next });
  },

  setTimeout: () => {
    const { pending, transactions } = get();
    if (!pending) return;
    const tx = transactions.find((t) => t.id === pending.transactionId);
    if (!tx) return;
    const updated: Transaction = {
      ...tx,
      status: "timeout",
      attempts: pending.attempt,
      updatedAt: Date.now(),
      reason: "Request timed out",
    };
    const next = upsertTransaction(transactions, updated);
    persistTransactions(next);
    set({
      status: "timeout",
      failureReason: "Request timed out",
      transactions: next,
    });
  },

  retry: () => {
    const { pending, transactions } = get();
    if (!pending) return;
    if (pending.attempt >= MAX_ATTEMPTS) return;
    const nextAttempt = pending.attempt + 1;
    const tx = transactions.find((t) => t.id === pending.transactionId);
    const updated = tx
      ? {
          ...tx,
          status: "processing" as const,
          attempts: nextAttempt,
          updatedAt: Date.now(),
        }
      : undefined;
    const next = updated
      ? upsertTransaction(transactions, updated)
      : transactions;
    if (updated) persistTransactions(next);
    set({
      pending: { ...pending, attempt: nextAttempt },
      status: "processing",
      failureReason: null,
      transactions: next,
    });
  },

  reset: () =>
    set({
      status: "idle",
      pending: null,
      failureReason: null,
      authCode: null,
    }),

  selectTransaction: (id) => set({ selectedTransactionId: id }),

  clearHistory: () => {
    persistTransactions([]);
    set({ transactions: [], selectedTransactionId: null });
  },
}));
