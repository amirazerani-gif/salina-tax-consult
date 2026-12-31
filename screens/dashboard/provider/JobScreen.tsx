/** One of the provider's jobs, in three tabs: the work steps, messages and details. */
import { JobInfo, PlanSection } from "@/components/dashboard/provider/job/infoSections";
import { MessagesSection } from "@/components/dashboard/provider/job/messagesSection";
import { Workflow } from "@/components/dashboard/provider/job/workflow";
import { jobTone } from "@/components/dashboard/provider/jobRow";
import { ProviderScroll } from "@/components/dashboard/provider/screen";
import { ScreenError, ScreenLoading } from "@/components/dashboard/shared/screenState";
import { Badge } from "@/components/ui/badge";
import { Chip } from "@/components/ui/chip";
import { Text } from "@/components/ui/text";
import { useProviderJob } from "@/hooks/resources/prod/Provider.r";
import { formatDate, formatMoney } from "@/lib/format";
import { useTheme } from "@/theme";
import { useLocalSearchParams } from "expo-router";
import React, { useState } from "react";
import { View } from "react-native";

export default function JobScreen() {
  const { spacing } = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const query = useProviderJob(id);
  const [tab, setTab] = useState<"work" | "messages" | "details">("work");
  const job = query.data;

  if (query.isPending) return <ScreenLoading />;
  if (!job) {
    return <ScreenError message="We couldn't load this job" loading={query.isRefetching} onRetry={() => void query.refetch()} />;
  }
  const tabs = [
    ["work", "Work"],
    ["messages", job.messages.length ? `Messages (${job.messages.length})` : "Messages"],
    ["details", "Details"],
  ] as const;
  // Tabs are hidden rather than unmounted, so typed text survives switching.
  const show = (key: typeof tab) => ({ gap: spacing.md, display: tab === key ? ("flex" as const) : ("none" as const) });

  return (
    <ProviderScroll query={query}>
      <View style={{ gap: spacing.xs }}>
        <Text family="heading" size="xxl">{[job.service, job.package].filter(Boolean).join(" · ")}</Text>
        <Text size="sm" dim>{[job.reference, job.period].filter(Boolean).join(" · ")}</Text>
        <View style={{ flexDirection: "row", gap: spacing.sm, alignItems: "center" }}>
          <Badge label={job.status_label} tone={jobTone(job.status)} />
          {job.due_date ? <Text size="sm" dim>Due {formatDate(job.due_date)}</Text> : null}
        </View>
        <Text semibold>You earn {formatMoney(job.earning, "AED")}</Text>
      </View>
      <View style={{ flexDirection: "row", gap: spacing.sm }}>
        {tabs.map(([key, label]) => (
          <Chip key={key} label={label} selected={tab === key} onPress={() => setTab(key)} />
        ))}
      </View>
      {/* Keyed so typed values never carry over to another job. */}
      <View style={show("work")}>
        <Workflow key={job.id} job={job} />
      </View>
      <View style={show("messages")}>
        <MessagesSection key={job.id} job={job} />
      </View>
      <View style={show("details")}>
        <JobInfo job={job} />
        <PlanSection job={job} />
      </View>
    </ProviderScroll>
  );
}
