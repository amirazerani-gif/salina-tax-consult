/**
 * app/(auth)/reset-password.tsx
 * Sets a new password from the link in the reset email
 * (UAEDesk://reset-password?token=…&email=…). `token` and `email` arrive as
 * route params; if either is missing (the link was typed or edited) the
 * screen shows a field for it. Success returns to log in with a toast.
 *
 * The password rules come from GET /meta, as on the register screen.
 */

export { default } from "@/screens/auth/ResetPasswordScreen";