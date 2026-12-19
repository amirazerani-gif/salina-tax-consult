/**
 * components/dashboard/shared/invoiceDetails/documentActions.tsx
 * The action buttons of a document and the confirmations behind them. Which
 * buttons show is decided by the backend (`can` on the document), so this
 * never guesses from the status or the role:
 *
 *   can.submit    "Submit"     asks to confirm (SubmitModal), then submits
 *   can.reopen    "Reopen"     asks for a reason (ReopenModal), reopens as draft
 *   can.edit      "Edit"       opens the form on this document
 *   can.finalize  "Finalise"   finalises straight away
 *
 * After each action the hooks refresh the document, the list and the
 * dashboard; the screen re-renders with the new status and `can`.
 */
import { dashboardPath } from "@/lib/dashboardPath";
import { inlineErrors } from "@/components/auth/formError";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import {
  useFinalizeInvoice,
  useReopenInvoice,
  useSubmitInvoice,
  type InvoiceDetail,
} from "@/hooks/resources/prod/Invoices.r";
import { useTheme } from "@/theme";
import { router } from "expo-router";
import React, { useState } from "react";
import { View } from "react-native";
import { ReopenModal } from "./reopenModal";
import { SubmitModal } from "./submitModal";

export function DocumentActions({ detail }: { detail: InvoiceDetail }) {
  const { spacing } = useTheme();
  const { invoice, can } = detail;
  const path = { params: { path: { invoice: invoice.id } } };
  const name = `${invoice.document_type_label} ${invoice.invoice_number ?? ""}`.trim();

  const [submitOpen, setSubmitOpen] = useState(false);
  const [reopenOpen, setReopenOpen] = useState(false);
  const submit = useSubmitInvoice();
  const reopen = useReopenInvoice();
  const finalize = useFinalizeInvoice();

  if (!(can.submit || can.reopen || can.edit || can.finalize)) return null;

  return (
    <>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: spacing.sm }}>
        {can.submit ? (
          <Button
            title="Submit"
            fullWidth={false}
            onPress={() => setSubmitOpen(true)}
          />
        ) : null}
        {can.reopen ? (
          <Button
            title="Reopen"
            variant="outline"
            fullWidth={false}
            onPress={() => {
              reopen.reset();
              setReopenOpen(true);
            }}
          />
        ) : null}
        {can.edit ? (
          <Button
            title="Edit"
            variant="outline"
            fullWidth={false}
            onPress={() =>
              router.push({
                pathname: dashboardPath("createInvoice"),
                params: { id: invoice.id },
              })
            }
          />
        ) : null}
        {can.finalize ? (
          <Button
            title="Finalise"
            fullWidth={false}
            loading={finalize.isPending}
            onPress={() =>
              finalize.mutate(path, {
                onSuccess: () => toast.success("Finalised", `${name} is final.`),
              })
            }
          />
        ) : null}
      </View>

      <SubmitModal
        visible={submitOpen}
        loading={submit.isPending}
        documentName={name}
        onClose={() => setSubmitOpen(false)}
        onConfirm={() =>
          submit.mutate(path, {
            onSuccess: () => {
              setSubmitOpen(false);
              toast.success("Submitted", `${name} was submitted.`);
            },
            onError: () => setSubmitOpen(false),
          })
        }
      />

      <ReopenModal
        visible={reopenOpen}
        loading={reopen.isPending}
        error={
          inlineErrors(reopen.error).fields.reason ??
          inlineErrors(reopen.error).general ??
          undefined
        }
        onClose={() => setReopenOpen(false)}
        onConfirm={(reason) =>
          reopen.mutate(
            { ...path, body: { reason } },
            {
              onSuccess: () => {
                setReopenOpen(false);
                toast.success("Reopened as a draft");
              },
            },
          )
        }
      />
    </>
  );
}
