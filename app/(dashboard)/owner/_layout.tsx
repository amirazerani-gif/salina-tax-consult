/**
 * app/(dashboard)/owner/_layout.tsx
 * Navigator for the `owner` dashboard group: the template's floating tab bar
 * (AppTabBar) with the owner's grouped menu, and the app header.
 *
 * A screen becomes a tab when it has a `tabBarIcon` option, so adding a tab
 * means adding a route file here and a <Tabs.Screen> below (and its row in
 * lib/constants/DRAWER_CONFIG.ts). Screens without `tabBarIcon` (an invoice, the
 * invoice form) are not in the bar; they are reached from other screens and
 * get a back button. `backBehavior="history"` makes back return to the
 * screen the user came from instead of the first tab.
 *
 * The bar floats over the content: scrollable screens add
 * `insets.bottom + TAB_BAR_CLEARANCE` of bottom padding.
 *
 * The role check lives one level up, in app/(dashboard)/_layout.tsx.
 */
import { useMessagePolling } from "@/hooks/resources/prod/Messages.r";
import { AppHeader } from "@/components/navigation/header";
import { AppTabBar } from "@/components/navigation/tabbar";
import { DRAWER_CONFIG } from "@/lib/constants/DRAWER_CONFIG";
import { Ionicons } from "@expo/vector-icons";
import { Tabs } from "expo-router";

export default function OwnerLayout() {
  useMessagePolling();
  return (
    <Tabs
      backBehavior="history"
      tabBar={(props) => <AppTabBar {...props} menuSections={DRAWER_CONFIG.owner}
          settingsHref="/(dashboard)/owner/profile"
        />}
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
        options={{
          title: "Dashboard",
          tabBarIcon: ({ color }) => (
            <Ionicons
              name="grid-outline"
              size={22}
              color={typeof color === "string" ? color : undefined}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="invoices"
        options={{
          title: "Invoices",
          tabBarIcon: ({ color }) => (
            <Ionicons
              name="document-text-outline"
              size={22}
              color={typeof color === "string" ? color : undefined}
            />
          ),
        }}
      />
      <Tabs.Screen name="createInvoice/index" options={{ title: "New invoice" }} />
      <Tabs.Screen name="received" options={{ title: "Received" }} />
      <Tabs.Screen name="receivedDetails/[id]" options={{ title: "Received invoice" }} />
      <Tabs.Screen name="participants" options={{ title: "Customers & suppliers" }} />
      <Tabs.Screen name="createParticipant/index" options={{ title: "Add customer or supplier" }} />
      <Tabs.Screen name="createParticipant/[id]" options={{ title: "Edit customer or supplier" }} />
      <Tabs.Screen name="legal-entities" options={{ title: "Legal entities" }} />
      <Tabs.Screen name="createLegalEntity/index" options={{ title: "Add legal entity" }} />
      <Tabs.Screen name="createLegalEntity/[id]" options={{ title: "Edit legal entity" }} />
      <Tabs.Screen name="team" options={{ title: "Team" }} />
      <Tabs.Screen name="billing" options={{ title: "Plan & usage" }} />
      <Tabs.Screen name="audit-log" options={{ title: "Audit log" }} />
      <Tabs.Screen name="notifications" options={{ title: "Notifications" }} />
      <Tabs.Screen name="profile" options={{ title: "Settings" }} />
      <Tabs.Screen name="data-export" options={{ title: "Data export" }} />
      <Tabs.Screen name="createInvoice/[id]" options={{ title: "Edit invoice" }} />
      <Tabs.Screen name="invoiceDetails/[id]" options={{ title: "Invoice" }} />
      <Tabs.Screen name="vat" options={{ title: "VAT calculation" }} />
      <Tabs.Screen name="vatClassifications" options={{ title: "Customer & supplier classifications" }} />
      <Tabs.Screen name="vatCalculation/[id]" options={{ title: "VAT calculation" }} />
      <Tabs.Screen name="services" options={{ title: "Services" }} />
      <Tabs.Screen name="corporateTax" options={{ title: "Corporate tax" }} />
      <Tabs.Screen name="taxReturn/[id]" options={{ title: "Tax return" }} />
      <Tabs.Screen name="requestService/[id]" options={{ title: "Request a service" }} />
      <Tabs.Screen name="serviceRequest/[id]" options={{ title: "Service request" }} />
      <Tabs.Screen name="messages" options={{ title: "Messages" }} />
      <Tabs.Screen name="chat/[id]" options={{ title: "Chat" }} />
      <Tabs.Screen name="myProvider" options={{ title: "My provider" }} />
      <Tabs.Screen name="providerInvoices" options={{ title: "Provider invoices" }} />
      <Tabs.Screen name="providerInvoice/[id]" options={{ title: "Provider invoice" }} />
    </Tabs>
  );
}
