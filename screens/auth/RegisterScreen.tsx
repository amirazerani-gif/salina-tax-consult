import { AuthScreen } from "@/components/auth/authScreen";
import { FormError, inlineErrors } from "@/components/auth/formError";
import { PasswordRules } from "@/components/auth/passwordRules";
import { TextLink } from "@/components/auth/textLink";
import { Button } from "@/components/ui/button";
import { Dropdown, DropdownItem } from "@/components/ui/dropdown";
import type { TextInputRef } from "@/components/ui/field";
import { Icon } from "@/components/ui/icon";
import { Input } from "@/components/ui/input";
import { Text } from "@/components/ui/text";
import { useMeta } from "@/hooks/resources/prod/Meta.r";
import { useRegister, type RegisterInput } from "@/hooks/resources/prod/Auth.r";
import { controlMetrics, CONTROL_BORDER, typography, useTheme } from "@/theme";
import { useRef, useState } from "react";
import { Pressable, View } from "react-native";

const FALLBACK_COUNTRY = {
  iso: "AE",
  name: "United Arab Emirates",
  dial: "+971",
};

export default function RegisterScreen() {
  const { theme, spacing, radius } = useTheme();
  const m = controlMetrics("lg");
  const lastRef = useRef<TextInputRef>(null);
  const emailRef = useRef<TextInputRef>(null);
  const phoneRef = useRef<TextInputRef>(null);
  const passwordRef = useRef<TextInputRef>(null);

  const { data: meta } = useMeta();
  const countries = meta?.phone_countries?.length
    ? meta.phone_countries
    : [FALLBACK_COUNTRY];

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [countryIso, setCountryIso] = useState<string | null>(null);
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");

  const country =
    countries.find(
      (c) => c.iso === (countryIso ?? meta?.default_phone_country),
    ) ?? countries[0];

  const { mutate, isPending, error } = useRegister();
  const { fields, general } = inlineErrors(error);

  const submit = () =>
    mutate({
      first_name: firstName.trim(),
      last_name: lastName.trim(),
      email: email.trim(),
      phone_country: country.iso as RegisterInput["phone_country"],
      phone: phone.trim(),
      password,
    });

  return (
    <AuthScreen
      title="Create a new account"
      subtitle="Free to start, no credit card required."
      footer={
        <View
          style={{ flexDirection: "row", gap: spacing.xs, flexWrap: "wrap" }}
        >
          <Text dim>Already have an account?</Text>
          <TextLink href="/(auth)/login" replace>
            Log in
          </TextLink>
          <TextLink href="/(auth)/register-provider">Register as a service provider</TextLink>
        </View>
      }
    >
      <Input
        label="First name"
        placeholder="e.g. Ahmad"
        size="lg"
        value={firstName}
        onChangeText={setFirstName}
        autoCapitalize="words"
        autoComplete="given-name"
        textContentType="givenName"
        returnKeyType="next"
        onSubmitEditing={() => lastRef.current?.focus()}
        error={fields.first_name}
      />
      <Input
        ref={lastRef}
        label="Last name"
        placeholder="e.g. Al Mansoori"
        size="lg"
        value={lastName}
        onChangeText={setLastName}
        autoCapitalize="words"
        autoComplete="family-name"
        textContentType="familyName"
        returnKeyType="next"
        onSubmitEditing={() => emailRef.current?.focus()}
        error={fields.last_name}
      />
      <Input
        ref={emailRef}
        label="Email"
        placeholder="e.g. ahmad@company.ae"
        size="lg"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="email"
        textContentType="emailAddress"
        returnKeyType="next"
        onSubmitEditing={() => phoneRef.current?.focus()}
        error={fields.email}
      />

      <View style={{ gap: spacing.xs + 2 }}>
        <Text size="sm" weight={typography.labelWeight}>
          Phone number
        </Text>
        <View style={{ flexDirection: "row", gap: spacing.sm }}>
          <Dropdown
            panelWidth={280}
            maxHeight={300}
            trigger={({ toggle }) => (
              <Pressable
                onPress={toggle}
                accessibilityRole="button"
                accessibilityLabel={`Phone country: ${country.name}`}
                style={{
                  height: m.height,
                  flexDirection: "row",
                  alignItems: "center",
                  gap: spacing.sm,
                  paddingHorizontal: spacing.md,
                  borderRadius: radius.sm,
                  borderWidth: CONTROL_BORDER,
                  borderColor: theme.borderStrong,
                  backgroundColor: theme.surfaceSecondary,
                }}
              >
                <Text weight="semibold">{country.iso}</Text>
                <Text>{country.dial}</Text>
                <Icon
                  name="chevron-down"
                  size={16}
                  color={theme.textSecondary}
                />
              </Pressable>
            )}
          >
            {countries.map((c) => (
              <DropdownItem
                key={c.iso}
                label={`${c.name}  ${c.dial}`}
                selected={c.iso === country.iso}
                onPress={() => setCountryIso(c.iso)}
              />
            ))}
          </Dropdown>
          <View style={{ flex: 1 }}>
            <Input
              ref={phoneRef}
              placeholder="50 123 4567"
              size="lg"
              value={phone}
              onChangeText={setPhone}
              keyboardType="phone-pad"
              autoComplete="tel-national"
              textContentType="telephoneNumber"
              returnKeyType="next"
              onSubmitEditing={() => passwordRef.current?.focus()}
            />
          </View>
        </View>
        {fields.phone || fields.phone_country ? (
          <Text size="xs" style={{ color: theme.error }}>
            {fields.phone ?? fields.phone_country}
          </Text>
        ) : null}
      </View>

      <View style={{ gap: spacing.sm }}>
        <Input
          ref={passwordRef}
          label="Password"
          placeholder="Create a password"
          size="lg"
          showPasswordToggle
          secureTextEntry
          value={password}
          onChangeText={setPassword}
          autoComplete="new-password"
          textContentType="newPassword"
          returnKeyType="go"
          onSubmitEditing={submit}
          error={fields.password}
        />
        <PasswordRules password={password} rules={meta?.password_rules} />
      </View>

      <FormError message={general} />

      <Button
        title="Create account"
        size="lg"
        loading={isPending}
        loadingTitle="Creating account…"
        onPress={submit}
      />
    </AuthScreen>
  );
}
