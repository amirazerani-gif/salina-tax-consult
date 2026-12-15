/**
 * app/(dashboard)/user/_layout.tsx
 * Navigator for the `user` dashboard group, the one every signed-in user can
 * open. A Stack that uses the app header, so each screen only sets a title.
 * Swap the Stack for <Tabs> or a drawer here if the group needs different
 * navigation. The gate (verification, group check) lives one level up and
 * needs no changes.
 */
import { AppHeader } from "@/components/navigation/header";
import { Stack } from "expo-router";

export default function UserLayout() {
  return (
    <Stack
      screenOptions={{
        header: ({ options, route }) => (
          <AppHeader title={options.title ?? route.name} />
        ),
        gestureEnabled: true,
        animation: "slide_from_right",
      }}
    >
      <Stack.Screen name="index" options={{ title: "Account" }} />
    </Stack>
  );
}
