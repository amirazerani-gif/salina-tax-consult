/** One invoice. Drafts can be edited, issued or deleted; issued ones sent, downloaded, paid or cancelled. */
import { InvoiceDocument } from "@/components/dashboard/shared/providerInvoices/invoiceDocument";
import { invoiceTone } from "@/components/dashboard/shared/providerInvoices/invoiceRow";
import { PaymentsSection } from "@/components/dashboard/provider/invoices/paymentsSection";
import { ProviderScroll } from "@/components/dashboard/provider/screen";
import { ConfirmModal } from "@/components/dashboard/shared/confirmModal";
import { ScreenError, ScreenLoading } from "@/components/dashboard/shared/screenState";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Text } from "@/components/ui/text";
import { TextArea } from "@/components/ui/textArea";
import { toast } from "@/components/ui/toast";
import { useDownloadInvoicePdf, useInvoice, useInvoiceActions } from "@/hooks/resources/prod/ProviderInvoices.r";
import { useOpenConversation } from "@/hooks/resources/prod/Messages.r";
import { dashboardPath } from "@/lib/dashboardPath";
import { useTheme } from "@/theme";
import { router, useLocalSearchParams } from "expo-router";
import React, { useState } from "react";
import { View } from "react-native";

export default function InvoiceScreen() {
  const { theme, spacing } = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const query = useInvoice(id);
  const { issue, share, cancel, remove } = useInvoiceActions();
  const pdf = useDownloadInvoicePdf();
  const open = useOpenConversation();
  const [ask, setAsk] = useState<"cancel" | "delete" | "issue" | null>(null);
  const [reason, setReason] = useState("");
  const invoice = query.data;

  if (query.isPending) return <ScreenLoading />;
  if (!invoice) {
    return <ScreenError message="We couldn't load this invoice" loading={query.isRefetching} onRetry={() => void query.refetch()} />;
  }
  const path = { params: { path: { invoice: invoice.id } } };
  const draft = invoice.status === "draft";
  const done = (message: string) => ({ onSuccess: (res: { message?: string }) => { setAsk(null); toast.success(res.message ?? message); } });

  return (
    <ProviderScroll query={query}>
      <View style={{ gap: spacing.xs }}>
        <Text family="heading" size="xxl">{invoice.number ? `Invoice ${invoice.number}` : "Draft invoice"}</Text>
        <Text size="sm" dim>For {invoice.customer}</Text>
        <View style={{ flexDirection: "row" }}>
          <Badge label={invoice.status_label} tone={invoiceTone(invoice)} />
        </View>
      </View>
      <View style={{ gap: spacing.sm }}>
        {draft ? (
          <>
            <Button title="Issue and send" onPress={() => setAsk("issue")} />
            <Button title="Edit draft" variant="outline" onPress={() => router.push({ pathname: dashboardPath("invoiceForm"), params: { id: invoice.id } })} />
          </>
        ) : (
          <Button title="Download PDF" leftIcon="download-outline" variant="outline" loading={pdf.isPending} onPress={() => pdf.mutate({ id: invoice.id, name: invoice.number })} />
        )}
        {invoice.status === "issued" ? (
          <Button title="Send again" variant="outline" loading={share.isPending} onPress={() => share.mutate(path, done("Sent"))} />
        ) : null}
        {invoice.can_message ? (
          <Button
            title="Message the customer"
            variant="outline"
            loading={open.isPending}
            onPress={() =>
              open.mutate(
                // A draft is not visible to the customer yet, so it is not named.
                { body: { organization_id: invoice.organization_id, ...(draft ? {} : { context_type: "provider_invoice", context_id: invoice.id }) } as never },
                { onSuccess: (res) => router.push({ pathname: dashboardPath("chat/[id]"), params: { id: res.data.id } }) },
              )
            }
          />
        ) : null}
      </View>
      <InvoiceDocument invoice={invoice} />
      {draft ? null : <PaymentsSection key={invoice.id} invoice={invoice} />}
      {draft ? (
        <Button title="Delete draft" variant="ghost" labelColor={theme.error} onPress={() => setAsk("delete")} />
      ) : invoice.status === "issued" ? (
        <Button title="Cancel invoice" variant="ghost" labelColor={theme.error} onPress={() => { setReason(""); setAsk("cancel"); }} />
      ) : null}
      <ConfirmModal
        visible={!!ask}
        title={ask === "issue" ? "Issue this invoice?" : ask === "delete" ? "Delete this draft?" : "Cancel this invoice?"}
        message={ask === "issue" ? "It gets a number, is sent to the customer and can no longer be changed." : ask === "delete" ? "It is removed for good." : "Give a reason."}
        confirmLabel={ask === "issue" ? "Issue" : ask === "delete" ? "Delete" : "Cancel invoice"}
        destructive={ask !== "issue"}
        loading={issue.isPending || remove.isPending || cancel.isPending}
        onClose={() => setAsk(null)}
        onConfirm={() => {
          if (ask === "issue") issue.mutate(path, done("Invoice issued"));
          else if (ask === "delete") remove.mutate(path, { onSuccess: () => { setAsk(null); router.replace(dashboardPath("invoices")); } });
          else if (reason.trim()) cancel.mutate({ ...path, body: { reason: reason.trim() } }, done("Invoice cancelled"));
        }}
      >
        {ask === "cancel" ? <TextArea label="Reason" value={reason} onChangeText={setReason} /> : null}
      </ConfirmModal>
    </ProviderScroll>
  );
}
