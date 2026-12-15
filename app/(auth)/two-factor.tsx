/**
 * app/(auth)/two-factor.tsx
 * Second step of a login when the account has two-factor enabled. It receives
 * the short-lived `challenge` token (and the Remember-me choice) as route
 * params from the login screen, and exchanges it plus a code for the session.
 *
 * The user can switch to a recovery code. A bad code answers 422 and is shown
 * inline; an expired challenge answers a 4xx message and the user goes back to
 * log in again. Reaching this screen without a challenge returns to login.
 */
export { default } from "@/screens/auth/TwoFactorScreen";