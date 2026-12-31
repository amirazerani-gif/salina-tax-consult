import { isApiError } from "@/api/errors";
import { FormError } from "@/components/auth/formError";
import { FormModal } from "@/components/dashboard/provider/formModal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Text } from "@/components/ui/text";
import { TextArea } from "@/components/ui/textArea";
import { toast } from "@/components/ui/toast";
import { useInviteCustomer, type InviteBody } from "@/hooks/resources/prod/ProviderCustomers.r";
import React, { useState } from "react";

export function InviteModal({ countries, defaultCountry, onClose }: {
  countries: { iso: string; name: string; dial: string }[];
  defaultCountry: string;
  onClose: () => void;
}) {
  const invite = useInviteCustomer();
  const [v, setV] = useState<Record<string, string>>({ phone_country: defaultCountry });
  const errors = isApiError(invite.error) ? invite.error.fieldErrors : {};
  const bind = (key: string) => ({
    value: v[key] ?? "",
    onChangeText: (t: string) => setV((s) => ({ ...s, [key]: t })),
    error: errors[key],
  });

  return (
    <FormModal title="Invite a customer" onClose={onClose}>
      <Text size="sm" dim>We email them a secure link to register. They choose their own password. The link is valid for 7 days.</Text>
      <Input label="First name" {...bind("first_name")} />
      <Input label="Last name" {...bind("last_name")} />
      <Input label="Email address" keyboardType="email-address" autoCapitalize="none" {...bind("email")} />
      <Select label="Phone country" value={v.phone_country} options={countries.map((c) => ({ value: c.iso, label: `${c.name} ${c.dial}` }))} onChange={(c) => setV((s) => ({ ...s, phone_country: c ?? defaultCountry }))} />
      <Input label="Phone number (optional)" keyboardType="phone-pad" {...bind("phone")} />
      <Input label="Company name (optional)" {...bind("company_name")} />
      <TextArea label="Business details (optional, only you see them)" {...bind("business_details")} />
      <FormError message={invite.error ? invite.error.message ?? null : null} />
      <Button
        title="Send invitation"
        disabled={!v.first_name?.trim() || !v.last_name?.trim() || !v.email?.trim()}
        loading={invite.isPending}
        onPress={() =>
          invite.mutate(
            { body: v as unknown as InviteBody },
            { onSuccess: (res) => { toast.success(res.message ?? "Invitation sent"); onClose(); } },
          )
        }
      />
    </FormModal>
  );
}
