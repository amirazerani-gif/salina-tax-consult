/**
 * components/dashboard/shared/invoiceDetails/documentActions.tsx
 * The action buttons of a document and the confirmations behind them. Which
 * buttons show is decided by the backend (`can` on the document), so this
 * never guesses from the status or the role:
 *
 *   can.submit    "Submit"     asks to confirm (SubmitModal), then submits.
 *                 After the partner rejected it (it already has a sending
 *                 status) the same action reads "Submit again"
 *   can.refresh   "Check status" asks the partner for the latest sending status
 *   can.reopen    "Reopen"     asks for a reason (ReopenModal), reopens as draft
 *   can.edit      "Edit"       opens the form on this document
 *   can.finalize  "Finalise"   finalises straight away
 *   can.creditNote "Create credit note" creates a credit note draft from this
 *                 invoice and opens it in the form to adjust and give a reason
 *   can.delete    "Delete"     asks to confirm (ConfirmModal), deletes the
 *                 draft and returns to the list
 *
 * After each action the hooks refresh the document, the list and the
 * dashboard; the screen re-renders with the new status and `can`.
 */
import { dashboardPath } from "@/lib/dashboardPath";
import { inlineErrors } from "@/components/auth/formError";
import { ConfirmModal } from "@/components/dashboard/shared/confirmModal";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import {
  useCreateCreditNote,
  useDeleteInvoice,
  useFinalizeInvoice,
  useRefreshInvoiceStatus,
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
  const { theme, spacing } = useTheme();
  const { invoice, can } = detail;
  const path = { params: { path: { invoice: invoice.id } } };
  const name = `${invoice.document_type_label} ${invoice.invoice_number ?? ""}`.trim();

  const [submitOpen, setSubmitOpen] = useState(false);
  const [reopenOpen, setReopenOpen] = useState(false);
  const submit = useSubmitInvoice();
  const reopen = useReopenInvoice();
  const finalize = useFinalizeInvoice();
  const creditNote = useCreateCreditNote();
  const remove = useDeleteInvoice();
  const refreshStatus = useRefreshInvoiceStatus();
  // A document that already has a sending status and can be submitted again was rejected.
  const resubmit = can.submit && !!invoice.transmission_status;
  const [deleteOpen, setDeleteOpen] = useState(false);

  if (
    !(
      can.submit ||
      can.reopen ||
      can.edit ||
      can.finalize ||
      can.refresh ||
      can.creditNote ||
      can.delete
    )
  ) {
    return null;
  }

  return (
    <>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: spacing.sm }}>
        {can.submit ? (
          <Button
            title={resubmit ? "Submit again" : "Submit"}
            fullWidth={false}
            onPress={() => setSubmitOpen(true)}
          />
        ) : null}
        {can.refresh ? (
          <Button
            title="Check status"
            variant="outline"
            fullWidth={false}
            loading={refreshStatus.isPending}
            onPress={() =>
              refreshStatus.mutate(path, {
                onSuccess: (res) => toast.success("Status checked", res.message),
              })
            }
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
        {can.creditNote ? (
          <Button
            title="Create credit note"
            variant="outline"
            fullWidth={false}
            loading={creditNote.isPending}
            onPress={() =>
              creditNote.mutate(path, {
                onSuccess: (res) => {
                  toast.success("Credit note draft created", res.message);
                  router.push({
                    pathname: dashboardPath("createInvoice/[id]"),
                    params: { id: res.data.invoice.id },
                  });
                },
              })
            }
          />
        ) : null}
        {can.delete ? (
          <Button
            title="Delete"
            fullWidth={false}
            style={{ backgroundColor: theme.error }}
            onPress={() => setDeleteOpen(true)}
          />
        ) : null}
      </View>

      <ConfirmModal
        visible={deleteOpen}
        title={`Delete ${invoice.invoice_number ? name : "this draft"}`}
        message="This draft will be deleted for good. This can't be undone."
        confirmLabel="Delete"
        destructive
        loading={remove.isPending}
        onClose={() => setDeleteOpen(false)}
        onConfirm={() =>
          remove.mutate(path, {
            onSuccess: (res) => {
              setDeleteOpen(false);
              toast.success("Draft deleted", res.message);
              router.replace(dashboardPath("invoices"));
            },
            onError: () => setDeleteOpen(false),
          })
        }
      />

      <SubmitModal
        visible={submitOpen}
        loading={submit.isPending}
        documentName={name}
        again={resubmit}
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
