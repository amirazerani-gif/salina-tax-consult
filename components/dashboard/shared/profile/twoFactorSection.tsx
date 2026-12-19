/**
 * components/dashboard/shared/profile/twoFactorSection.tsx
 * "Two-factor authentication": protects the account with a code from an
 * authenticator app. It follows GET /settings/two-factor:
 *
 *   not enabled   a shield, "Not enabled." and "Confirm your password to
 *                 begin" → "Set up two-factor authentication"; the backend
 *                 answers with the QR code and key (TwoFactorSetup), and
 *                 the first valid code turns it on and shows the recovery
 *                 codes (RecoveryCodes)
 *   enabled       "Enabled", how many recovery codes are left, and, each
 *                 behind a password: regenerate the recovery codes, or
 *                 disable two-factor
 *
 * `required` (an organization role needs it) is shown as a note. The local
 * `step` only holds what the backend sends once: the setup secret and
 * freshly issued recovery codes.
 */
import { Badge } from "@/components/ui/badge";
import { Icon } from "@/components/ui/icon";
import { Text } from "@/components/ui/text";
import { toast } from "@/components/ui/toast";
import {
  useDisableTwoFactor,
  useRegenerateRecoveryCodes,
  useStartTwoFactor,
  useTwoFactor,
} from "@/hooks/resources/prod/Settings.r";
import { useTheme } from "@/theme";
import React, { useState } from "react";
import { ActivityIndicator, View } from "react-native";
import { PasswordAction } from "./passwordAction";
import { RecoveryCodes } from "./recoveryCodes";
import { SectionCard } from "./sectionCard";
import { TwoFactorSetup, type TwoFactorSetupData } from "./twoFactorSetup";

type Step =
  | { kind: "idle" }
  | { kind: "setup"; setup: TwoFactorSetupData }
  | { kind: "codes"; codes: string[] }
  | { kind: "regenerate" }
  | { kind: "disable" };

export function TwoFactorSection() {
  const { theme, spacing } = useTheme();
  const { data, isPending, isError, refetch } = useTwoFactor();
  const start = useStartTwoFactor();
  const regenerate = useRegenerateRecoveryCodes();
  const disable = useDisableTwoFactor();
  const [step, setStep] = useState<Step>({ kind: "idle" });
  const idle = () => setStep({ kind: "idle" });

  let body: React.ReactNode;
  if (isPending) {
    body = <ActivityIndicator color={theme.primary} />;
  } else if (isError || !data) {
    body = (
      <Text size="sm" dim onPress={() => void refetch()}>
        We couldn't load this. Tap to try again.
      </Text>
    );
  } else if (step.kind === "codes") {
    body = <RecoveryCodes codes={step.codes} onDone={idle} />;
  } else if (step.kind === "setup") {
    body = (
      <TwoFactorSetup
        setup={step.setup}
        onConfirmed={(codes) => setStep({ kind: "codes", codes })}
        onCancel={idle}
      />
    );
  } else if (data.enabled) {
    body = (
      <View style={{ gap: spacing.md }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.sm }}>
          <Icon name="shield-checkmark-outline" size={20} color={theme.success} />
          <Badge label="Enabled" tone="success" />
          <Text size="sm" dim>
            {data.recovery_codes_remaining} recovery codes left
          </Text>
        </View>
        {step.kind === "regenerate" ? (
          <PasswordAction
            label="Confirm your password to get new recovery codes"
            buttonTitle="Regenerate recovery codes"
            pending={regenerate.isPending}
            error={regenerate.error}
            onSubmit={(password) =>
              regenerate.mutate(
                { body: { password } },
                { onSuccess: (res) => setStep({ kind: "codes", codes: res.data.recovery_codes }) },
              )
            }
          />
        ) : step.kind === "disable" ? (
          <PasswordAction
            label="Confirm your password to turn two-factor off"
            buttonTitle="Disable two-factor authentication"
            destructive
            pending={disable.isPending}
            error={disable.error}
            onSubmit={(password) =>
              disable.mutate(
                { body: { password } },
                {
                  onSuccess: (res) => {
                    toast.success("Two-factor disabled", res.message);
                    idle();
                  },
                },
              )
            }
          />
        ) : (
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: spacing.sm }}>
            <Text
              size="sm"
              medium
              style={{ color: theme.primary }}
              onPress={() => setStep({ kind: "regenerate" })}
            >
              Regenerate recovery codes
            </Text>
            <Text
              size="sm"
              medium
              style={{ color: theme.error }}
              onPress={() => setStep({ kind: "disable" })}
            >
              Disable
            </Text>
          </View>
        )}
      </View>
    );
  } else {
    body = (
      <View style={{ gap: spacing.md }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.sm }}>
          <Icon name="shield-outline" size={20} color={theme.secondary} />
          <Text size="sm">Not enabled.</Text>
        </View>
        {data.required ? (
          <Text size="sm" style={{ color: theme.secondary }}>
            Your role requires two-factor authentication before you can use
            your organization.
          </Text>
        ) : null}
        <PasswordAction
          label="Confirm your password to begin"
          buttonTitle="Set up two-factor authentication"
          pending={start.isPending}
          error={start.error}
          onSubmit={(password) =>
            start.mutate(
              { body: { password } },
              { onSuccess: (res) => setStep({ kind: "setup", setup: res.data }) },
            )
          }
        />
      </View>
    );
  }

  return (
    <SectionCard
      title="Two-factor authentication"
      description="Protect your account with a code from an authenticator app (Google Authenticator, Microsoft Authenticator, 1Password, etc.)"
    >
      {body}
    </SectionCard>
  );
}
