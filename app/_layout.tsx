/**
 * app/_layout.tsx
 * Root layout: the app's global setup and provider tree.
 *
 * Boot sequence: the splash screen stays visible until fonts are loaded and
 * the stored auth token has been read (`hydrate()`), so the route guards
 * never see an undetermined auth state. /me loads later, in the background.
 *
 * Who sees what (Stack.Protected, decided by the auth store alone):
 *   no session   (tabs) the public page, and (auth) login, register, reset
 *   session      (dashboard), and verify-email for unverified accounts
 * When the status changes (login, logout, a 401) the router swaps the two
 * sets by itself, so no screen has to navigate after signing in or out.
 * no-internet and modal are reachable in both states.
 * The fonts to load are `appFonts` in theme/typography.ts.
 *
 * Provider tree: gestures > keyboard > query client > safe area > navigation theme.
 * <ErrorToastListener /> and <ToastHost /> sit inside it to display global
 * errors. useConnectivityGuard sends the user to /no-internet while offline
 * and back to the previous route when the connection returns.
 *
 * To add a global provider, wrap it inside RootLayoutNav. Register new
 * top-level routes as <Stack.Screen /> entries inside the right
 * <Stack.Protected> below.
 */
import { CheckoutHost } from "@/components/dashboard/shared/checkoutHost";
import { ToastHost } from "@/components/ui/toast";
import { ErrorToastListener } from "@/hooks/core/useErrorListener";
import { queryClient, useAppFocus } from "@/lib/queryClient";
import { useAuthStore } from "@/stores/prod/auth.store";
import { appFonts, darkTheme, lightTheme, useTheme } from "@/theme";
import NetInfo from "@react-native-community/netinfo";
import { QueryClientProvider } from "@tanstack/react-query";
import { useFonts } from "expo-font";
import {
  DarkTheme,
  DefaultTheme,
  Stack,
  ThemeProvider,
  useRouter,
  useSegments,
  type Theme,
} from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useEffect, useRef } from "react";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { KeyboardProvider } from "react-native-keyboard-controller";
import { SafeAreaProvider } from "react-native-safe-area-context";

// Silence console output in production builds.
if (!__DEV__) {
  console.log = () => {};
  console.warn = () => {};
  console.error = () => {};
}

// Connectivity is verified against a real endpoint, not just the radio state.
NetInfo.configure({
  reachabilityUrl: "https://clients3.google.com/generate_204",
  reachabilityTest: async (r) => r.status === 204,
  reachabilityRequestTimeout: 15_000,
  reachabilityShortTimeout: 5_000,
  reachabilityLongTimeout: 60_000,
});

export { ErrorBoundary } from "expo-router";
/**
 * Where a guarded screen falls back to. A signed-out user who lands on a path
 * that belongs to the signed-in side (both (tabs)/index and (dashboard)/index
 * are "/") is redirected to the anchor, so it must be the public page.
 * Without it expo-router picks the first screen alphabetically, which is
 * (auth), and the user lands on the login screen. A signed-in user never gets
 * here: (tabs) is guarded for them, so they fall back to (dashboard).
 */
export const unstable_settings = {
  anchor: "(tabs)",
};

SplashScreen.preventAutoHideAsync();

// ─── Root ─────────────────────────────────────────────────────
// Gates rendering on fonts and the auth token; hides the splash when both are ready.
export default function RootLayout() {
  const [loaded, error] = useFonts(appFonts);
  const authStatus = useAuthStore((s) => s.status);

  useEffect(() => {
    void useAuthStore.getState().hydrate();
  }, []);

  useEffect(() => {
    if (error) throw error;
  }, [error]);

  const ready = loaded && authStatus !== "loading";
  useEffect(() => {
    if (ready) SplashScreen.hideAsync();
  }, [ready]);

  if (!ready) return null;
  return <RootLayoutNav />;
}

// ─── Connectivity guard ───────────────────────────────────────
// Redirects to /no-internet when offline and restores the last route on reconnect.
function useConnectivityGuard() {
  const router = useRouter();
  const segments = useSegments();
  const lastOnlineRoute = useRef<string>("/");

  useEffect(() => {
    return NetInfo.addEventListener((state) => {
      if (state.isConnected === null || state.isInternetReachable === null)
        return;

      const isOffline =
        state.isConnected === false || state.isInternetReachable === false;
      const onNoInternet = segments.join("/").includes("no-internet");

      if (isOffline && !onNoInternet) {
        lastOnlineRoute.current = "/" + segments.join("/");
        router.replace("/no-internet");
      }
      if (!isOffline && onNoInternet) {
        router.replace(lastOnlineRoute.current as any);
      }
    });
  }, [segments]);
}

// ─── Navigation theme ─────────────────────────────────────────
// React Navigation paints its own background behind screens during
// transitions; point it at the app tokens so there is no flash of another color.
const navLight: Theme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: lightTheme.primary,
    background: lightTheme.background,
    card: lightTheme.surface,
    text: lightTheme.textPrimary,
    border: lightTheme.border,
  },
};
const navDark: Theme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    primary: darkTheme.primary,
    background: darkTheme.background,
    card: darkTheme.surface,
    text: darkTheme.textPrimary,
    border: darkTheme.border,
  },
};

// ─── Nav tree ─────────────────────────────────────────────────
// Providers, the root Stack and the global error toasts.
function RootLayoutNav() {
  const { isDark } = useTheme();
  const isAuthed = useAuthStore((s) => s.status === "authed");
  useConnectivityGuard();
  useAppFocus();

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <KeyboardProvider>
        <QueryClientProvider client={queryClient}>
          <SafeAreaProvider>
            <ThemeProvider value={isDark ? navDark : navLight}>
              <Stack
                screenOptions={{
                  headerShown: false,
                  gestureEnabled: true,
                  gestureDirection: "horizontal",
                  animation: "slide_from_right",
                }}
              >
                {/* Public side: only while there is no session. */}
                <Stack.Protected guard={!isAuthed}>
                  <Stack.Screen name="(tabs)" />
                  <Stack.Screen name="(auth)" />
                </Stack.Protected>

                {/* Signed-in side: only while there is a session. */}
                <Stack.Protected guard={isAuthed}>
                  <Stack.Screen name="(dashboard)" />
                  <Stack.Screen
                    name="verify-email"
                    options={{ gestureEnabled: false }}
                  />
                </Stack.Protected>

                <Stack.Screen
                  name="no-internet"
                  options={{
                    headerShown: false,
                    gestureEnabled: false,
                    animation: "fade",
                  }}
                />
                <Stack.Screen
                  name="modal"
                  options={{ presentation: "modal" }}
                />
              </Stack>
              <ErrorToastListener />
              <CheckoutHost />
              <ToastHost />
            </ThemeProvider>
          </SafeAreaProvider>
        </QueryClientProvider>
      </KeyboardProvider>
    </GestureHandlerRootView>
  );
}
