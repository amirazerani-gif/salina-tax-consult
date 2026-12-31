/**
 * app/(auth)/forgot-password.tsx
 * Asks for an email and requests a reset link (useForgotPassword). The
 * backend answers the same way whether or not the account exists, so the
 * screen then shows the server's message in place of the form.
 *
 * The emailed link opens the reset-password screen (deep link
 * UAEDesk://reset-password?token=…&email=…).
 */
export { default } from "@/screens/auth/ForgotPasswordScreen";
