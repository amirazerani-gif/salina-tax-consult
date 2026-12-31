/**
 * Sign up as a service provider: account, professional details, services and
 * documents in one request. The session starts at once; the dashboard gate
 * then asks for email verification and, after it, waits for approval.
 */
import { isApiError } from "@/api/errors";
import { AuthScreen } from "@/components/auth/authScreen";
import { FormError } from "@/components/auth/formError";
import { PasswordRules } from "@/components/auth/passwordRules";
import { DocumentsField, emptyDocument, type DocumentRow } from "@/components/auth/providerRegister/documentsField";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input, type InputProps } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Text } from "@/components/ui/text";
import { TextArea } from "@/components/ui/textArea";
import { useMeta } from "@/hooks/resources/prod/Meta.r";
import { useProviderOptions, useProviderRegister } from "@/hooks/resources/prod/Provider.r";
import { useTheme } from "@/theme";
import React, { useState } from "react";
import { ActivityIndicator, View } from "react-native";

export default function ProviderRegisterScreen() {
  const { theme, spacing } = useTheme();
  const { data: options } = useProviderOptions();
  const { data: meta } = useMeta();
  const register = useProviderRegister();
  const [values, setValues] = useState<Record<string, string>>({
    phone_country: "AE",
    country: "United Arab Emirates",
  });
  const [categories, setCategories] = useState<string[]>([]);
  const [documents, setDocuments] = useState<DocumentRow[]>([emptyDocument(0)]);
  const [declared, setDeclared] = useState(false);

  const errors = isApiError(register.error) ? register.error.fieldErrors : {};
  const set = (key: string) => (v: string | null) => setValues((s) => ({ ...s, [key]: v ?? "" }));
  const bind = (key: string) => ({
    value: values[key] ?? "",
    onChangeText: set(key),
    error: errors[key],
  });
  const field = (key: string, label: string, props?: InputProps) => (
    <Input label={label} {...bind(key)} {...props} />
  );
  // Rows without a file are left out of the request.
  const attached = documents.flatMap(({ kind, file }) => (file ? [{ kind, file }] : []));
  const ready = declared && categories.length > 0 && attached.length > 0;

  return (
    <AuthScreen
      title="Register as a service provider"
      subtitle="Take VAT, Corporate Tax and e-invoicing jobs from our marketplace. We review every registration before it is approved."
    >
      {!options ? (
        <ActivityIndicator color={theme.primary} />
      ) : (
        <View style={{ gap: spacing.md }}>
          <Text semibold size="lg">Your account</Text>
          {field("first_name", "First name")}
          {field("last_name", "Last name")}
          {field("email", "Email", { keyboardType: "email-address", autoCapitalize: "none" })}
          <Select
            label="Phone country"
            value={values.phone_country}
            options={options.countries.map((c) => ({ value: c.iso, label: `${c.name} ${c.dial}` }))}
            onChange={set("phone_country")}
          />
          {field("phone", "Phone number", { keyboardType: "phone-pad", placeholder: "50 123 4567" })}
          {field("password", "Password", { secureTextEntry: true, showPasswordToggle: true, autoCapitalize: "none" })}
          <PasswordRules password={values.password ?? ""} rules={meta?.password_rules} />

          <Text semibold size="lg">Professional details</Text>
          {field("business_name", "Business or company name (if you have one)")}
          {field("country", "Country")}
          <Select
            label="Emirate (if in the UAE)"
            value={values.emirate || null}
            clearable
            placeholder="Not in the UAE"
            options={options.emirates.map((e) => ({ value: e, label: e }))}
            onChange={set("emirate")}
            error={errors.emirate}
          />
          {field("address", "Address")}
          <TextArea label="Professional qualifications" placeholder="e.g. ACCA, CA, FTA-registered tax agent" {...bind("qualifications")} />
          <TextArea label="Tax and accounting experience" {...bind("vat_experience")} />
          {field("years_experience", "Years of experience", { keyboardType: "number-pad" })}
          {field("company_trn", "Company TRN (if any)", { keyboardType: "number-pad" })}
          {field("license_details", "Licence or professional registration (if any)", { placeholder: "Authority, number and expiry date" })}

          <Text semibold>Services you offer</Text>
          {Object.entries(options.categories).map(([key, label]) => (
            <Checkbox
              key={key}
              label={label}
              checked={categories.includes(key)}
              onChange={(on) =>
                setCategories((c) => (on ? [...c, key] : c.filter((k) => k !== key)))
              }
            />
          ))}
          <FormError message={errors.service_categories ?? null} />
          <TextArea label="About you (optional)" {...bind("profile_description")} />
          <DocumentsField
            value={documents}
            onChange={setDocuments}
            kinds={options.document_kinds}
            maxMb={options.upload.max_mb}
          />
          <Checkbox
            label="I confirm that this information and these documents are true and complete, and that I am entitled to provide these services."
            checked={declared}
            onChange={setDeclared}
          />
          <FormError message={register.error ? Object.values(errors)[0] ?? register.error.message : null} />
          <Button
            title="Submit registration"
            size="lg"
            disabled={!ready}
            loading={register.isPending}
            onPress={() =>
              register.mutate({
                fields: { ...values, declaration: "1" },
                categories,
                documents: attached,
              })
            }
          />
        </View>
      )}
    </AuthScreen>
  );
}
