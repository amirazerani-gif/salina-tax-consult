/**
 * app/(auth)/register.tsx
 * Create-account screen, wired to useRegister().
 *
 * The phone country list and the password rules come from GET /meta
 * (useMeta). Until /meta arrives the form uses the default country (AE) and
 * the default rules, so it is usable offline-first and never blocks.
 *
 * Success: the register call signs the user in (the backend returns a token),
 * the root layout swaps this screen for the dashboard, and the dashboard
 * gate sends the unverified account to /verify-email.
 *
 * Errors: 422 field errors show under their field (first_name, last_name,
 * email, phone, phone_country, password); anything else shows under the form.
 */

export { default } from "@/screens/auth/RegisterScreen";