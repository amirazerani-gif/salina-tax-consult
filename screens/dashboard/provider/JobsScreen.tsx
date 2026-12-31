/** My jobs: the tabs (with counts) from the list's meta, and the jobs of one. */
import { JobRow } from "@/components/dashboard/provider/jobRow";
import { PagedList } from "@/components/dashboard/shared/pagedList";
import { ScreenHeader } from "@/components/dashboard/shared/screenHeader";
import { Chip } from "@/components/ui/chip";
import { useProviderJobs } from "@/hooks/resources/prod/Provider.r";
import { useTheme } from "@/theme";
import React, { useState } from "react";
import { ScrollView, View } from "react-native";

export default function JobsScreen() {
  const { spacing } = useTheme();
  const [tab, setTab] = useState("active");
  const query = useProviderJobs(tab);

  return (
    <PagedList
      query={query}
      items={query.data?.items ?? []}
      keyExtractor={(j) => j.id}
      renderItem={(job) => <JobRow job={job} />}
      header={
        <View style={{ gap: spacing.sm }}>
          <ScreenHeader title="My jobs" description="Jobs you accepted or were assigned." />
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ gap: spacing.sm }}
          >
            {query.data?.tabs.map((t) => (
              <Chip key={t.key} label={`${t.label} (${t.count})`} selected={t.key === tab} onPress={() => setTab(t.key)} />
            ))}
          </ScrollView>
        </View>
      }
      emptyMessage="No jobs here."
      errorMessage="We couldn't load your jobs. Pull down to try again."
    />
  );
}
