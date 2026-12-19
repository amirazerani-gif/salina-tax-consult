/**
 * components/dashboard/shared/profile/phoneField.tsx
 * The phone number as the register screen has it: a country button (ISO code
 * and dial code, opening a list of the countries from /meta) next to the
 * number. Controlled: `country` is an ISO code, `number` the national number.
 */
import { Dropdown, DropdownItem } from "@/components/ui/dropdown";
import { Icon } from "@/components/ui/icon";
import { Input } from "@/components/ui/input";
import { Text } from "@/components/ui/text";
import type { Meta } from "@/hooks/resources/prod/Meta.r";
import {
  CONTROL_BORDER,
  controlMetrics,
  typography,
  useTheme,
} from "@/theme";
import React from "react";
import { Pressable, View } from "react-native";

export function PhoneField({
  countries,
  country,
  onCountryChange,
  number,
  onNumberChange,
  error,
}: {
  countries: Meta["phone_countries"];
  country: string;
  onCountryChange: (iso: string) => void;
  number: string;
  onNumberChange: (value: string) => void;
  error?: string;
}) {
  const { theme, spacing, radius } = useTheme();
  const m = controlMetrics("md");
  const selected = countries.find((c) => c.iso === country) ?? countries[0];

  return (
    <View style={{ gap: spacing.xs }}>
      <Text size="sm" weight={typography.labelWeight}>
        Phone number
      </Text>
      <View style={{ flexDirection: "row", gap: spacing.sm }}>
        <Dropdown
          panelWidth={280}
          maxHeight={300}
          trigger={({ toggle }) => (
            <Pressable
              onPress={toggle}
              accessibilityRole="button"
              accessibilityLabel={`Phone country: ${selected?.name ?? ""}`}
              style={{
                height: m.height,
                flexDirection: "row",
                alignItems: "center",
                gap: spacing.sm,
                paddingHorizontal: spacing.md,
                borderRadius: radius.sm,
                borderWidth: CONTROL_BORDER,
                borderColor: theme.borderStrong,
                backgroundColor: theme.surfaceSecondary,
              }}
            >
              <Text weight="semibold">{selected?.iso}</Text>
              <Text>{selected?.dial}</Text>
              <Icon name="chevron-down" size={16} color={theme.textSecondary} />
            </Pressable>
          )}
        >
          {countries.map((c) => (
            <DropdownItem
              key={c.iso}
              label={`${c.name}  ${c.dial}`}
              selected={c.iso === selected?.iso}
              onPress={() => onCountryChange(c.iso)}
            />
          ))}
        </Dropdown>
        <View style={{ flex: 1 }}>
          <Input
            placeholder="50 123 4567"
            value={number}
            onChangeText={onNumberChange}
            keyboardType="phone-pad"
            autoComplete="tel-national"
            textContentType="telephoneNumber"
            error={error}
          />
        </View>
      </View>
    </View>
  );
}
