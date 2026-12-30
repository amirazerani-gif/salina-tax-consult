/**
 * components/dashboard/shared/vatCalculation/uploadSection.tsx
 * "Upload a file": choose whether the file holds sales or purchases, pick an
 * .xlsx or .csv and check it; the templates can be downloaded here too. The backend keeps a checked file pending; the
 * PendingImport card below shows what it found and lets the person confirm.
 * Only shown when the person can import (`can_import`) and the calculation is
 * a draft.
 */
import { SectionCard } from "@/components/dashboard/shared/sectionCard";
import { Button } from "@/components/ui/button";
import { Chip } from "@/components/ui/chip";
import { Select } from "@/components/ui/select";
import { Text } from "@/components/ui/text";
import { toast } from "@/components/ui/toast";
import {
  useDownloadVatFile,
  useUploadVatFile,
  type PickedFile,
  type VatCalculationView,
} from "@/hooks/resources/prod/Vat.r";
import { useTheme } from "@/theme";
import { formatNumber } from "@/lib/format";
import * as DocumentPicker from "expo-document-picker";
import React, { useState } from "react";
import { View } from "react-native";

const TEMPLATES = [
  { label: "Sales (Excel)", kind: "sales", format: "xlsx" },
  { label: "Sales (CSV)", kind: "sales", format: "csv" },
  { label: "Purchases (Excel)", kind: "purchases", format: "xlsx" },
  { label: "Purchases (CSV)", kind: "purchases", format: "csv" },
] as const;

export function UploadSection({ calc }: { calc: VatCalculationView }) {
  const { spacing } = useTheme();
  const upload = useUploadVatFile();
  const download = useDownloadVatFile();
  const [kind, setKind] = useState<"sales" | "purchases">("sales");
  const [file, setFile] = useState<PickedFile | null>(null);

  async function pick() {
    const res = await DocumentPicker.getDocumentAsync({
      type: [
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "text/csv",
        "text/comma-separated-values",
        "application/vnd.ms-excel",
      ],
      copyToCacheDirectory: true,
      multiple: false,
    });
    if (res.canceled) return;
    const a = res.assets[0];
    setFile({ uri: a.uri, name: a.name, mimeType: a.mimeType });
  }

  function check() {
    if (!file) return;
    upload.mutate(
      { id: calc.id, kind, file },
      {
        onSuccess: () => {
          setFile(null);
          toast.success("File checked. Review it below, then confirm.");
        },
      },
    );
  }

  return (
    <SectionCard
      title="Upload a file"
      description={`Excel (.xlsx) or CSV made from the template, up to ${formatNumber(calc.limits.max_rows, 0)} lines and ${calc.limits.max_file_mb} MB. Nothing is added to the totals until you have seen the validation report and confirmed.`}
    >
      <Select
        label="File contains"
        value={kind}
        onChange={(v) => setKind(v === "purchases" ? "purchases" : "sales")}
        options={[
          { value: "sales", label: "Sales" },
          { value: "purchases", label: "Purchases" },
        ]}
      />
      <Button
        title={file ? file.name : "Choose file"}
        leftIcon="document-attach-outline"
        variant="outline"
        onPress={pick}
      />
      <Button title="Check file" disabled={!file} loading={upload.isPending} onPress={check} />
      <View style={{ gap: spacing.sm }}>
        <Text size="xs" dim>
          Download a template
        </Text>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: spacing.sm }}>
          {TEMPLATES.map((t) => (
            <Chip
              key={t.label}
              label={t.label}
              leftIcon="download-outline"
              size="sm"
              onPress={() => download.mutate({ what: "template", kind: t.kind, format: t.format })}
            />
          ))}
        </View>
      </View>
    </SectionCard>
  );
}
