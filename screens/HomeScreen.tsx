/**
 * screens/HomeScreen.tsx
 * Placeholder for the Home tab. Replace it with your own screen.
 */
import { TAB_BAR_CLEARANCE } from "@/components/navigation/tabbar";
import { Text } from "@/components/ui/text";
import { useTheme } from "@/theme";
import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function HomeScreen() {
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
        paddingBottom: insets.bottom + TAB_BAR_CLEARANCE,
        backgroundColor: theme.background,
      }}
    >
      <Text size="xxl" bold>
        Hello world
      </Text>
      <Text dim>Edit screens/HomeScreen.tsx to get started.</Text>
    </View>
  );
}
