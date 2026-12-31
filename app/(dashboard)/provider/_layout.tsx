/** The service provider's navigator: Dashboard, Marketplace and My jobs are tabs. */
import { AppHeader } from "@/components/navigation/header";
import { AppTabBar } from "@/components/navigation/tabbar";
import { DRAWER_CONFIG } from "@/lib/constants/DRAWER_CONFIG";
import { Ionicons } from "@expo/vector-icons";
import { Tabs } from "expo-router";
import type { ColorValue } from "react-native";

const icon =
  (name: React.ComponentProps<typeof Ionicons>["name"]) =>
  ({ color }: { color: ColorValue }) => (
    <Ionicons name={name} size={22} color={typeof color === "string" ? color : undefined} />
  );

export default function ProviderLayout() {
  return (
    <Tabs
      backBehavior="history"
      tabBar={(props) => (
        <AppTabBar
          {...props}
          menuSections={DRAWER_CONFIG.provider}
          settingsHref="/(dashboard)/provider/profile"
        />
      )}
      screenOptions={{
        header: ({ options, route }) => (
          <AppHeader
            title={options.title ?? route.name}
            back={options.tabBarIcon ? false : undefined}
          />
        ),
      }}
    >
      <Tabs.Screen
        name="index"
        options={{ title: "Dashboard", tabBarIcon: icon("grid-outline") }}
      />
      <Tabs.Screen
        name="marketplace"
        options={{ title: "Marketplace", tabBarIcon: icon("storefront-outline") }}
      />
      <Tabs.Screen
        name="jobs"
        options={{ title: "My jobs", tabBarIcon: icon("clipboard-outline") }}
      />
      <Tabs.Screen name="marketJob/[id]" options={{ title: "Job offer" }} />
      <Tabs.Screen name="job/[id]" options={{ title: "Job" }} />
      <Tabs.Screen name="jobCalculation/[id]" options={{ title: "VAT calculation" }} />
      <Tabs.Screen name="services" options={{ title: "My services" }} />
      <Tabs.Screen name="earnings" options={{ title: "Earnings" }} />
      <Tabs.Screen name="providerProfile" options={{ title: "Provider profile" }} />
      <Tabs.Screen name="registration" options={{ title: "Registration" }} />
      <Tabs.Screen name="notifications" options={{ title: "Notifications" }} />
      <Tabs.Screen name="profile" options={{ title: "Settings" }} />
    </Tabs>
  );
}
