/**
 * components/dashboard/shared/vatCalculation/linesSection.tsx
 * "Imported lines (N)", as on the web: classify the unclassified, search and
 * two filters, then one card per line (25 at a time) with what the web's table
 * row holds. On a draft the person can manage: Correct, Exclude / Include,
 * Mark reviewed and "Review all".
 */
import { InfoRow } from "@/components/dashboard/shared/sectionCard";
import { Badge, type BadgeTone } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Text } from "@/components/ui/text";
import { toast } from "@/components/ui/toast";
import {
  useExcludeVatLine,
  useReviewAllVatLines,
  useReviewVatLine,
  useVatLines,
  useVatOptions,
  type VatCalculationView,
  type VatLine,
} from "@/hooks/resources/prod/Vat.r";
import { formatDate, formatNumber } from "@/lib/format";
import { CONTROL_BORDER, useTheme } from "@/theme";
import React, { useEffect, useState } from "react";
import { View } from "react-native";
import { ClassifySection } from "./classifySection";
import { LineEditModal } from "./lineEditModal";

const KINDS = [
  { value: "all", label: "Sales and purchases" },
  { value: "sales", label: "Sales" },
  { value: "purchases", label: "Purchases" },
];
const STATUSES = [
  { value: "all", label: "All lines" },
  { value: "attention", label: "Needs attention" },
  { value: "ok", label: "OK" },
  { value: "review", label: "Needs review" },
  { value: "error", label: "Errors" },
  { value: "excluded", label: "Excluded" },
];

const STATUS: Record<string, { label: string; tone: BadgeTone }> = {
  ok: { label: "OK", tone: "success" },
  review: { label: "Review", tone: "warning" },
  error: { label: "Error", tone: "error" },
  excluded: { label: "Excluded", tone: "neutral" },
};

function LineRow({ calc, line, canEdit }: { calc: VatCalculationView; line: VatLine; canEdit: boolean }) {
  const { theme, spacing } = useTheme();
  const options = useVatOptions();
  const exclude = useExcludeVatLine();
  const review = useReviewVatLine();
  const [editing, setEditing] = useState(false);
  const path = { params: { path: { calculation: calc.id, line: line.id } } };
  const sale = line.kind === "sales";
  const state = STATUS[line.excluded ? "excluded" : line.status];
  const treatment =
    options.data?.treatments.find((t) => t.code === line.treatment_code)?.name ?? line.treatment_code;

  return (
    <Card padding={spacing.md} style={{ gap: spacing.xs }}>
      <View style={{ flexDirection: "row", justifyContent: "space-between", gap: spacing.sm }}>
        <View style={{ flex: 1 }}>
          <Text semibold>{line.invoice_number || `Row ${line.row}`}</Text>
          <Text size="xs" dim>
            {sale ? "Sale" : "Purchase"} · {formatDate(line.invoice_date)}
          </Text>
        </View>
        <Badge label={state.label} tone={state.tone} />
      </View>
      <View>
        <Text size="sm">{line.party_name}</Text>
        {line.party_trn ? (
          <Text size="xs" dim>
            {line.party_trn}
          </Text>
        ) : null}
      </View>
      <View>
        <Text size="sm">{treatment}</Text>
        <Text size="xs" dim>
          {Number(line.vat_rate)}% · {line.treatment_source}
        </Text>
      </View>
      <InfoRow label="Taxable" value={formatNumber(line.taxable)} />
      <InfoRow label="VAT" value={formatNumber(line.vat)} />
      <InfoRow label="Recoverable" value={sale ? "—" : formatNumber(line.recoverable)} />
      {line.flags.map((f) => (
        <Text key={f.code} size="xs" style={{ color: f.level === "error" ? theme.error : theme.warning }}>
          {f.message}
        </Text>
      ))}
      {line.method ? (
        <Text size="xs" dim>
          {line.method}
        </Text>
      ) : null}
      {canEdit ? (
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: spacing.sm, paddingTop: spacing.xs }}>
          <Button
            title="Correct"
            leftIcon="create-outline"
            variant="outline"
            size="sm"
            fullWidth={false}
            onPress={() => setEditing(true)}
          />
          <Button
            title={line.excluded ? "Include" : "Exclude"}
            leftIcon={line.excluded ? "add-circle-outline" : "remove-circle-outline"}
            variant={line.excluded ? "outline" : "ghost"}
            labelColor={line.excluded ? undefined : theme.error}
            style={
              line.excluded ? undefined : { borderWidth: CONTROL_BORDER, borderColor: theme.error }
            }
            size="sm"
            fullWidth={false}
            loading={exclude.isPending}
            onPress={() => exclude.mutate({ ...path, body: { excluded: !line.excluded } })}
          />
          {!line.reviewed && line.status === "review" ? (
            <Button
              title="Mark reviewed"
              leftIcon="checkmark-outline"
              size="sm"
              fullWidth={false}
              loading={review.isPending}
              onPress={() => review.mutate({ ...path, body: {} })}
            />
          ) : null}
        </View>
      ) : null}
      {editing ? (
        <LineEditModal calc={calc} line={line} visible onClose={() => setEditing(false)} />
      ) : null}
    </Card>
  );
}

export function LinesSection({ calc }: { calc: VatCalculationView }) {
  const { spacing } = useTheme();
  const [kind, setKind] = useState("all");
  const [status, setStatus] = useState("all");
  const [text, setText] = useState("");
  const [search, setSearch] = useState("");
  const reviewAll = useReviewAllVatLines();

  useEffect(() => {
    const t = setTimeout(() => setSearch(text.trim()), 400);
    return () => clearTimeout(t);
  }, [text]);

  const lines = useVatLines(calc.id, {
    kind: kind === "all" ? "" : kind,
    status: status === "all" ? "" : status,
    search,
  });
  const canEdit = calc.can_manage && calc.is_draft;
  const hasReview = calc.totals.counts.needs_review > 0;

  return (
    <View style={{ gap: spacing.sm }}>
      <Text family="heading" size="lg">
        Imported lines ({calc.totals.counts.lines})
      </Text>
      <ClassifySection calc={calc} />
      <Input
        placeholder="Search invoice, name or TRN"
        value={text}
        onChangeText={setText}
        leftIcon="search-outline"
        autoCapitalize="none"
      />
      <Select value={kind} onChange={(v) => setKind(v ?? "all")} options={KINDS} />
      <Select value={status} onChange={(v) => setStatus(v ?? "all")} options={STATUSES} />
      {canEdit && hasReview ? (
        <Button
          title="Review all"
          variant="outline"
          loading={reviewAll.isPending}
          onPress={() =>
            reviewAll.mutate(
              { params: { path: { calculation: calc.id } } },
              { onSuccess: (res) => toast.success(res.message ?? "Lines marked as reviewed") },
            )
          }
        />
      ) : null}
      {lines.isPending ? (
        <Text size="sm" dim>
          Loading lines…
        </Text>
      ) : lines.data && lines.data.items.length > 0 ? (
        <>
          {lines.data.items.map((l) => (
            <LineRow key={l.id} calc={calc} line={l} canEdit={canEdit} />
          ))}
          {lines.hasNextPage ? (
            <Button
              title="Load more"
              variant="outline"
              loading={lines.isFetchingNextPage}
              onPress={() => void lines.fetchNextPage()}
            />
          ) : null}
        </>
      ) : (
        <Text size="sm" dim>
          No lines match.
        </Text>
      )}
    </View>
  );
}
