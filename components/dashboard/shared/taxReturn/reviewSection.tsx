/**
 * The team's calculation, by `review.status`: sent (accept or ask for
 * changes), changes_requested, accepted (give the EmaraTax login), filed.
 * Actions need `can_manage`.
 */
import { ConfirmModal } from "@/components/dashboard/shared/confirmModal";
import { InfoRow, SectionCard } from "@/components/dashboard/shared/sectionCard";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Text } from "@/components/ui/text";
import { TextArea } from "@/components/ui/textArea";
import { toast } from "@/components/ui/toast";
import {
  useAcceptTaxReview,
  useDeleteFilingLogin,
  useDownloadTaxReport,
  useRequestTaxChanges,
  useSaveFilingLogin,
  type TaxReturn,
} from "@/hooks/resources/prod/Tax.r";
import { formatDateTime, formatMoney } from "@/lib/format";
import { useTheme } from "@/theme";
import React, { useState } from "react";
import { View } from "react-native";

const FIGURES = [
  ["taxable_income", "Taxable income"],
  ["taxable_above_threshold", "Taxable above threshold"],
  ["corporate_tax_liability", "Corporate tax liability"],
  ["tax_credits", "Tax credits"],
  ["corporate_tax_payable", "Corporate tax payable"],
] as const;

export function ReviewSection({ item, showReport }: { item: TaxReturn; showReport: boolean }) {
  const { review, can_manage } = item;
  const { spacing } = useTheme();
  const download = useDownloadTaxReport();
  if (!review.status) return null;
  return (
    <SectionCard title="Tax calculation">
      {review.figures
        ? FIGURES.map(([key, label]) => (
            <InfoRow key={key} label={label} value={formatMoney(review.figures?.[key], "AED")} />
          ))
        : null}
      {review.note ? <Text size="sm">{review.note}</Text> : null}
      {showReport ? (
        <Button
          title="Download Excel report"
          leftIcon="download-outline"
          variant="outline"
          loading={download.isPending}
          onPress={() => download.mutate({ id: item.id, name: item.title })}
        />
      ) : null}
      <View style={{ gap: spacing.md }}>
        {review.status === "sent" && can_manage ? <Respond id={item.id} /> : null}
        {review.status === "changes_requested" ? (
          <Text size="sm" dim>
            You asked for changes: {review.response_note}. Our team will send an updated
            calculation.
          </Text>
        ) : null}
        {review.status === "accepted" ? <FilingLogin item={item} /> : null}
        {review.status === "filed" ? (
          <>
            <InfoRow label="Filed" value={formatDateTime(review.filed_at)} />
            <InfoRow label="FTA reference" value={review.fta_reference} />
          </>
        ) : null}
      </View>
    </SectionCard>
  );
}

function Respond({ id }: { id: string }) {
  const accept = useAcceptTaxReview();
  const changes = useRequestTaxChanges();
  const [agreed, setAgreed] = useState(false);
  const [reason, setReason] = useState("");
  const path = { params: { path: { computation: id } } };
  return (
    <>
      <Checkbox label="I accept this calculation." checked={agreed} onChange={setAgreed} />
      <Button
        title="Accept calculation"
        disabled={!agreed}
        loading={accept.isPending}
        onPress={() =>
          accept.mutate(
            { ...path, body: { accept: true } },
            { onSuccess: (res) => toast.success(res.message ?? "Accepted") },
          )
        }
      />
      <TextArea label="What should change?" value={reason} onChangeText={setReason} />
      <Button
        title="Ask for changes"
        variant="outline"
        disabled={!reason.trim()}
        loading={changes.isPending}
        onPress={() =>
          changes.mutate(
            { ...path, body: { reason: reason.trim() } },
            { onSuccess: (res) => toast.success(res.message ?? "Sent") },
          )
        }
      />
    </>
  );
}

function FilingLogin({ item }: { item: TaxReturn }) {
  const { theme } = useTheme();
  const save = useSaveFilingLogin();
  const remove = useDeleteFilingLogin();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [authorise, setAuthorise] = useState(false);
  const [error, setError] = useState<string>();
  const [ask, setAsk] = useState(false);
  const path = { params: { path: { computation: item.id } } };
  const { credentials_given, credentials_saved_at } = item.review;

  if (credentials_given) {
    return (
      <>
        <Text size="sm">EmaraTax login saved {formatDateTime(credentials_saved_at)}.</Text>
        {item.can_manage ? (
          <Button
            title="Delete login"
            variant="ghost"
            labelColor={theme.error}
            onPress={() => setAsk(true)}
          />
        ) : null}
        <ConfirmModal
          visible={ask}
          title="Delete the saved login?"
          message="You can save it again later."
          confirmLabel="Delete"
          destructive
          loading={remove.isPending}
          onClose={() => setAsk(false)}
          onConfirm={() => remove.mutate(path, { onSuccess: () => setAsk(false) })}
        />
      </>
    );
  }
  if (!item.can_manage) return null;
  return (
    <>
      <Text size="sm" dim>
        Give your EmaraTax login so we can file the return. It is stored encrypted and deleted when
        the return is filed. EmaraTax may send a one-time code to your registered mobile or email.
      </Text>
      <Input label="Username" value={username} onChangeText={setUsername} autoCapitalize="none" autoCorrect={false} />
      <Input label="Password" value={password} onChangeText={setPassword} secureTextEntry showPasswordToggle autoCapitalize="none" />
      <Checkbox
        label="I authorise the team to use this login to file my Corporate Tax return."
        checked={authorise}
        onChange={setAuthorise}
        error={error}
      />
      <Button
        title="Save login"
        disabled={!username || !password || !authorise}
        loading={save.isPending}
        onPress={() => {
          setError(undefined);
          save.mutate(
            { ...path, body: { username, password, authorise } },
            {
              onSuccess: (res) => {
                toast.success(res.message ?? "Login saved");
                setPassword("");
              },
              onError: (e) => setError((e as { message?: string }).message ?? "Could not save"),
            },
          );
        }}
      />
    </>
  );
}
