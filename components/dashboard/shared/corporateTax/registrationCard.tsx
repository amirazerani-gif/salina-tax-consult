/**
 * The Corporate Tax Registration Number: shown with Change once saved, asked
 * for when missing (with the registration service for those without one).
 */
import { SectionCard } from "@/components/dashboard/shared/sectionCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Text } from "@/components/ui/text";
import { toast } from "@/components/ui/toast";
import { useSaveTaxRegistration } from "@/hooks/resources/prod/Tax.r";
import { dashboardPath } from "@/lib/dashboardPath";
import { useTheme } from "@/theme";
import { router } from "expo-router";
import React, { useState } from "react";
import { View } from "react-native";

export function RegistrationCard({
  registration,
  canManage,
}: {
  registration: {
    registered: boolean;
    number: string;
    service: { id: string; available: boolean };
  };
  canManage: boolean;
}) {
  const { spacing } = useTheme();
  const save = useSaveTaxRegistration();
  const [editing, setEditing] = useState(false);
  const [number, setNumber] = useState("");
  const [error, setError] = useState<string>();
  const { registered, service } = registration;
  const open = canManage && (!registered || editing);

  return (
    <SectionCard title="Corporate Tax Registration Number">
      {registered ? <Text>{registration.number}</Text> : null}
      {!registered && !canManage ? (
        <Text size="sm" dim>
          No number is saved yet. Ask someone who manages tax returns to add it.
        </Text>
      ) : null}
      {registered && canManage && !editing ? (
        <Button
          title="Change"
          variant="outline"
          size="sm"
          fullWidth={false}
          onPress={() => {
            setNumber(registration.number);
            setError(undefined);
            setEditing(true);
          }}
        />
      ) : null}
      {open ? (
        <View style={{ gap: spacing.sm }}>
          <Input
            value={number}
            onChangeText={setNumber}
            placeholder="15 digits"
            keyboardType="number-pad"
            maxLength={15}
            error={error}
          />
          <Button
            title="Save number"
            disabled={number.length !== 15}
            loading={save.isPending}
            onPress={() => {
              setError(undefined);
              save.mutate(
                { body: { corporate_tax_trn: number } },
                {
                  onSuccess: (res) => {
                    toast.success(res.message ?? "Number saved");
                    setEditing(false);
                  },
                  onError: (e) => setError((e as { message?: string }).message ?? "Could not save"),
                },
              );
            }}
          />
          {editing ? (
            <Button title="Cancel" variant="outline" onPress={() => setEditing(false)} />
          ) : null}
          {!registered && service.available ? (
            <Button
              title="Not registered yet? Request registration"
              variant="ghost"
              onPress={() =>
                router.push({
                  pathname: dashboardPath("requestService/[id]"),
                  params: { id: service.id },
                })
              }
            />
          ) : null}
        </View>
      ) : null}
    </SectionCard>
  );
}
