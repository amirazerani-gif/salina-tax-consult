/**
 * screens/dashboard/DashboardHomeScreen.tsx
 * Placeholder for the dashboard. Replace it with your own screen.
 */
import { Text } from "@/components/ui/text";
import { useTheme } from "@/theme";
import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function DashboardHomeScreen() {
  const { theme, spacing } = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <View
      style={{
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        gap: spacing.xs,
        padding: spacing.md,
        paddingBottom: insets.bottom + spacing.md,
        backgroundColor: theme.background,
      }}
    >
      <Text size="xxl" bold>
        Hello dashboard
      </Text>
      <Text dim>Edit screens/dashboard/DashboardHomeScreen.tsx to get started.</Text>
    </View>
  );
}
