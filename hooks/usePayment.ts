"use client";

import { useCallback, useEffect, useRef } from "react";
import { usePaymentStore, MAX_ATTEMPTS } from "@/store/paymentStore";
import {
  PAYMENT_TIMEOUT_MS,
  PaymentNetworkError,
  PaymentTimeoutError,
  submitPayment,
} from "@/utils/api";
import type {
  CardType,
  Currency,
  PaymentPayload,
} from "@/types/payment";

interface StartArgs {
  amount: number;
  currency: Currency;
  cardLast4: string;
  cardBrand: CardType;
  cardholderName: string;
}

export function usePayment() {
  const status = usePaymentStore((s) => s.status);
  const pending = usePaymentStore((s) => s.pending);
  const failureReason = usePaymentStore((s) => s.failureReason);
  const authCode = usePaymentStore((s) => s.authCode);

  const beginPayment = usePaymentStore((s) => s.beginPayment);
  const setSuccess = usePaymentStore((s) => s.setSuccess);
  const setFailure = usePaymentStore((s) => s.setFailure);
  const setTimeoutStatus = usePaymentStore((s) => s.setTimeout);
  const retryStore = usePaymentStore((s) => s.retry);
  const reset = usePaymentStore((s) => s.reset);

  // Hold the active controller so we can abort on unmount or status reset.
  const controllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    return () => {
      controllerRef.current?.abort();
    };
  }, []);

  const send = useCallback(
    async (payload: PaymentPayload) => {
      // Abort any prior in-flight request.
      controllerRef.current?.abort();
      const controller = new AbortController();
      controllerRef.current = controller;

      const timeoutId = window.setTimeout(() => {
        controller.abort();
      }, PAYMENT_TIMEOUT_MS);

      try {
        const result = await submitPayment(payload, controller.signal);
        if (result.status === "success") {
          setSuccess(result.authCode);
        } else {
          setFailure(result.reason);
        }
      } catch (err) {
        if (err instanceof PaymentTimeoutError) {
          setTimeoutStatus();
        } else if (err instanceof PaymentNetworkError) {
          setFailure(err.message);
        } else {
          setFailure("Something went wrong. Please try again.");
        }
      } finally {
        window.clearTimeout(timeoutId);
        if (controllerRef.current === controller) {
          controllerRef.current = null;
        }
      }
    },
    [setFailure, setSuccess, setTimeoutStatus]
  );

  const start = useCallback(
    async (args: StartArgs) => {
      const transactionId =
        typeof crypto !== "undefined" && "randomUUID" in crypto
          ? crypto.randomUUID()
          : `tx_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;

      beginPayment({ transactionId, ...args });

      const payload: PaymentPayload = {
        transactionId,
        attempt: 1,
        amount: args.amount,
        currency: args.currency,
        card: {
          last4: args.cardLast4,
          brand: args.cardBrand,
          holder: args.cardholderName,
        },
      };
      await send(payload);
    },
    [beginPayment, send]
  );

  const retry = useCallback(async () => {
    const current = usePaymentStore.getState().pending;
    if (!current) return;
    if (current.attempt >= MAX_ATTEMPTS) return;

    retryStore();
    const next = usePaymentStore.getState().pending;
    if (!next) return;

    const payload: PaymentPayload = {
      transactionId: next.transactionId,
      attempt: next.attempt,
      amount: next.amount,
      currency: next.currency,
      card: {
        last4: next.cardLast4,
        brand: next.cardBrand,
        holder: next.cardholderName,
      },
    };
    await send(payload);
  }, [retryStore, send]);

  const cancel = useCallback(() => {
    controllerRef.current?.abort();
    controllerRef.current = null;
    reset();
  }, [reset]);

  return {
    status,
    pending,
    failureReason,
    authCode,
    start,
    retry,
    cancel,
    reset,
    canRetry: pending !== null && pending.attempt < MAX_ATTEMPTS,
    attemptsLabel: pending
      ? `Attempt ${pending.attempt} of ${MAX_ATTEMPTS}`
      : null,
  };
}
