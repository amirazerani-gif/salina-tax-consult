/**
 * components/dashboard/owner/createLegalEntity/aspAppointment.tsx
 * The ASP appointment of the entity being edited, shown only once the
 * backend names its accredited partner (`meta.partner` on the list), because
 * before that there is nothing to appoint.
 *
 *   not appointed     "I have appointed <partner>": records the appointment
 *                     (POST /asp-appointment with today's date and confirm)
 *   appointed         "Remove appointment" (DELETE)
 *
 * The backend then checks the appointment with the partner; `verified_at`
 * turns the status to Verified. The entity, list and dashboard refresh after
 * each action.
 */
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Text } from "@/components/ui/text";
import { toast } from "@/components/ui/toast";
import {
  useAppointAsp,
  useRemoveAspAppointment,
  type LegalEntity,
} from "@/hooks/resources/prod/LegalEntities.r";
import { formatDate, toDateOnly } from "@/lib/format";
import { useTheme } from "@/theme";
import React from "react";
import { View } from "react-native";
import { aspStatus } from "@/components/dashboard/shared/legalEntities/content";

export function AspAppointment({
  entity,
  partner,
}: {
  entity: LegalEntity;
  partner: string;
}) {
  const { spacing } = useTheme();
  const appoint = useAppointAsp();
  const remove = useRemoveAspAppointment();
  const path = { params: { path: { legalEntity: entity.id } } };
  const status = aspStatus(entity.asp);
  const appointed = !!entity.asp.appointed_on;

  return (
    <Card padding={spacing.lg} style={{ gap: spacing.md }}>
      <View style={{ gap: spacing.xs }}>
        <Text semibold>ASP appointment</Text>
        <Text size="sm" dim>
          Appoint {partner} as this entity's accredited service provider.
        </Text>
      </View>
      <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.sm }}>
        <Badge label={status.label} tone={status.tone} />
        {entity.asp.appointed_on ? (
          <Text size="sm" dim>
            Appointed {formatDate(entity.asp.appointed_on)}
          </Text>
        ) : null}
      </View>
      {appointed ? (
        <Button
          title="Remove appointment"
          variant="outline"
          fullWidth={false}
          loading={remove.isPending}
          onPress={() =>
            remove.mutate(path, {
              onSuccess: (res) => toast.success("Appointment removed", res.message),
            })
          }
        />
      ) : (
        <Button
          title={`I have appointed ${partner}`}
          fullWidth={false}
          loading={appoint.isPending}
          onPress={() =>
            appoint.mutate(
              { ...path, body: { appointed_on: toDateOnly(new Date()), confirm: true } },
              { onSuccess: (res) => toast.success("Appointment recorded", res.message) },
            )
          }
        />
      )}
    </Card>
  );
}
