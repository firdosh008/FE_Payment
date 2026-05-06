# Auric Pay — Payment Gateway (Next.js)

A self-contained payment gateway UI built with **Next.js 15 (App Router)**,
**TypeScript**, and **Zustand**. The gateway itself is mocked via a Next.js
Route Handler — no third-party payment SDK is used.

> Demo aesthetic: late-night fintech editorial. Fraunces (display) +
> Plus Jakarta Sans (UI) + JetBrains Mono (numbers), warm dark surfaces,
> single amber accent.

## Quick start

```bash
npm install
npm run dev
# → http://localhost:3000
```

Production build:

```bash
npm run build && npm start
```

Type check:

```bash
npm run typecheck
```

## What it does

- Real-time, per-field validation (errors appear on type or blur — never all
  at once on submit). Submit button is disabled until the form is fully valid.
- Card number auto-formats with spaces (`4242 4242 4242 4242`, or 4-6-5 for
  Amex). Card type (Visa / Mastercard / Amex) is detected from the BIN and
  shown as a badge inside the field.
- Live card preview that updates as you type — including the holographic
  card face, chip, brand mark, name, and expiry.
- Currency selector for INR / USD with proper locale-aware formatting.
- Full payment lifecycle: `idle → processing → success | failed | timeout`,
  each with a distinct full-takeover result screen.
- Mock gateway at `POST /api/pay` returns success ~60%, failure ~25% (with
  one of several plausible reasons), and a delayed 8s response ~15%.
- The frontend cancels at **6 seconds via `AbortController`** so the 8s
  delay manifests as a Timeout state.
- Retry up to **3 attempts per transaction**. The transaction ID stays the
  same across retries (idempotency) so history shows one entry, not three.
  After 3 failed attempts, the retry button is disabled and a final-failure
  copy is shown.
- Transaction history persists across page refreshes via `localStorage` and
  is rendered chronologically. Click any row to inspect details.

## Architecture

```
app/
  api/pay/route.ts      Mock gateway (60% success / 25% fail / 15% timeout)
  layout.tsx            Fonts, metadata, viewport
  page.tsx              Renders <PaymentApp />
  globals.css           Tokens, card-face gradient, animations, scrollbar

components/
  PaymentApp.tsx        Top-level page (header, hero, history, modals)
  PaymentForm.tsx       Form layout + submit handler (uses both hooks)
  CardInput.tsx         Name / number / expiry / CVV inputs
  AmountField.tsx       Amount + INR/USD selector
  CardPreview.tsx       Live card preview
  StatusScreen.tsx      Processing / Success / Failed / Timeout takeovers
  TransactionHistory.tsx
  TransactionDetail.tsx
  Field.tsx             Input primitive — labels, aria-describedby, errors
  PayButton.tsx
  BrandMark.tsx         Inline SVG marks for Visa / Mastercard / Amex

hooks/
  usePaymentForm.ts     Form state + per-field validation
  usePayment.ts         Orchestrates send/retry/cancel + AbortController

store/
  paymentStore.ts       Zustand store: status, pending, history

utils/
  cardFormat.ts         BIN detection, formatting helpers
  cardValidation.ts     Luhn + per-field validators
  currency.ts           Money formatters
  api.ts                fetch wrapper with timeout / error classification
  storage.ts            localStorage load/save with shape-guards

types/payment.ts        Shared types: PaymentPayload, Transaction, …
```

### State management

I went with **Zustand** over Redux Toolkit. The whole payment lifecycle plus
history fits in one slice; Redux's reducer/action ceremony would be pure
overhead. Zustand also keeps the `useStore(selector)` pattern colocated with
the component, which makes selectors easier to spot in code review.

Local form state lives in `useState` inside `usePaymentForm` — the global
store only sees the *outcome* (a Transaction record) and the in-flight
status. That keeps the store small and avoids re-rendering history rows
every keystroke.

### Idempotency

A transaction ID is generated **before the first attempt** with
`crypto.randomUUID()` and is reused for every retry of the same logical
payment. The ID is sent in both the JSON body and an `Idempotency-Key`
header so a real server could deduplicate. The store upserts on this ID, so
the history list shows a single row that updates its `attempts` count and
final status.

### Timeout handling

`usePayment` creates an `AbortController` and a `setTimeout(6000)` that
calls `controller.abort()`. The fetch wrapper distinguishes the resulting
`AbortError` from a network error and surfaces a `PaymentTimeoutError`,
which the store maps to the `timeout` status. The route handler's 15%-of-
the-time 8s sleep is what actually trips this in practice.

### Validation

`validateAll` runs on every keystroke for *all* fields — but errors are
only **displayed** for fields the user has touched (typed in or blurred).
The submit button is bound to the unfiltered result so it stays disabled
until the entire form is valid. Card numbers go through a Luhn check;
expiries reject any month/year that has already ended; CVV length adapts to
Amex (4) vs everything else (3).

### Accessibility

- Every input has a visible `<label>` linked via `htmlFor`/`id`.
- Error messages use `role="alert"` and are linked through
  `aria-describedby`. `aria-invalid` flips on the input when the error is
  present.
- The processing/result screens are an `aria-modal` region with `aria-live`,
  and focus moves to the primary action when shown.
- After dismissing a result, focus returns to the page heading so keyboard
  users keep their place.
- Every interactive element has a visible focus ring (`.focus-ring`).
- `prefers-reduced-motion` disables the shimmer/breathe/spin animations.

### Responsiveness

The layout is a single 2-column grid: form (left, fluid) and a sticky
right rail (440px max) holding card preview, transaction history, and
"how it works". Below `lg` it collapses to a single column with the card
preview centered above the activity panel. Tested visually at 375px
(iPhone SE) and 1280px+ (laptop).

### Theming

Light + dark themes are wired through CSS variables (RGB triplets so
Tailwind's `bg-surface/40` alpha shorthand works). The active theme is
toggled via a `.dark` class on `<html>` and persisted in `localStorage`
under `auric-pay::theme::v1`. An inline bootstrap script in `<head>`
applies the persisted (or system-preference) theme **before** React
hydrates so there's no FOUC on reload. The card preview is intentionally
dark-faced in both themes — it's meant to look like a real plastic card
sitting on the page.

## Assumptions

- A real gateway would never accept the card details over a mock JSON
  endpoint, so the route handler only receives metadata: amount, currency,
  the card brand, and the last 4 digits. The full PAN, CVV, and expiry never
  leave the browser. This is closer to how a tokenizing gateway actually
  works than naively POSTing the card.
- "Approximately 2 seconds processing" is implemented as exactly 2000ms;
  the 8s timeout path is exactly 8000ms. The 6s client-side abort fires
  reliably before the 8s response would arrive.
- Currencies are limited to INR + USD per the brief. Adding another is one
  entry in `utils/currency.ts`.
- Transaction history is stored unencrypted in `localStorage`. In a real
  deployment this would belong on the server keyed by user ID.
- "Currently online" gateway badge is purely cosmetic — there's no actual
  health check.
