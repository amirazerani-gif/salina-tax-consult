/** The professional details, shared by sign-up and resubmitting a registration. */
import { Input, type InputProps } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { TextArea } from "@/components/ui/textArea";
import { useTheme } from "@/theme";
import React from "react";
import { View } from "react-native";

export function ProfessionalFields({ values, set, errors, emirates }: {
  values: Record<string, string>;
  set: (key: string) => (v: string | null) => void;
  errors: Record<string, string | undefined>;
  emirates: string[];
}) {
  const { spacing } = useTheme();
  const bind = (key: string) => ({ value: values[key] ?? "", onChangeText: set(key), error: errors[key] });
  const field = (key: string, label: string, props?: InputProps) => (
    <Input label={label} {...bind(key)} {...props} />
  );
  return (
    <View style={{ gap: spacing.md }}>
      {field("business_name", "Business or company name (if you have one)")}
      {field("country", "Country")}
      <Select
        label="Emirate (if in the UAE)"
        value={values.emirate || null}
        clearable
        placeholder="Not in the UAE"
        options={emirates.map((e) => ({ value: e, label: e }))}
        onChange={set("emirate")}
        error={errors.emirate}
      />
      {field("address", "Address")}
      <TextArea label="Professional qualifications" placeholder="e.g. ACCA, CA, FTA-registered tax agent" {...bind("qualifications")} />
      <TextArea label="Tax and accounting experience" {...bind("vat_experience")} />
      {field("years_experience", "Years of experience", { keyboardType: "number-pad" })}
      {field("company_trn", "Company TRN (if any)", { keyboardType: "number-pad" })}
      {field("license_details", "Licence or professional registration (if any)", { placeholder: "Authority, number and expiry date" })}
      <TextArea label="About you (optional)" {...bind("profile_description")} />
    </View>
  );
}
