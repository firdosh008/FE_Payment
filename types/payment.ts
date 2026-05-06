export type Currency = "INR" | "USD";

export type CardType = "visa" | "mastercard" | "amex" | "unknown";

export type PaymentStatus =
  | "idle"
  | "processing"
  | "success"
  | "failed"
  | "timeout";

export interface CardDetails {
  cardholderName: string;
  cardNumber: string;
  expiry: string;
  cvv: string;
}

export interface PaymentPayload {
  transactionId: string;
  attempt: number;
  amount: number;
  currency: Currency;
  card: {
    last4: string;
    brand: CardType;
    holder: string;
  };
}

export interface GatewaySuccess {
  status: "success";
  transactionId: string;
  authCode: string;
  processedAt: string;
}

export interface GatewayFailure {
  status: "failed";
  transactionId: string;
  reason: string;
  code: string;
}

export type GatewayResponse = GatewaySuccess | GatewayFailure;

export interface Transaction {
  id: string;
  amount: number;
  currency: Currency;
  status: PaymentStatus;
  cardLast4: string;
  cardBrand: CardType;
  cardholderName: string;
  attempts: number;
  createdAt: number;
  updatedAt: number;
  reason?: string;
  authCode?: string;
}

export type FormErrors = Partial<Record<keyof CardDetails | "amount", string>>;
export type FormTouched = Partial<Record<keyof CardDetails | "amount", boolean>>;
