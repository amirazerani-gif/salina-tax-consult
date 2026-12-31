/** Address, emirate, description and the services offered. The rest was reviewed and is read-only. */
import { isApiError } from "@/api/errors";
import { CategoriesField } from "@/components/auth/providerRegister/categoriesField";
import { FormError } from "@/components/auth/formError";
import { InfoRow, SectionCard } from "@/components/dashboard/shared/sectionCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Text } from "@/components/ui/text";
import { TextArea } from "@/components/ui/textArea";
import { toast } from "@/components/ui/toast";
import { useSaveProfile, type useProviderProfile } from "@/hooks/resources/prod/Provider.r";
import React, { useState } from "react";

export type ProfileData = NonNullable<ReturnType<typeof useProviderProfile>["data"]>;
type Body = Parameters<ReturnType<typeof useSaveProfile>["mutate"]>[0]["body"];

export function ProfileForm({ data }: { data: ProfileData }) {
  const { profile } = data;
  const save = useSaveProfile();
  const [address, setAddress] = useState(profile.address ?? "");
  const [emirate, setEmirate] = useState(profile.emirate ?? "");
  const [about, setAbout] = useState(profile.profile_description ?? "");
  const [categories, setCategories] = useState(profile.service_categories);
  const errors = isApiError(save.error) ? save.error.fieldErrors : {};

  return (
    <SectionCard title="Profile">
      <InfoRow label="Business name" value={profile.business_name} />
      <InfoRow label="Country" value={profile.country} />
      <InfoRow label="Experience" value={`${profile.years_experience} years`} />
      <Text size="xs" dim>To change your business name, country or qualifications, contact support: they are part of your reviewed registration.</Text>
      <Input label="Address" value={address} onChangeText={setAddress} error={errors.address} />
      <Select label="Emirate (if in the UAE)" value={emirate || null} clearable placeholder="Not in the UAE" options={data.emirates.map((e) => ({ value: e, label: e }))} onChange={(v) => setEmirate(v ?? "")} error={errors.emirate} />
      <CategoriesField options={data.categories} value={categories} onChange={setCategories} error={errors.service_categories} />
      <TextArea label="About you" value={about} onChangeText={setAbout} />
      <FormError message={save.error ? save.error.message : null} />
      <Button
        title="Save profile"
        disabled={!address.trim() || !categories.length}
        loading={save.isPending}
        onPress={() =>
          save.mutate(
            { body: { address: address.trim(), emirate: (emirate || null) as Body["emirate"], profile_description: about.trim() || null, service_categories: categories as Body["service_categories"] } },
            { onSuccess: (res) => toast.success(res.message ?? "Profile saved") },
          )
        }
      />
    </SectionCard>
  );
}
