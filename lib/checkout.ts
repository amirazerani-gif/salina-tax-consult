/**
 * lib/checkout.ts
 * Opens Stripe's secure payment page (the backend's `checkout_url`) in the
 * system browser sheet. Stripe redirects to the web app when it is done, so
 * the app does not need to catch the return: the screen that asked to pay
 * keeps re-checking the order until the backend says it is paid (see
 * useServiceRequest's polling).
 *
 *   await openCheckout(res.data.checkout_url)
 */
import * as WebBrowser from "expo-web-browser";

export async function openCheckout(url: string) {
  if (!/^https:\/\//i.test(url)) return;
  await WebBrowser.openBrowserAsync(url, {
    presentationStyle: WebBrowser.WebBrowserPresentationStyle.FULL_SCREEN,
    dismissButtonStyle: "close",
  });
}
