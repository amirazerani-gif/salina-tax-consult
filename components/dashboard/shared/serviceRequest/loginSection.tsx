/**
 * components/dashboard/shared/serviceRequest/loginSection.tsx
 * "FTA (EmaraTax) login", as on the web: asked for only once it can be given
 * (`login.open`, after payment). A saved login is never shown back; it can be
 * replaced or deleted.
 */
import { ConfirmModal } from "@/components/dashboard/shared/confirmModal";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Icon } from "@/components/ui/icon";
import { Input } from "@/components/ui/input";
import { Text } from "@/components/ui/text";
import { toast } from "@/components/ui/toast";
import {
  useDeleteServiceLogin,
  useSaveServiceLogin,
  type ServiceRequest,
} from "@/hooks/resources/prod/Services.r";
import { formatDateTime } from "@/lib/format";
import { CONTROL_BORDER, useTheme } from "@/theme";
import React, { useState } from "react";
import { View } from "react-native";

export function LoginSection({ request }: { request: ServiceRequest }) {
  const { theme, spacing } = useTheme();
  const save = useSaveServiceLogin();
  const remove = useDeleteServiceLogin();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [notes, setNotes] = useState("");
  const [authorise, setAuthorise] = useState(false);
  const [replacing, setReplacing] = useState(false);
  const [error, setError] = useState<string>();
  const [ask, setAsk] = useState(false);
  const path = { params: { path: { serviceRequest: request.id } } };
  const { needed, open, given, saved_at, opened_at } = request.login;

  if (!given && !(needed && open)) return null;
  const form = (!given || replacing) && open;

  return (
    <Card padding={spacing.md} style={{ gap: spacing.sm }}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.sm }}>
        <Icon name="lock-closed-outline" size={18} color={theme.primary} />
        <Text semibold>FTA (EmaraTax) login</Text>
      </View>

      {given ? (
        <>
          <Text size="sm">
            Saved securely on {formatDateTime(saved_at)}.{" "}
            <Text size="sm" dim>
              {opened_at ? `Opened ${formatDateTime(opened_at)}.` : "Not opened yet."}
            </Text>
          </Text>
          <Text size="sm" dim>
            It is deleted automatically when this request is completed or cancelled. We recommend
            you change your password afterwards.
          </Text>
        </>
      ) : (
        <Text size="sm" dim>
          Our team uses it only to set up your e-invoicing connection. It is stored encrypted and
          never shown again.
        </Text>
      )}

      {given && !replacing ? (
        <View style={{ flexDirection: "row", gap: spacing.sm }}>
          {open ? (
            <Button title="Replace" variant="outline" size="sm" fullWidth={false} onPress={() => setReplacing(true)} />
          ) : null}
          <Button
            title="Delete it now"
            variant="ghost"
            labelColor={theme.error}
            style={{ borderWidth: CONTROL_BORDER, borderColor: theme.error }}
            size="sm"
            fullWidth={false}
            onPress={() => setAsk(true)}
          />
        </View>
      ) : null}
      <ConfirmModal
        visible={ask}
        title="Delete the saved login?"
        message="You can save it again later."
        confirmLabel="Delete"
        destructive
        loading={remove.isPending}
        onClose={() => setAsk(false)}
        onConfirm={() => remove.mutate(path, { onSuccess: () => setAsk(false) })}
      />

      {form ? (
        <View style={{ gap: spacing.md }}>
          <Input label="Username" value={username} onChangeText={setUsername} autoCapitalize="none" autoCorrect={false} />
          <Input label="Password" value={password} onChangeText={setPassword} secureTextEntry showPasswordToggle autoCapitalize="none" />
          <Input label="Notes (optional)" value={notes} onChangeText={setNotes} />
          <Checkbox
            checked={authorise}
            onChange={setAuthorise}
            label="I authorise the team to use this login to set up my e-invoicing connection."
            error={error}
          />
          <Button
            title="Save login"
            disabled={!username || !password || !authorise}
            loading={save.isPending}
            onPress={() => {
              setError(undefined);
              save.mutate(
                { ...path, body: { username, password, notes: notes || undefined, authorise } },
                {
                  onSuccess: (res) => {
                    toast.success(res.message ?? "Login saved");
                    setPassword("");
                    setReplacing(false);
                  },
                  onError: (e) => setError((e as { message?: string }).message ?? "Could not save"),
                },
              );
            }}
          />
          {replacing ? <Button title="Back" variant="outline" onPress={() => setReplacing(false)} /> : null}
        </View>
      ) : null}
    </Card>
  );
}
