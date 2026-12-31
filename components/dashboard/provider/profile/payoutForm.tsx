/** The bank account payouts go to. Saving needs the account password. */
import { isApiError } from "@/api/errors";
import { FormError } from "@/components/auth/formError";
import { SectionCard } from "@/components/dashboard/shared/sectionCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "@/components/ui/toast";
import { useSavePayout } from "@/hooks/resources/prod/Provider.r";
import React, { useState } from "react";
import type { ProfileData } from "./profileForm";

export function PayoutForm({ payout }: { payout: ProfileData["payout"] }) {
  const save = useSavePayout();
  const [accountName, setAccountName] = useState(payout.account_name ?? "");
  const [bank, setBank] = useState(payout.bank_name ?? "");
  const [iban, setIban] = useState("");
  const [swift, setSwift] = useState(payout.swift ?? "");
  const [password, setPassword] = useState("");
  const errors = isApiError(save.error) ? save.error.fieldErrors : {};

  return (
    <SectionCard
      title="Payout details"
      description={payout.iban_hint ? `Saved account ending ${payout.iban_hint.slice(-4)}. To change anything, enter the IBAN again.` : "The bank account we pay your earnings to. Nothing saved yet."}
    >
      <Input label="Account holder name" value={accountName} onChangeText={setAccountName} error={errors.account_name} />
      <Input label="Bank" value={bank} onChangeText={setBank} error={errors.bank_name} />
      <Input label="IBAN" placeholder="AE07 0331 2345 6789 0123 456" value={iban} onChangeText={setIban} autoCapitalize="characters" autoCorrect={false} error={errors.iban} />
      <Input label="SWIFT / BIC (optional)" value={swift} onChangeText={setSwift} autoCapitalize="characters" autoCorrect={false} error={errors.swift} />
      <Input label="Your password, to confirm the change" value={password} onChangeText={setPassword} secureTextEntry showPasswordToggle autoCapitalize="none" error={errors.current_password} />
      <FormError message={save.error ? save.error.message : null} />
      <Button
        title="Save payout details"
        disabled={!accountName.trim() || !bank.trim() || !iban.trim() || !password}
        loading={save.isPending}
        onPress={() =>
          save.mutate(
            { body: { account_name: accountName.trim(), bank_name: bank.trim(), iban: iban.trim(), swift: swift.trim() || null, current_password: password } },
            { onSuccess: (res) => { setIban(""); setPassword(""); toast.success(res.message ?? "Payout details saved"); } },
          )
        }
      />
    </SectionCard>
  );
}
