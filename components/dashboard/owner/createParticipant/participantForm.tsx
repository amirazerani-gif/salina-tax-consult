/**
 * components/dashboard/owner/createParticipant/participantForm.tsx
 * The customer / supplier form shared by "Add" and "Edit": react-hook-form
 * with the zod schema (schema.ts), the fields in the web app's order and the
 * Save / Cancel buttons.
 *
 *   <ParticipantForm emirates={meta.emirates} />                   create
 *   <ParticipantForm emirates={…} participant={participant} />     edit
 *
 * Saving: create posts, edit puts, then the form closes (back to the list).
 * A 422 puts each server message on its field (a bad TRN under the TRN
 * field); a message with no field shows above the buttons. Other failures
 * toast.
 */
import { FormError } from "@/components/auth/formError";
import {
  createFormFields,
  setServerErrors,
} from "@/components/dashboard/owner/formFields";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import {
  useCreateParticipant,
  useUpdateParticipant,
  type Participant,
} from "@/hooks/resources/prod/owner/Participants.r";
import { useTheme } from "@/theme";
import { zodResolver } from "@hookform/resolvers/zod";
import { router } from "expo-router";
import React, { useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { View } from "react-native";
import {
  participantDefaults,
  participantDefaultsFrom,
  participantSchema,
  toParticipantBody,
  type ParticipantFormValues,
} from "./schema";

const F = createFormFields<ParticipantFormValues>();

export function ParticipantForm({
  emirates,
  participant,
}: {
  emirates: string[];
  participant?: Participant;
}) {
  const { spacing } = useTheme();
  const editing = !!participant;

  const form = useForm<ParticipantFormValues>({
    resolver: zodResolver(participantSchema),
    defaultValues: participant
      ? participantDefaultsFrom(participant)
      : participantDefaults(),
  });
  const create = useCreateParticipant();
  const update = useUpdateParticipant();
  const [formError, setFormError] = useState<string | null>(null);
  const saving = create.isPending || update.isPending;

  const done = (message: string) => {
    toast.success(message);
    router.back();
  };

  const save = form.handleSubmit((values) => {
    setFormError(null);
    const body = toParticipantBody(values);
    const onError = (e: unknown) => setFormError(setServerErrors(form, e));
    if (participant) {
      update.mutate(
        { params: { path: { participant: participant.id } }, body },
        { onSuccess: (res) => done(res.message ?? "Saved"), onError },
      );
    } else {
      create.mutate(
        { body },
        { onSuccess: (res) => done(res.message ?? "Added"), onError },
      );
    }
  });

  return (
    <FormProvider {...form}>
      <View style={{ gap: spacing.md }}>
        <View style={{ flexDirection: "row", gap: spacing.lg }}>
          <View style={{ flex: 1 }}>
            <F.Checkbox name="is_customer" label="Customer" />
          </View>
          <View style={{ flex: 1 }}>
            <F.Checkbox name="is_supplier" label="Supplier" />
          </View>
        </View>

        <F.Input name="name" label="Display name" />
        <F.Input name="legal_name" label="Registered legal name" />
        <F.Input
          name="trn"
          label="Tax Registration Number"
          keyboardType="number-pad"
        />
        <F.Input name="trade_licence_number" label="Trade licence number" />
        <F.Input
          name="peppol_participant_id"
          label="Peppol participant ID (optional)"
          hint="Used to route e-invoices once network connectivity is live."
          autoCapitalize="none"
          autoCorrect={false}
        />
        <F.Input
          name="email"
          label="Billing email"
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
        />
        <F.Input name="phone" label="Phone" keyboardType="phone-pad" />
        <F.Input name="address_line" label="Address" />
        <F.Input name="city" label="City" />
        <F.Select
          name="emirate"
          label="Emirate"
          clearable
          options={emirates.map((e) => ({ value: e, label: e }))}
        />
        <F.Input
          name="country"
          label="Country code"
          autoCapitalize="characters"
          maxLength={2}
        />
        <F.TextArea name="notes" label="Notes" rows={4} />

        <View style={{ gap: spacing.sm }}>
          <FormError message={formError} />
          <Button
            title={editing ? "Save changes" : "Save"}
            size="lg"
            loading={saving}
            loadingTitle="Saving…"
            onPress={() => void save()}
          />
          <Button
            title="Cancel"
            size="lg"
            variant="outline"
            disabled={saving}
            onPress={() => router.back()}
          />
        </View>
      </View>
    </FormProvider>
  );
}
