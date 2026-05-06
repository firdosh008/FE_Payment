import { NextResponse } from "next/server";
import type { GatewayResponse } from "@/types/payment";

const PROCESSING_DELAY_MS = 2_000;
const TIMEOUT_DELAY_MS = 8_000;

const FAILURE_REASONS: ReadonlyArray<{ code: string; reason: string }> = [
  { code: "insufficient_funds", reason: "Insufficient funds" },
  { code: "card_declined", reason: "Card declined by issuing bank" },
  { code: "do_not_honor", reason: "Bank refused the transaction" },
  { code: "fraud_suspected", reason: "Transaction flagged for review" },
];

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

const randomAuthCode = () =>
  Math.random().toString(36).slice(2, 10).toUpperCase();

interface IncomingPayload {
  transactionId?: unknown;
  attempt?: unknown;
  amount?: unknown;
  currency?: unknown;
  card?: { last4?: unknown; brand?: unknown; holder?: unknown };
}

export async function POST(request: Request): Promise<NextResponse> {
  let body: IncomingPayload;
  try {
    body = (await request.json()) as IncomingPayload;
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON body" },
      { status: 400 }
    );
  }

  const transactionId =
    typeof body.transactionId === "string" ? body.transactionId : null;
  if (!transactionId) {
    return NextResponse.json(
      { error: "transactionId required" },
      { status: 400 }
    );
  }

  const roll = Math.random();

  // 15% — simulate a slow gateway. The frontend cancels via AbortController
  // at 6s, so this 8s response mimics an upstream timeout.
  if (roll < 0.15) {
    await sleep(TIMEOUT_DELAY_MS);
    const ok: GatewayResponse = {
      status: "success",
      transactionId,
      authCode: randomAuthCode(),
      processedAt: new Date().toISOString(),
    };
    return NextResponse.json(ok);
  }

  await sleep(PROCESSING_DELAY_MS);

  // 25% — explicit failure with a reason
  if (roll < 0.40) {
    const pick =
      FAILURE_REASONS[Math.floor(Math.random() * FAILURE_REASONS.length)] ??
      FAILURE_REASONS[0]!;
    const failure: GatewayResponse = {
      status: "failed",
      transactionId,
      reason: pick.reason,
      code: pick.code,
    };
    return NextResponse.json(failure, { status: 402 });
  }

  // 60% — success
  const success: GatewayResponse = {
    status: "success",
    transactionId,
    authCode: randomAuthCode(),
    processedAt: new Date().toISOString(),
  };
  return NextResponse.json(success);
}
