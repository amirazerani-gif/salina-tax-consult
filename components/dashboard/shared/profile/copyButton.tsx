/**
 * components/dashboard/shared/profile/copyButton.tsx
 * A small "Copy" button that puts `value` on the clipboard and toasts
 * "Copied". Used for the two-factor setup key and for the recovery codes
 * (all of them at once, one per line).
 *
 *   <CopyButton value={setup.setup_key} />
 *   <CopyButton value={codes.join("\n")} title="Copy all" />
 */
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import * as Clipboard from "expo-clipboard";
import React from "react";

export function CopyButton({
  value,
  title = "Copy",
}: {
  value: string;
  title?: string;
}) {
  return (
    <Button
      title={title}
      leftIcon="copy-outline"
      variant="outline"
      size="sm"
      fullWidth={false}
      onPress={async () => {
        await Clipboard.setStringAsync(value);
        toast.success("Copied");
      }}
    />
  );
}
