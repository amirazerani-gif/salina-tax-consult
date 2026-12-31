/** E-invoicing jobs: the company's TrustBill keys, live or sandbox. Empty fields keep what is stored. */
import { isApiError } from "@/api/errors";
import { FormError } from "@/components/auth/formError";
import { InfoRow } from "@/components/dashboard/shared/sectionCard";
import { Button } from "@/components/ui/button";
import { Chip } from "@/components/ui/chip";
import { Input } from "@/components/ui/input";
import { Text } from "@/components/ui/text";
import { toast } from "@/components/ui/toast";
import { useJobActions, type ProviderJob } from "@/hooks/resources/prod/Provider.r";
import { useTheme } from "@/theme";
import React, { useState } from "react";
import { View } from "react-native";

const EMPTY = { base_url: "", api_key: "", api_secret: "", webhook_secret: "", connection_secret: "" };
const FIELDS: [keyof typeof EMPTY, string, boolean?][] = [
  ["base_url", "API base URL (optional)"],
  ["api_key", "API key"],
  ["api_secret", "API secret", true],
  ["webhook_secret", "Webhook signing secret (recommended)", true],
  ["connection_secret", "Company connection key", true],
];

export function ConnectionSection({ job }: { job: ProviderJob }) {
  const { spacing } = useTheme();
  const { connect } = useJobActions(job.id);
  const [mode, setMode] = useState<"live" | "sandbox">("live");
  const [values, setValues] = useState(EMPTY);
  const errors = isApiError(connect.error) ? connect.error.fieldErrors : {};
  const saved = job.connections?.[mode];
  const filled = Object.values(values).some(Boolean);

  return (
    <View style={{ gap: spacing.sm }}>
      <Text semibold>TrustBill keys</Text>
      <Text size="sm" dim>
        Sandbox or live keys are enough to submit; live ones can be added later. They are stored encrypted and cannot be read back.
      </Text>
      <InfoRow label="Live" value={job.connections?.live?.status_label ?? "Needed"} />
      <InfoRow label="Sandbox (test)" value={job.connections?.sandbox?.status_label ?? "Not set"} />
      {job.can.work ? (
        <>
          <View style={{ flexDirection: "row", gap: spacing.sm }}>
            <Chip label="Live" selected={mode === "live"} onPress={() => { setMode("live"); setValues(EMPTY); }} />
            <Chip label="Sandbox (test)" selected={mode === "sandbox"} onPress={() => { setMode("sandbox"); setValues(EMPTY); }} />
          </View>
          <InfoRow label="Saved key" value={saved?.api_key_hint} />
          <InfoRow label="Webhook URL" value={mode === "sandbox" ? job.webhook_urls?.sandbox : null} />
          {FIELDS.map(([key, label, secret]) => (
            <Input
              key={key}
              label={label}
              placeholder={key === "base_url" ? job.trustbill?.default_base_url : undefined}
              value={values[key]}
              onChangeText={(v) => setValues((s) => ({ ...s, [key]: v }))}
              secureTextEntry={secret}
              showPasswordToggle={secret}
              autoCapitalize="none"
              autoCorrect={false}
              error={errors[key]}
            />
          ))}
          <FormError message={connect.error ? errors.mode ?? connect.error.message : null} />
          <Button
            title={`Check and save ${mode} keys`}
            disabled={!filled}
            loading={connect.isPending}
            onPress={() =>
              connect.mutate(
                {
                  params: { path: { job: job.id } },
                  body: { mode, ...Object.fromEntries(Object.entries(values).filter(([, v]) => v)) },
                },
                { onSuccess: () => { setValues(EMPTY); toast.success("Keys saved"); } },
              )
            }
          />
        </>
      ) : null}
    </View>
  );
}
