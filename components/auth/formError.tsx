/**
 * components/auth/formError.tsx
 * Inline error handling shared by the auth forms.
 *
 *   const { fields, general } = inlineErrors(error);
 *   <Input error={fields.email} … />
 *   <FormError message={general} />
 *
 * Only 4xx errors are shown inline. 5xx and network failures are toasted
 * globally, so `inlineErrors` ignores them. `fields` holds the first message
 * per field; `general` is the message to show under the form when the server
 * named no field (wrong credentials, expired link, rate limit…).
 */
import { isApiError } from "@/api/errors";
import { Text } from "@/components/ui/text";
import { useTheme } from "@/theme";
import React from "react";

export function inlineErrors(error: unknown) {
  const e = isApiError(error) && error.status < 500 ? error : null;
  const fields = e?.fieldErrors ?? {};
  const general = e && Object.keys(fields).length === 0 ? e.message : null;
  return { fields, general, status: e?.status ?? null };
}

export function FormError({ message }: { message?: string | null }) {
  const { theme } = useTheme();
  if (!message) return null;
  return (
    <Text size="sm" accessibilityRole="alert" style={{ color: theme.error }}>
      {message}
    </Text>
  );
}
