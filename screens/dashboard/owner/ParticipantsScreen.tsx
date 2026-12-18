/**
 * screens/dashboard/owner/ParticipantsScreen.tsx
 * Customers & suppliers: the businesses you invoice and receive invoices
 * from. Search (name, TRN, email), filter by type, and "Show archived" to
 * list the hidden ones. "Add" and each row's "Edit" open the dual form
 * (createParticipant); "Archive" / "Restore" act on the row.
 */
import { PagedList } from "@/components/dashboard/owner/pagedList";
import { ParticipantFilters } from "@/components/dashboard/owner/participants/participantFilters";
import { ParticipantRow } from "@/components/dashboard/owner/participants/participantRow";
import { ScreenHeader } from "@/components/dashboard/owner/screenHeader";
import { Button } from "@/components/ui/button";
import { useDebouncedValue } from "@/hooks/core/useDebouncedValue";
import { useParticipants } from "@/hooks/resources/prod/owner/Participants.r";
import { useTheme } from "@/theme";
import { router } from "expo-router";
import React, { useState } from "react";
import { View } from "react-native";

export default function ParticipantsScreen() {
  const { spacing } = useTheme();
  const [search, setSearch] = useState("");
  const [type, setType] = useState<string | undefined>();
  const [archived, setArchived] = useState(false);
  const q = useDebouncedValue(search.trim(), 400);
  const query = useParticipants({ q, type, archived });
  const canManage = query.data?.canManage ?? false;

  return (
    <PagedList
      query={query}
      items={query.data?.items ?? []}
      keyExtractor={(item) => item.id}
      renderItem={(item) => <ParticipantRow item={item} canManage={canManage} />}
      header={
        <View style={{ gap: spacing.sm }}>
          <ScreenHeader
            title="Customers & suppliers"
            description="Businesses you invoice and receive invoices from."
            action={
              canManage ? (
                <Button
                  title="Add"
                  leftIcon="add"
                  fullWidth={false}
                  onPress={() => router.push("/(dashboard)/owner/createParticipant")}
                />
              ) : undefined
            }
          />
          <ParticipantFilters
            search={search}
            onSearchChange={setSearch}
            type={type}
            onTypeChange={setType}
            archived={archived}
            onArchivedChange={setArchived}
          />
        </View>
      }
      emptyMessage={
        q || type || archived
          ? "No customers or suppliers match these filters."
          : "No customers or suppliers yet."
      }
      errorMessage="We couldn't load your customers and suppliers. Pull down to try again."
    />
  );
}
