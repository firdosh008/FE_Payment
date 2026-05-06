"use client";

import { Field } from "@/components/Field";
import { BrandMark } from "@/components/BrandMark";
import type { CardDetails, CardType, FormErrors } from "@/types/payment";
import { maxCvvLength } from "@/utils/cardFormat";

interface Props {
  card: CardDetails;
  brand: CardType;
  errors: FormErrors;
  onName: (v: string) => void;
  onNumber: (v: string) => void;
  onExpiry: (v: string) => void;
  onCvv: (v: string) => void;
  onBlur: (field: keyof CardDetails) => void;
}

export function CardInput({
  card,
  brand,
  errors,
  onName,
  onNumber,
  onExpiry,
  onCvv,
  onBlur,
}: Props) {
  const cvvLen = maxCvvLength(brand);

  return (
    <div className="space-y-1">
      <Field
        label="Cardholder Name"
        autoComplete="cc-name"
        placeholder="As printed on card"
        value={card.cardholderName}
        onChange={(e) => onName(e.target.value)}
        onBlur={() => onBlur("cardholderName")}
        error={errors.cardholderName}
        spellCheck={false}
      />

      <Field
        label="Card Number"
        autoComplete="cc-number"
        inputMode="numeric"
        placeholder={brand === "amex" ? "3782 822463 10005" : "4242 4242 4242 4242"}
        value={card.cardNumber}
        onChange={(e) => onNumber(e.target.value)}
        onBlur={() => onBlur("cardNumber")}
        error={errors.cardNumber}
        className="font-mono numeric tracking-[0.06em]"
        trailing={
          <span
            className={[
              "text-ink-dim transition-opacity duration-200",
              brand === "unknown" ? "opacity-30" : "opacity-100",
            ].join(" ")}
          >
            <BrandMark brand={brand} size="md" />
          </span>
        }
      />

      <div className="grid grid-cols-2 gap-x-6">
        <Field
          label="Expiry"
          autoComplete="cc-exp"
          inputMode="numeric"
          placeholder="MM/YY"
          value={card.expiry}
          onChange={(e) => onExpiry(e.target.value)}
          onBlur={() => onBlur("expiry")}
          error={errors.expiry}
          className="font-mono numeric tracking-[0.1em]"
          maxLength={5}
        />
        <Field
          label={`CVV ${brand === "amex" ? "(4 digits)" : "(3 digits)"}`}
          autoComplete="cc-csc"
          inputMode="numeric"
          placeholder={"•".repeat(cvvLen)}
          value={card.cvv}
          onChange={(e) => onCvv(e.target.value)}
          onBlur={() => onBlur("cvv")}
          error={errors.cvv}
          className="font-mono numeric tracking-[0.2em]"
          maxLength={cvvLen}
          type="password"
        />
      </div>
    </div>
  );
}
