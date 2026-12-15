/**
 * components/auth/passwordRules.tsx
 * The rule chips under a new-password field ("At least 8 characters",
 * "A letter", "A number"). The rules come from GET /meta (`password_rules`);
 * each chip turns teal once the typed password satisfies it.
 *
 *   <PasswordRules password={password} rules={meta?.password_rules} />
 */
import { Text } from "@/components/ui/text";
import {
  DEFAULT_PASSWORD_RULES,
  type Meta,
} from "@/hooks/resources/prod/Meta.r";
import { useTheme } from "@/theme";
import React from "react";
import { View } from "react-native";

export function PasswordRules({
  password,
  rules = DEFAULT_PASSWORD_RULES,
}: {
  password: string;
  rules?: Meta["password_rules"];
}) {
  const { theme, spacing } = useTheme();
  const items = [
    {
      key: "length",
      label: `At least ${rules.min_length} characters`,
      ok: password.length >= rules.min_length,
    },
    rules.letters && {
      key: "letters",
      label: "A letter",
      ok: /[A-Za-z]/.test(password),
    },
    rules.numbers && {
      key: "numbers",
      label: "A number",
      ok: /[0-9]/.test(password),
    },
  ].filter(Boolean) as { key: string; label: string; ok: boolean }[];

  return (
    <View
      style={{ flexDirection: "row", flexWrap: "wrap", gap: spacing.sm + 2 }}
    >
      {items.map((r) => (
        <View
          key={r.key}
          style={{ flexDirection: "row", alignItems: "center", gap: 6 }}
        >
          <View
            style={{
              width: 6,
              height: 6,
              borderRadius: 3,
              backgroundColor: r.ok ? theme.primary : theme.textTertiary,
            }}
          />
          <Text
            size="xs"
            style={{ color: r.ok ? theme.primary : theme.textSecondary }}
          >
            {r.label}
          </Text>
        </View>
      ))}
    </View>
  );
}
