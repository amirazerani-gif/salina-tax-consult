/**
 * components/dashboard/shared/vatCalculation/deleteSection.tsx
 * "Delete this calculation": asks first, then removes it with its files and
 * goes back to the list. Only for drafts the person can manage.
 */
import { ConfirmModal } from "@/components/dashboard/shared/confirmModal";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import {
  useDeleteVatCalculation,
  type VatCalculationView,
} from "@/hooks/resources/prod/Vat.r";
import { dashboardPath } from "@/lib/dashboardPath";
import { CONTROL_BORDER, useTheme } from "@/theme";
import { useRouter } from "expo-router";
import React, { useState } from "react";

export function DeleteSection({ calc }: { calc: VatCalculationView }) {
  const router = useRouter();
  const { theme } = useTheme();
  const remove = useDeleteVatCalculation();
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button
        title="Delete this calculation"
        leftIcon="trash-outline"
        variant="ghost"
        labelColor={theme.error}
        style={{ borderWidth: CONTROL_BORDER, borderColor: theme.error }}
        onPress={() => setOpen(true)}
      />
      <ConfirmModal
        visible={open}
        title="Delete this calculation?"
        message="Its files and figures are removed. This cannot be undone."
        confirmLabel="Delete"
        destructive
        loading={remove.isPending}
        onClose={() => setOpen(false)}
        onConfirm={() =>
          remove.mutate(
            { params: { path: { calculation: calc.id } } },
            {
              onSuccess: () => {
                setOpen(false);
                toast.success("Calculation deleted");
                router.replace(dashboardPath("vat") as never);
              },
            },
          )
        }
      />
    </>
  );
}
