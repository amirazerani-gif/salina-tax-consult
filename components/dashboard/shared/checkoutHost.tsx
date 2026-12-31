/**
 * components/dashboard/shared/checkoutHost.tsx
 * The in-app payment window. Mounted once (app/_layout.tsx); opened by
 * `startCheckout(url, verify)` in lib/checkout.ts.
 *
 *   paying       the payment page in a WebView
 *   confirming   the page returned to the app (a `salina://` link, localhost, or
 *                a path with success / complete / paid / confirmed / received):
 *                "Confirming your payment", asking the backend up to 8 times, 1.5 s apart.
 *                Whatever the return page is called, every page that loads outside
 *                Stripe is also checked once, silently; the first time the backend
 *                says paid, the window goes to "Payment complete" and closes
 *   complete     "Payment complete", closes by itself after a moment
 *   not confirmed  the message from the backend, with "Back to payment" and "Close"
 *
 * Closing the window while paying just closes it; the caller (useCardPayment)
 * checks the order once more.
 */
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { Modal } from "@/components/ui/modal";
import { Text } from "@/components/ui/text";
import { finishCheckout, useCheckoutSession } from "@/lib/checkout";
import { useTheme } from "@/theme";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { ActivityIndicator, View } from "react-native";
import WebView from "react-native-webview";

const RETRIES = 8;
const RETRY_DELAY = 1500;
const SUCCESS_DISPLAY_MS = 2200;

type Phase = "paying" | "confirming" | "complete" | "failed";

const hostOf = (url: string) => {
  try {
    return new URL(url).hostname.toLowerCase();
  } catch {
    return "";
  }
};
const isLocal = (url: string) => ["localhost", "127.0.0.1", "0.0.0.0", "::1"].includes(hostOf(url));
const isAppLink = (url: string) => /^salina:\/\//i.test(url);
const isReturnPath = (url: string) => {
  try {
    const u = new URL(url);
    return /success|complete|paid|confirmed|receiv|thank/i.test(u.pathname + u.search);
  } catch {
    return false;
  }
};
const isStripe = (url: string) => {
  const h = hostOf(url);
  return h === "stripe.com" || h.endsWith(".stripe.com") || h === "stripe.network" || h.endsWith(".stripe.network");
};

export function CheckoutHost() {
  const session = useCheckoutSession();
  const { theme, spacing, radius } = useTheme();
  const [phase, setPhase] = useState<Phase>("paying");
  const [problem, setProblem] = useState<string | null>(null);
  const active = useRef(false);
  const confirming = useRef(false);
  const probing = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    active.current = !!session;
    confirming.current = false;
    setPhase("paying");
    setProblem(null);
    return () => {
      active.current = false;
      if (timer.current) clearTimeout(timer.current);
    };
  }, [session]);

  const confirm = useCallback(async (): Promise<void> => {
    if (!session || confirming.current) return;
    confirming.current = true;
    setPhase("confirming");
    setProblem(null);
    for (let i = 0; i < RETRIES; i++) {
      if (!active.current) return;
      let paid = false;
      try {
        paid = await session.verify();
      } catch {
        paid = false;
      }
      if (!active.current) return;
      if (paid) {
        setPhase("complete");
        timer.current = setTimeout(() => finishCheckout(true), SUCCESS_DISPLAY_MS);
        return;
      }
      if (i < RETRIES - 1) await new Promise((r) => setTimeout(r, RETRY_DELAY));
    }
    confirming.current = false;
    setProblem("Payment isn't confirmed yet. If you were charged it will show on your order shortly.");
    setPhase("failed");
  }, [session]);

  const onWebError = (): void => {
    void confirm();
  };

  // A page outside Stripe loaded (the site's own "payment received" page, whatever
  // its address): ask the backend once. Paid means we are done; otherwise it may be
  // a bank's 3-D Secure page, so leave the person where they are.
  const probe = async (): Promise<void> => {
    if (!session || probing.current || confirming.current) return;
    probing.current = true;
    try {
      if (await session.verify()) {
        confirming.current = true;
        setPhase("complete");
        timer.current = setTimeout(() => finishCheckout(true), SUCCESS_DISPLAY_MS);
      }
    } catch {
      // not paid yet
    } finally {
      probing.current = false;
    }
  };

  const onNavigation = (nav: { url: string; loading?: boolean }): void => {
    if (isStripe(nav.url) || nav.loading) return;
    if (isLocal(nav.url) || isAppLink(nav.url) || isReturnPath(nav.url)) void confirm();
    else void probe();
  };

  const centered = {
    flex: 1,
    alignItems: "center" as const,
    justifyContent: "center" as const,
    padding: spacing.md,
    gap: spacing.md,
  };

  return (
    <Modal
      visible={!!session}
      variant="fullscreen"
      contentPadding={0}
      onClose={() => finishCheckout(phase === "complete")}
      title={phase === "complete" ? "Payment complete" : "Secure checkout"}
    >
      <View style={{ flex: 1, backgroundColor: theme.background }}>
        {session && phase === "paying" ? (
          <WebView
            source={{ uri: session.url }}
            style={{ flex: 1, backgroundColor: theme.background }}
            javaScriptEnabled
            domStorageEnabled
            sharedCookiesEnabled
            startInLoadingState
            renderLoading={() => (
              <View style={[centered, { position: "absolute", inset: 0 }]}>
                <ActivityIndicator color={theme.primary} />
              </View>
            )}
            onNavigationStateChange={onNavigation}
            onLoadEnd={(e) => onNavigation({ url: e.nativeEvent.url, loading: false })}
            onShouldStartLoadWithRequest={(req) => {
              if (isAppLink(req.url) || isLocal(req.url)) {
                void confirm();
                return false;
              }
              return true;
            }}
            onError={onWebError}
          />
        ) : null}

        {phase === "confirming" ? (
          <View style={centered}>
            <ActivityIndicator color={theme.primary} />
            <Text family="heading" size="xl" style={{ textAlign: "center" }}>
              Confirming your payment
            </Text>
            <Text dim style={{ textAlign: "center" }}>
              Please wait while we securely check your payment.
            </Text>
          </View>
        ) : null}

        {phase === "complete" ? (
          <View style={[centered, { backgroundColor: `${theme.success}1F` }]} accessibilityRole="alert">
            <View
              style={{
                width: 88,
                height: 88,
                borderRadius: radius.full,
                alignItems: "center",
                justifyContent: "center",
                borderWidth: 1,
                borderColor: theme.success,
              }}
            >
              <Icon name="checkmark-circle" size={64} color={theme.success} />
            </View>
            <Text family="heading" size="xl" style={{ textAlign: "center" }}>
              Payment complete
            </Text>
            <Text dim style={{ textAlign: "center" }}>
              Your payment was successful. Taking you back to the app…
            </Text>
          </View>
        ) : null}

        {phase === "failed" ? (
          <View style={centered}>
            <Text family="heading" size="xl" style={{ textAlign: "center" }}>
              Payment not confirmed
            </Text>
            <Text dim style={{ textAlign: "center" }}>
              {problem}
            </Text>
            <View style={{ alignSelf: "stretch", gap: spacing.sm }}>
              <Button title="Back to payment" onPress={() => setPhase("paying")} />
              <Button title="Close" variant="outline" onPress={() => finishCheckout(false)} />
            </View>
          </View>
        ) : null}
      </View>
    </Modal>
  );
}
