/**
 * app/verify-email.tsx
 * Route file for the email-verification gate. It sits at the root, inside the
 * signed-in part of the stack: a user who registered is already signed in but
 * must verify their email before the dashboards open. The dashboard layout
 * sends unverified users here.
 */
export { default } from "@/screens/auth/VerifyEmailScreen";
