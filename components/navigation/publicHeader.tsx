/**
 * components/navigation/publicHeader.tsx
 * The header of the public side: the logo on the left, "Log in" and an
 * "Early access" (register) button on the right. There is no back button
 * and no menu: the public side is a single page.
 *
 * It applies the top safe-area inset itself. On narrow phones the company
 * name is dropped and only the logo stays, so the two actions always fit.
 */
import { Logo } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import { Text } from "@/components/ui/text";
import { useTheme } from "@/theme";
import { router } from "expo-router";
import { Pressable, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export const PUBLIC_HEADER_HEIGHT = 60;
/** Below this width the company name is hidden. */
const SHOW_NAME_FROM = 400;

export function PublicHeader() {
  const { theme, spacing } = useTheme();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();

  return (
    <View style={{ paddingTop: insets.top, backgroundColor: theme.background }}>
      <View
        style={{
          height: PUBLIC_HEADER_HEIGHT,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          paddingHorizontal: spacing.md,
          gap: spacing.sm,
        }}
      >
        <Pressable
          onPress={() => router.replace("/")}
          accessibilityRole="link"
          accessibilityLabel="Home"
          style={{ flexShrink: 1 }}
        >
          <Logo size={120} showName={width >= SHOW_NAME_FROM} />
        </Pressable>

        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: spacing.md,
          }}
        >
          <Pressable
            onPress={() => router.push("/(auth)/login")}
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel="Log in"
          >
            <Text size="sm" medium>
              Log in
            </Text>
          </Pressable>
          <Button
            title="Early access"
            size="md"
            fullWidth={false}
            onPress={() => router.push("/(auth)/register")}
          />
        </View>
      </View>
    </View>
  );
}
