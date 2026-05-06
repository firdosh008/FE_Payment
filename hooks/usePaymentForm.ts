"use client";

import { useCallback, useMemo, useState } from "react";
import type {
  CardDetails,
  CardType,
  Currency,
  FormErrors,
  FormTouched,
} from "@/types/payment";
import {
  formatAmount,
  formatCardNumber,
  formatCvv,
  formatExpiry,
  detectCardType,
  getLast4,
} from "@/utils/cardFormat";
import {
  isFormValid,
  validateAmount,
  validateAll,
  validateCardholderName,
  validateCardNumber,
  validateCvv,
  validateExpiry,
} from "@/utils/cardValidation";

const initialCard: CardDetails = {
  cardholderName: "",
  cardNumber: "",
  expiry: "",
  cvv: "",
};

export interface UsePaymentFormResult {
  card: CardDetails;
  amount: string;
  currency: Currency;
  brand: CardType;
  last4: string;
  errors: FormErrors;
  touched: FormTouched;
  isValid: boolean;
  setCardholderName: (value: string) => void;
  setCardNumber: (value: string) => void;
  setExpiry: (value: string) => void;
  setCvv: (value: string) => void;
  setAmount: (value: string) => void;
  setCurrency: (value: Currency) => void;
  blur: (field: keyof CardDetails | "amount") => void;
  touchAll: () => void;
  reset: () => void;
}

export function usePaymentForm(): UsePaymentFormResult {
  const [card, setCard] = useState<CardDetails>(initialCard);
  const [amount, setAmountRaw] = useState<string>("");
  const [currency, setCurrency] = useState<Currency>("USD");
  const [touched, setTouched] = useState<FormTouched>({});

  const brand = useMemo(() => detectCardType(card.cardNumber), [card.cardNumber]);
  const last4 = useMemo(() => getLast4(card.cardNumber), [card.cardNumber]);

  const errors = useMemo<FormErrors>(() => {
    const all = validateAll(card, amount);
    // Only surface errors for fields that have been touched (typed in or blurred).
    const filtered: FormErrors = {};
    (Object.keys(all) as Array<keyof FormErrors>).forEach((key) => {
      if (touched[key]) filtered[key] = all[key];
    });
    return filtered;
  }, [card, amount, touched]);

  const fullErrors = useMemo<FormErrors>(
    () => validateAll(card, amount),
    [card, amount]
  );
  const isValid = useMemo(() => isFormValid(fullErrors), [fullErrors]);

  const markTouched = useCallback((field: keyof CardDetails | "amount") => {
    setTouched((t) => (t[field] ? t : { ...t, [field]: true }));
  }, []);

  const setCardholderName = useCallback(
    (value: string) => {
      // Allow letters, spaces, hyphens, apostrophes, periods. Strip everything else.
      const cleaned = value.replace(/[^a-zA-Z\s'.-]/g, "").slice(0, 50);
      setCard((c) => ({ ...c, cardholderName: cleaned }));
      markTouched("cardholderName");
    },
    [markTouched]
  );

  const setCardNumber = useCallback(
    (value: string) => {
      setCard((c) => ({ ...c, cardNumber: formatCardNumber(value) }));
      markTouched("cardNumber");
    },
    [markTouched]
  );

  const setExpiry = useCallback(
    (value: string) => {
      setCard((c) => ({ ...c, expiry: formatExpiry(value) }));
      markTouched("expiry");
    },
    [markTouched]
  );

  const setCvv = useCallback(
    (value: string) => {
      const detectedBrand = detectCardType(card.cardNumber);
      setCard((c) => ({ ...c, cvv: formatCvv(value, detectedBrand) }));
      markTouched("cvv");
    },
    [markTouched, card.cardNumber]
  );

  const setAmount = useCallback(
    (value: string) => {
      setAmountRaw(formatAmount(value));
      markTouched("amount");
    },
    [markTouched]
  );

  const blur = useCallback(
    (field: keyof CardDetails | "amount") => {
      markTouched(field);
    },
    [markTouched]
  );

  const touchAll = useCallback(() => {
    setTouched({
      cardholderName: true,
      cardNumber: true,
      expiry: true,
      cvv: true,
      amount: true,
    });
  }, []);

  const reset = useCallback(() => {
    setCard(initialCard);
    setAmountRaw("");
    setTouched({});
  }, []);

  return {
    card,
    amount,
    currency,
    brand,
    last4,
    errors,
    touched,
    isValid,
    setCardholderName,
    setCardNumber,
    setExpiry,
    setCvv,
    setAmount,
    setCurrency,
    blur,
    touchAll,
    reset,
  };
}

// Re-export individual validators for ad-hoc use
export {
  validateAmount,
  validateCardholderName,
  validateCardNumber,
  validateCvv,
  validateExpiry,
};
