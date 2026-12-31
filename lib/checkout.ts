/**
 * lib/checkout.ts
 * The secure payment page (the backend's `checkout_url`, Stripe) opens inside
 * the app, in <CheckoutHost /> (mounted once in app/_layout.tsx).
 *
 *   const paid = await startCheckout(url, verify)
 *
 * `verify` asks the backend whether the order is paid (POST
 * /services/orders/{order}/verify-payment). The host calls it when the payment
 * page returns to the app, and keeps asking for a few seconds while it waits
 * for Stripe. The promise resolves with `true` when it was confirmed, `false`
 * when the person closed the window or it was not confirmed.
 */
import { useSyncExternalStore } from "react";

export type CheckoutSession = {
  url: string;
  verify: () => Promise<boolean>;
  resolve: (paid: boolean) => void;
};

let current: CheckoutSession | null = null;
const listeners = new Set<() => void>();

function set(next: CheckoutSession | null) {
  current = next;
  listeners.forEach((l) => l());
}

export function startCheckout(url: string, verify: () => Promise<boolean>) {
  if (!/^https:\/\//i.test(url)) return Promise.resolve(false);
  current?.resolve(false);
  return new Promise<boolean>((resolve) => set({ url, verify, resolve }));
}

export function finishCheckout(paid: boolean) {
  const session = current;
  set(null);
  session?.resolve(paid);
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
