/**
 * components/dashboard/owner/dashboard/setupChecklist.tsx
 * "Get ready to send e-invoices": the setup steps from GET /dashboard with a
 * progress bar. Done steps are struck through; pending ones show their
 * description. Hidden once every step is done.
 *
 * The API's step `href` is a web URL, so steps are mapped to app screens by
 * `key` in SETUP_ROUTES below. A step with no entry is not tappable, and the
 * "Next:" button only appears for a step that has a screen. Fill the map as
 * the screens land (legal entities, ASP appointment, customers, team, 2FA).
 */
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Icon } from "@/components/ui/icon";
import { Text } from "@/components/ui/text";
import type { Dashboard } from "@/hooks/resources/prod/owner/Dashboard.r";
import { useTheme } from "@/theme";
import { router, type Href } from "expo-router";
import React from "react";
import { Pressable, View } from "react-native";
import { CardTitle } from "./cardTitle";

/** Setup step key → the app screen that completes it. */
const SETUP_ROUTES: Partial<Record<string, Href>> = {};

export function SetupChecklist({ data }: { data: Dashboard }) {
  const { theme, spacing, radius } = useTheme();
  const steps = data.setup;
  const done = steps.filter((s) => s.done).length;
  if (steps.length === 0 || done === steps.length) return null;

  const next = steps.find((s) => !s.done);
  const nextRoute = next ? SETUP_ROUTES[next.key] : undefined;

  return (
    <Card padding={spacing.lg} style={{ gap: spacing.md }}>
      <CardTitle
        title="Get ready to send e-invoices"
        subtitle={`${done} of ${steps.length} done`}
      />

      {next && nextRoute ? (
        <View style={{ flexDirection: "row" }}>
          <Button
            title={`Next: ${next.title}`}
            size="sm"
            rightIcon="arrow-forward"
            fullWidth={false}
            onPress={() => router.push(nextRoute)}
          />
        </View>
      ) : null}

      <View
        style={{
          height: 6,
          borderRadius: 3,
          backgroundColor: theme.border,
          overflow: "hidden",
        }}
      >
        <View
          style={{
            width: `${(done / steps.length) * 100}%`,
            height: "100%",
            backgroundColor: theme.primary,
          }}
        />
      </View>

      <View style={{ gap: spacing.sm }}>
        {steps.map((step) => {
          const route = SETUP_ROUTES[step.key];
          return (
            <Pressable
              key={step.key}
              disabled={step.done || !route}
              onPress={() => route && router.push(route)}
              accessibilityRole={route && !step.done ? "button" : undefined}
              style={{
                flexDirection: "row",
                gap: spacing.md,
                padding: spacing.md,
                borderRadius: radius.md,
                borderWidth: 1,
                borderColor: theme.border,
                backgroundColor: step.done ? theme.surfaceSecondary : theme.surface,
              }}
            >
              <Icon
                name={step.done ? "checkmark-circle" : "ellipse-outline"}
                size={20}
                color={step.done ? theme.success : theme.textTertiary}
              />
              <View style={{ flex: 1, gap: 2 }}>
                <Text
                  medium
                  dim={step.done}
                  style={
                    step.done ? { textDecorationLine: "line-through" } : undefined
                  }
                >
                  {step.title}
                </Text>
                {!step.done ? (
                  <Text size="sm" dim>
                    {step.description}
                  </Text>
                ) : null}
              </View>
            </Pressable>
          );
        })}
      </View>
    </Card>
  );
}
