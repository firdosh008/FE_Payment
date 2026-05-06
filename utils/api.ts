import type { GatewayResponse, PaymentPayload } from "@/types/payment";

export class PaymentTimeoutError extends Error {
  constructor() {
    super("Payment request timed out");
    this.name = "PaymentTimeoutError";
  }
}

export class PaymentNetworkError extends Error {
  constructor(message = "Network error — please check your connection") {
    super(message);
    this.name = "PaymentNetworkError";
  }
}

export const PAYMENT_TIMEOUT_MS = 6_000;

export async function submitPayment(
  payload: PaymentPayload,
  signal: AbortSignal
): Promise<GatewayResponse> {
  let response: Response;
  try {
    response = await fetch("/api/pay", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Idempotency-Key": payload.transactionId,
      },
      body: JSON.stringify(payload),
      signal,
    });
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") {
      throw new PaymentTimeoutError();
    }
    throw new PaymentNetworkError();
  }

  if (response.status === 402 || response.ok) {
    try {
      return (await response.json()) as GatewayResponse;
    } catch {
      throw new PaymentNetworkError("Gateway returned an invalid response");
    }
  }

  throw new PaymentNetworkError(
    `Gateway error (${response.status}). Please try again.`
  );
}
