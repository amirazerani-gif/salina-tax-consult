/**
 * hooks/resources/prod/CardPayment.r.ts
 * Pay a service order by card, then confirm it with the backend.
 *
 *   const { pay, checkout, paying } = useCardPayment()
 *   pay(orderId, requestId?)            fresh payment link for an unpaid order
 *   checkout(url, orderId, requestId?)  a link you already have (offer accepted, software ordered)
 *
 * The payment page opens in the app (components/dashboard/shared/checkoutHost.tsx).
 * When it returns, the host confirms the payment with POST
 * /services/orders/{order}/verify-payment (asks Stripe, records it, answers with
 * the order and a `message`) and shows "Payment complete". If the person closed
 * the window instead, the order is checked once more here. Then every service
 * screen is refreshed and a toast shows the result.
 */
import { toast } from "@/components/ui/toast";
import { startCheckout } from "@/lib/checkout";
import { useState } from "react";
import { usePayOrder, useRefresh, useVerifyPayment } from "./Services.r";

export function useCardPayment() {
  const payOrder = usePayOrder();
  const verify = useVerifyPayment();
  const refresh = useRefresh();
  const [confirming, setConfirming] = useState(false);

  /** Opens a payment link you already have, then confirms. */
  async function checkout(url: string, orderId: string, requestId?: string) {
    let message = "Payment not confirmed yet.";
    const verifyOnce = async () => {
      const res = await verify.mutateAsync({ params: { path: { order: orderId } } });
      message = res.message;
      return res.data.status === "paid";
    };
    let paid = await startCheckout(url, verifyOnce);
    if (!paid) {
      setConfirming(true);
      paid = await verifyOnce().catch(() => false);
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
