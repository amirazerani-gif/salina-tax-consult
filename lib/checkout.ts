/**
 * lib/checkout.ts
 * The secure payment page (the backend's `checkout_url`, Stripe) opens inside
 * the app, in <CheckoutHost /> (mounted once in app/_layout.tsx).
 *
 *   await startCheckout(url)
 *
 * The website handles the payment itself and shows its own success page; the
 * person closes the window when they are done. The promise resolves then.
 * Confirming the payment is the caller's job (useCardPayment).
 */
import { useSyncExternalStore } from "react";

export type CheckoutSession = { url: string; resolve: () => void };

let current: CheckoutSession | null = null;
const listeners = new Set<() => void>();

function set(next: CheckoutSession | null) {
  current = next;
  listeners.forEach((l) => l());
}

export function startCheckout(url: string) {
  if (!/^https:\/\//i.test(url)) return Promise.resolve();
  current?.resolve();
  return new Promise<void>((resolve) => set({ url, resolve }));
}

export function finishCheckout() {
  const session = current;
  set(null);
  session?.resolve();
}

export function useCheckoutSession() {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => current,
    () => null,
  );
}
