/**
 * screens/dashboard/owner/AuditLogScreen.tsx
 * Every change made in the organization: who, what and when, newest first.
 * View only (entries cannot be edited or deleted). Each entry is collapsed
 * to its event, person and time; press it to see the record, the changed
 * fields and the IP. Pages in as you scroll; pull down to refresh.
 */
import { AuditRow } from "@/components/dashboard/owner/auditLog/auditRow";
import { PagedList } from "@/components/dashboard/owner/pagedList";
import { ScreenHeader } from "@/components/dashboard/owner/screenHeader";
import { useAuditLog } from "@/hooks/resources/prod/owner/AuditLog.r";
import React from "react";

export default function AuditLogScreen() {
  const query = useAuditLog();
  return (
    <PagedList
      query={query}
      items={query.data?.items ?? []}
      keyExtractor={(item) => String(item.id)}
      renderItem={(item) => <AuditRow entry={item} />}
      header={
        <ScreenHeader
          title="Audit log"
          description="Every change made in this organization: who, what and when. Entries cannot be edited or deleted."
        />
      }
      emptyMessage="Nothing has been recorded yet."
      errorMessage="We couldn't load the audit log. Pull down to try again."
    />
  );
}
