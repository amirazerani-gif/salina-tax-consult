/**
 * hooks/resources/prod/CardPayment.r.ts
 * Pay a service order by card, then confirm it with the backend.
 *
 *   const { pay, checkout, paying } = useCardPayment()
 *   pay(orderId, requestId?)            fresh payment link for an unpaid order
 *   checkout(url, orderId, requestId?)  a link you already have (offer accepted, software ordered)
 *
 * The payment page opens in the app (components/dashboard/shared/checkoutHost.tsx);
 * the website handles it and the person closes the window. Then
 * POST /services/orders/{order}/verify-payment (asks Stripe, records the payment,
 * answers with the order and a `message`) is called, up to 4 times 2 s apart while
 * Stripe has not reported it yet. Every service screen is refreshed and a toast
 * shows the result.
 */
import { toast } from "@/components/ui/toast";
import { startCheckout } from "@/lib/checkout";
import { useState } from "react";
import { usePayOrder, useRefresh, useVerifyPayment } from "./Services.r";

const TRIES = 4;
const DELAY_MS = 2000;
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

export function useCardPayment() {
  const payOrder = usePayOrder();
  const verify = useVerifyPayment();
  const refresh = useRefresh();
  const [confirming, setConfirming] = useState(false);

  /** Opens a payment link you already have, then confirms. */
  async function checkout(url: string, orderId: string, requestId?: string) {
    await startCheckout(url);

    setConfirming(true);
    let paid = false;
    let message = "Payment not confirmed yet.";
    for (let i = 0; i < TRIES && !paid; i++) {
      try {
        const res = await verify.mutateAsync({ params: { path: { order: orderId } } });
        paid = res.data.status === "paid";
        message = res.message;
      } catch {
        // try again
      }
      if (!paid && i < TRIES - 1) await wait(DELAY_MS);
    }
    await refresh(requestId);
    setConfirming(false);
    if (paid) toast.success("Payment received", message);
    else toast.show({ type: "warning", title: "Payment not confirmed yet", message, duration: 6000 });
    return paid;
  }

  /** Gets a fresh payment link for an unpaid order, opens it, then confirms. */
  async function pay(orderId: string, requestId?: string) {
    try {
      const res = await payOrder.mutateAsync({ params: { path: { order: orderId } } });
      return await checkout(res.data.checkout_url, orderId, requestId);
    } catch {
      return false; // the global error toast has already explained it
    }
  }

  return { pay, checkout, paying: payOrder.isPending || confirming };
}
