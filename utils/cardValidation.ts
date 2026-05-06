import type { CardDetails, FormErrors, CardType } from "@/types/payment";
import { detectCardType, maxCardLength, maxCvvLength } from "@/utils/cardFormat";

/**
 * Luhn checksum — required to validate any real card PAN.
 */
export function luhnCheck(cardNumber: string): boolean {
  const digits = cardNumber.replace(/\D/g, "");
  if (digits.length < 13) return false;

  let sum = 0;
  let alt = false;
  for (let i = digits.length - 1; i >= 0; i--) {
    let n = Number(digits[i]);
    if (alt) {
      n *= 2;
      if (n > 9) n -= 9;
    }
    sum += n;
    alt = !alt;
  }
  return sum % 10 === 0;
}

export function validateCardholderName(name: string): string | undefined {
  const trimmed = name.trim();
  if (!trimmed) return "Cardholder name is required";
  if (trimmed.length < 2) return "Name is too short";
  if (trimmed.length > 50) return "Name is too long";
  if (!/^[a-zA-Z][a-zA-Z\s'.-]*$/.test(trimmed)) {
    return "Use letters, spaces, hyphens, or apostrophes only";
  }
  return undefined;
}

export function validateCardNumber(cardNumber: string): string | undefined {
  const digits = cardNumber.replace(/\D/g, "");
  if (!digits) return "Card number is required";
  const brand = detectCardType(digits);
  const expected = maxCardLength(brand);
  if (digits.length < expected) {
    return `Card number must be ${expected} digits`;
  }
  if (!luhnCheck(digits)) return "Card number is invalid";
  return undefined;
}

export function validateExpiry(expiry: string): string | undefined {
  if (!expiry) return "Expiry is required";
  const match = /^(\d{2})\/(\d{2})$/.exec(expiry);
  if (!match) return "Use MM/YY format";

  const month = Number(match[1]);
  const year = Number(match[2]);
  if (month < 1 || month > 12) return "Invalid month";

  const now = new Date();
  // Two-digit year — 20xx
  const expYear = 2000 + year;
  // Last day of the expiry month, end-of-day
  const expDate = new Date(expYear, month, 0, 23, 59, 59, 999);
  if (expDate.getTime() < now.getTime()) return "Card has expired";

  // Reasonable upper bound — 20 years out
  if (expYear > now.getFullYear() + 20) return "Expiry too far in the future";
  return undefined;
}

export function validateCvv(cvv: string, brand: CardType): string | undefined {
  if (!cvv) return "CVV is required";
  const expected = maxCvvLength(brand);
  if (!new RegExp(`^\\d{${expected}}$`).test(cvv)) {
    return `CVV must be ${expected} digits`;
  }
  return undefined;
}

export function validateAmount(amount: string): string | undefined {
  if (!amount) return "Amount is required";
  const num = Number(amount);
  if (Number.isNaN(num)) return "Enter a valid amount";
  if (num <= 0) return "Amount must be greater than zero";
  if (num > 1_000_000) return "Amount exceeds maximum";
  if (!/^\d+(\.\d{1,2})?$/.test(amount)) {
    return "Use up to 2 decimal places";
  }
  return undefined;
}

export function validateAll(
  card: CardDetails,
  amount: string
): FormErrors {
  const brand = detectCardType(card.cardNumber);
  const errors: FormErrors = {};
  const nameErr = validateCardholderName(card.cardholderName);
  if (nameErr) errors.cardholderName = nameErr;
  const numErr = validateCardNumber(card.cardNumber);
  if (numErr) errors.cardNumber = numErr;
  const expErr = validateExpiry(card.expiry);
  if (expErr) errors.expiry = expErr;
  const cvvErr = validateCvv(card.cvv, brand);
  if (cvvErr) errors.cvv = cvvErr;
  const amtErr = validateAmount(amount);
  if (amtErr) errors.amount = amtErr;
  return errors;
}

export function isFormValid(errors: FormErrors): boolean {
  return Object.values(errors).every((v) => !v);
}
