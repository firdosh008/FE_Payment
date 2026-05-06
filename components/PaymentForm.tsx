"use client";

import { useCallback } from "react";
import { AmountField } from "@/components/AmountField";
import { CardInput } from "@/components/CardInput";
import { PayButton } from "@/components/PayButton";
import { usePaymentForm, type UsePaymentFormResult } from "@/hooks/usePaymentForm";
import { usePayment } from "@/hooks/usePayment";
import { currencySymbol } from "@/utils/currency";
import { getLast4 } from "@/utils/cardFormat";

interface Props {
  formApi: UsePaymentFormResult;
}

export function PaymentForm({ formApi }: Props) {
  const form = formApi;
  const { status, start } = usePayment();
  const submitting = status === "processing";

  const onSubmit = useCallback(
    async (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      // Touch every field so any not-yet-shown errors surface on submit.
      form.touchAll();
      if (!form.isValid || submitting) return;

      await start({
        amount: Number(form.amount),
        currency: form.currency,
        cardLast4: getLast4(form.card.cardNumber),
        cardBrand: form.brand,
        cardholderName: form.card.cardholderName.trim(),
      });
    },
    [form, start, submitting]
  );

  const buttonLabel =
    form.amount && form.isValid
      ? `Pay ${currencySymbol(form.currency)}${Number(form.amount).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
      : "Complete the form to continue";

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      aria-label="Payment form"
      className="space-y-8"
    >
      <AmountField
        amount={form.amount}
        currency={form.currency}
        error={form.errors.amount}
        onAmount={form.setAmount}
        onCurrency={form.setCurrency}
        onBlur={() => form.blur("amount")}
      />

      <div className="space-y-1">
        <div className="flex items-baseline gap-3 mb-1">
          <span className="eyebrow">Card details</span>
          <span className="hairline flex-1 h-px" />
        </div>
        <CardInput
          card={form.card}
          brand={form.brand}
          errors={form.errors}
          onName={form.setCardholderName}
          onNumber={form.setCardNumber}
          onExpiry={form.setExpiry}
          onCvv={form.setCvv}
          onBlur={form.blur}
        />
      </div>

      <div className="pt-2">
        <PayButton
          type="submit"
          loading={submitting}
          disabled={!form.isValid || submitting}
        >
          {buttonLabel}
        </PayButton>
        <p className="text-[11px] text-ink-faint text-center mt-3 leading-relaxed">
          By continuing, you authorise Auric to charge your card. This is a
          simulated environment — no real funds move.
        </p>
      </div>
    </form>
  );
}
