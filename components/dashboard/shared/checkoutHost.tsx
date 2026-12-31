/**
 * components/dashboard/shared/checkoutHost.tsx
 * The in-app payment window: the payment page in a WebView. Mounted once
 * (app/_layout.tsx); opened by `startCheckout(url)` in lib/checkout.ts. The
 * website handles the payment and its own success page; the person closes the
 * window, and useCardPayment then confirms the payment with the backend.
 */
import { Modal } from "@/components/ui/modal";
import { finishCheckout, useCheckoutSession } from "@/lib/checkout";
import { useTheme } from "@/theme";
import React from "react";
import { ActivityIndicator, View } from "react-native";
import WebView from "react-native-webview";

export function CheckoutHost() {
  const session = useCheckoutSession();
  const { theme } = useTheme();

  return (
    <Modal
      visible={!!session}
      variant="fullscreen"
      contentPadding={0}
      onClose={finishCheckout}
      title="Secure checkout"
    >
      <View style={{ flex: 1, backgroundColor: theme.background }}>
        {session ? (
          <WebView
            source={{ uri: session.url }}
            style={{ flex: 1, backgroundColor: theme.background }}
            javaScriptEnabled
            domStorageEnabled
            sharedCookiesEnabled
            startInLoadingState
            renderLoading={() => (
              <View
                style={{
                  position: "absolute",
                  inset: 0,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <ActivityIndicator color={theme.primary} />
              </View>
            )}
          />
        ) : null}
      </View>
    </Modal>
  );
}
