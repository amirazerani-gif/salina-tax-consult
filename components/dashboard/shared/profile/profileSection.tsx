/**
 * components/dashboard/shared/profile/profileSection.tsx
 * "Profile information": name, email address and phone number (country and
 * number), saved with PATCH /settings/profile. The fields start from /me
 * (`phone_parts` holds the country and the national number). A rejected
 * field (a taken email, a bad number) shows under it. Changing the email
 * makes the backend ask for verification again; the dashboard gate then
 * sends the user to /verify-email.
 */
import { FormError, inlineErrors } from "@/components/auth/formError";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "@/components/ui/toast";
import { useMeta } from "@/hooks/resources/prod/Meta.r";
import { useUpdateProfile } from "@/hooks/resources/prod/Settings.r";
import type { Me } from "@/hooks/resources/prod/User.r";
import { useTheme } from "@/theme";
import React, { useState } from "react";
import { View } from "react-native";
import { PhoneField } from "./phoneField";
import { SectionCard } from "./sectionCard";

const FALLBACK = [{ iso: "AE", name: "United Arab Emirates", dial: "+971" }];

export function ProfileSection({ me }: { me: Me }) {
  const { spacing } = useTheme();
  const { data: meta } = useMeta();
  const countries = meta?.phone_countries?.length ? meta.phone_countries : FALLBACK;
  const update = useUpdateProfile();
  const { fields, general } = inlineErrors(update.error);

  const [name, setName] = useState(me.name);
  const [email, setEmail] = useState(me.email);
  const [country, setCountry] = useState(
    me.phone_parts?.country || meta?.default_phone_country || "AE",
  );
  const [phone, setPhone] = useState(me.phone_parts?.number ?? "");

  const save = () =>
    update.mutate(
      {
        body: {
          name: name.trim(),
          email: email.trim(),
          phone_country: country as never,
          phone: phone.trim() || null,
        },
      },
      { onSuccess: (res) => toast.success("Saved", res.message) },
    );

  return (
    <SectionCard
      title="Profile information"
      description="Update your name, email address and phone number"
    >
      <View style={{ gap: spacing.md }}>
        <Input
          label="Name"
          value={name}
          onChangeText={setName}
          autoComplete="name"
          textContentType="name"
          error={fields.name}
        />
        <Input
          label="Email address"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="email"
          textContentType="emailAddress"
          error={fields.email}
        />
        <PhoneField
          countries={countries}
          country={country}
          onCountryChange={setCountry}
          number={phone}
          onNumberChange={setPhone}
          error={fields.phone ?? fields.phone_country}
        />
        <FormError message={general} />
        <View style={{ flexDirection: "row" }}>
          <Button
            title="Save"
            fullWidth={false}
            loading={update.isPending}
            loadingTitle="Saving…"
            onPress={save}
          />
        </View>
      </View>
    </SectionCard>
  );
}
