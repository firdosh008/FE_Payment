import type { CardType } from "@/types/payment";

export function detectCardType(cardNumber: string): CardType {
  const digits = cardNumber.replace(/\D/g, "");
  if (!digits) return "unknown";

  // Amex: starts with 34 or 37
  if (/^3[47]/.test(digits)) return "amex";

  // Visa: starts with 4
  if (/^4/.test(digits)) return "visa";

  // Mastercard: 51-55 OR 2221-2720
  if (/^5[1-5]/.test(digits)) return "mastercard";
  if (/^2(2(2[1-9]|[3-9]\d)|[3-6]\d{2}|7([01]\d|20))/.test(digits)) {
    return "mastercard";
  }

  return "unknown";
}

export function maxCardLength(brand: CardType): number {
  return brand === "amex" ? 15 : 16;
}

export function maxCvvLength(brand: CardType): number {
  return brand === "amex" ? 4 : 3;
}

/**
 * Formats a card number with spaces.
 * Amex: 4-6-5 (e.g. "3782 822463 10005")
 * Others: 4-4-4-4 (e.g. "4242 4242 4242 4242")
 */
export function formatCardNumber(value: string): string {
  const digits = value.replace(/\D/g, "");
  const brand = detectCardType(digits);
  const limit = maxCardLength(brand);
  const trimmed = digits.slice(0, limit);

  if (brand === "amex") {
    const a = trimmed.slice(0, 4);
    const b = trimmed.slice(4, 10);
    const c = trimmed.slice(10, 15);
    return [a, b, c].filter(Boolean).join(" ");
  }

  return trimmed.match(/.{1,4}/g)?.join(" ") ?? "";
}

/**
 * Formats expiry as MM/YY. Auto-inserts the slash and sanitises invalid first digits
 * (e.g. typing "5" becomes "05/", typing "13" becomes "1").
 */
export function formatExpiry(value: string): string {
  let digits = value.replace(/\D/g, "");

  if (digits.length === 1 && Number(digits) > 1) {
    digits = "0" + digits;
  }
  if (digits.length >= 2) {
    const month = Number(digits.slice(0, 2));
    if (month === 0 || month > 12) {
      // If the first digit alone is a valid month (2–9), the user likely
      // omitted the leading zero — e.g. pasting "5/25" → digits "525".
      if (Number(digits[0]) > 1) {
        digits = "0" + digits;
      } else {
        digits = digits.slice(0, 1);
      }
    }
  }

  digits = digits.slice(0, 4);
  if (digits.length >= 3) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  return digits;
}

export function formatCvv(value: string, brand: CardType): string {
  return value.replace(/\D/g, "").slice(0, maxCvvLength(brand));
}

export function formatAmount(value: string): string {
  // Allow only digits + a single dot, max 2 decimals
  const cleaned = value.replace(/[^\d.]/g, "");
  const parts = cleaned.split(".");
  if (parts.length > 2) return parts[0] + "." + parts.slice(1).join("");
  if (parts[1] && parts[1].length > 2) {
    return parts[0] + "." + parts[1].slice(0, 2);
  }
  return cleaned;
}

export function getLast4(cardNumber: string): string {
  const digits = cardNumber.replace(/\D/g, "");
  return digits.slice(-4);
}

export function brandLabel(brand: CardType): string {
  switch (brand) {
    case "visa":
      return "VISA";
    case "mastercard":
      return "Mastercard";
    case "amex":
      return "American Express";
    default:
      return "Card";
  }
}
