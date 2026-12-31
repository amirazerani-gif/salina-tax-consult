/** A full-screen modal holding a scrolling form. */
import { Modal } from "@/components/ui/modal";
import { useTheme } from "@/theme";
import React from "react";
import { ScrollView } from "react-native";

export function FormModal({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  const { spacing } = useTheme();
  return (
    <Modal variant="fullscreen" visible title={title} onClose={onClose}>
      <ScrollView keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets contentContainerStyle={{ gap: spacing.md, paddingBottom: spacing.xl }}>
        {children}
      </ScrollView>
    </Modal>
  );
}
