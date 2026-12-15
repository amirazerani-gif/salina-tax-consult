/**
 * app/(tabs)/_layout.tsx
 * The public side. There is exactly one page (index) and no tab bar: the
 * layout only supplies the header with the logo and the Log in / Early
 * access actions.
 *
 * Signed-in users never see this group: the root layout protects it, so it
 * is only mounted while there is no session.
 *
 * It stays a <Tabs> navigator so a public tab can be added later; hiding the
 * bar is `tabBar={() => null}`.
 */
import { PublicHeader } from "@/components/navigation/publicHeader";
import { Tabs } from "expo-router";

export default function PublicLayout() {
  return (
    <Tabs
      tabBar={() => null}
      screenOptions={{ header: () => <PublicHeader /> }}
    >
      <Tabs.Screen name="index" options={{ title: "Home" }} />
    </Tabs>
  );
}
