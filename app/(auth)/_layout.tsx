/**
 * app/(auth)/_layout.tsx
 * Stack navigator for the screens a signed-out user can reach: login,
 * register, forgot-password, reset-password and two-factor. Add new auth
 * screens as files in this folder.
 *
 * The root layout protects this group, so it is only mounted while there is
 * no session. There is no redirect after signing in: the router swaps this
 * group for the dashboard on its own.
 */
import { useTheme } from "@/theme";
import { Stack } from "expo-router";

export default function AuthLayout() {
  const { theme } = useTheme();
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: theme.background },
      }}
    />
  );
}
