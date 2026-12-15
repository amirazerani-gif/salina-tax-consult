/**
 * app/(auth)/login.tsx
 * Log-in screen, wired to useLogin().
 *
 * Success: when the account has no two-factor, the session starts and the
 * root layout swaps this screen for the dashboard, so nothing navigates here.
 * When two-factor is on, useLogin returns a challenge token and this screen
 * pushes /two-factor with it.
 *
 * Errors: a 4xx is shown inline (per field when the server names the field,
 * otherwise as one message under the form). 5xx and network failures are
 * toasted globally.
 */
export { default } from "@/screens/auth/LoginScreen";