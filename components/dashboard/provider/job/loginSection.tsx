/** The customer's FTA login, shown on request; every opening is recorded. */
import { Button } from "@/components/ui/button";
import { Text } from "@/components/ui/text";
import { useOpenCustomerLogin, type ProviderJob } from "@/hooks/resources/prod/Provider.r";
import { useTheme } from "@/theme";
import React from "react";
import { View } from "react-native";

export function CustomerLogin({ job }: { job: ProviderJob }) {
  const { spacing } = useTheme();
  const open = useOpenCustomerLogin();
  const login = open.data?.data;
  if (!job.login.needed && !job.login.given) return null;

  return (
    <View style={{ gap: spacing.sm }}>
      <Text semibold>Customer's FTA (EmaraTax) login</Text>
      {!job.login.given ? (
        <Text size="sm" dim>
          The customer has not entered the login yet. Ask for it with "Ask the customer for documents"; never ask for it by message.
        </Text>
      ) : login ? (
        <>
          <Text size="sm" selectable>Username: {login.username}</Text>
          <Text size="sm" selectable>Password: {login.password}</Text>
          {login.notes ? <Text size="sm">{login.notes}</Text> : null}
          <Button title="Hide" variant="outline" onPress={() => open.reset()} />
        </>
      ) : (
        <>
          <Text size="sm" dim>Opening it is recorded with your name and the time.</Text>
          <Button title="Show login" variant="outline" loading={open.isPending} onPress={() => open.mutate({ params: { path: { job: job.id } } })} />
        </>
      )}
    </View>
  );
}
