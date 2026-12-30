/** Reopen (submitted, not filed) and Delete (draft), both for `can_manage`, both confirmed. */
import { ConfirmModal } from "@/components/dashboard/shared/confirmModal";
import { SectionCard } from "@/components/dashboard/shared/sectionCard";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import {
  useDeleteTaxReturn,
  useReopenTaxReturn,
  type TaxReturn,
} from "@/hooks/resources/prod/Tax.r";
import { formatDateTime } from "@/lib/format";
import { useTheme } from "@/theme";
import { router } from "expo-router";
import React, { useState } from "react";

export function StatusActions({ item }: { item: TaxReturn }) {
  const { theme } = useTheme();
  const reopen = useReopenTaxReturn();
  const remove = useDeleteTaxReturn();
  const [ask, setAsk] = useState(false);
  const draft = item.is_draft;
  const path = { params: { path: { computation: item.id } } };
  const allowed = item.can_manage && item.review.status !== "filed";
  if (draft && !allowed) return null;

  const button = allowed ? (
    <Button
      title={draft ? "Delete draft" : "Reopen for changes"}
      variant={draft ? "ghost" : "outline"}
      labelColor={draft ? theme.error : undefined}
      onPress={() => setAsk(true)}
    />
  ) : null;

  return (
    <>
      {draft ? (
        button
      ) : (
        <SectionCard
          title="Submitted"
          description={`Submitted on ${formatDateTime(item.finalized_at)}. It is locked until it is reopened.`}
        >
          {button}
        </SectionCard>
      )}
      <ConfirmModal
        visible={ask}
        title={draft ? "Delete this draft?" : "Reopen this return?"}
        message={
          draft
            ? "The return and its figures are removed."
            : "Any calculation already sent is withdrawn and a saved EmaraTax login is deleted."
        }
        confirmLabel={draft ? "Delete" : "Reopen"}
        destructive={draft}
        loading={remove.isPending || reopen.isPending}
        onClose={() => setAsk(false)}
        onConfirm={() =>
          draft
            ? remove.mutate(path, {
                onSuccess: (res) => {
                  toast.success(res.message ?? "Deleted");
                  setAsk(false);
                  router.back();
                },
              })
            : reopen.mutate(path, {
                onSuccess: (res) => {
                  toast.success(res.message ?? "Reopened");
                  setAsk(false);
                },
              })
        }
      />
    </>
  );
}
