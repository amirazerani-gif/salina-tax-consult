/**
 * components/dashboard/owner/receivedDetails/receivedHeader.tsx
 * The top of a received document: its number, the supplier, a New / Reviewed
 * badge and the review button. "Mark as reviewed" posts the review;
 * "Mark as new" removes it (the review endpoints are POST and DELETE on the
 * same path). The document and the list refresh afterwards.
 */
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Text } from "@/components/ui/text";
import { toast } from "@/components/ui/toast";
import {
  useReviewReceived,
  useUnreviewReceived,
  type ReceivedDetail,
} from "@/hooks/resources/prod/owner/Received.r";
import { useTheme } from "@/theme";
import React from "react";
import { View } from "react-native";

export function ReceivedHeader({ doc }: { doc: ReceivedDetail }) {
  const { spacing } = useTheme();
  const review = useReviewReceived();
  const unreview = useUnreviewReceived();
  const path = { params: { path: { receivedDocument: doc.id } } };

  return (
    <View style={{ gap: spacing.sm }}>
      <Text family="heading" size="xxl" accessibilityRole="header">
        {doc.number}
      </Text>
      <Text dim>From {doc.supplier}</Text>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: spacing.sm }}>
        <Badge
          label={doc.reviewed ? "Reviewed" : "New"}
          tone={doc.reviewed ? "success" : "primary"}
        />
        {doc.type ? <Badge label={doc.type} /> : null}
      </View>
      <View style={{ flexDirection: "row" }}>
        {doc.reviewed ? (
          <Button
            title="Mark as new"
            variant="outline"
            fullWidth={false}
            loading={unreview.isPending}
            onPress={() => unreview.mutate(path)}
          />
        ) : (
          <Button
            title="Mark as reviewed"
            fullWidth={false}
            loading={review.isPending}
            onPress={() =>
              review.mutate(path, {
                onSuccess: (res) => toast.success("Reviewed", res.message),
              })
            }
          />
        )}
      </View>
    </View>
  );
}
