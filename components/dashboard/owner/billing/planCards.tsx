/**
 * components/dashboard/owner/billing/planCards.tsx
 * The three summary cards at the top of Plan & usage:
 *
 *   Plan                  name, monthly fee and when it started
 *   Documents this month  documents counted against the plan's allowance,
 *                         with a bar (and the overage, if any)
 *   Limits                legal entities and users against the plan's caps,
 *                         and the price of an extra document
 *
 * With no subscription (`subscription` is null) the plan card says so and
 * the limits are left out.
 */
import { Card } from "@/components/ui/card";
import { Text } from "@/components/ui/text";
import type { Billing } from "@/hooks/resources/prod/owner/Billing.r";
import { formatDate, formatMoney } from "@/lib/format";
import { useTheme } from "@/theme";
import React from "react";
import { View } from "react-native";

const limit = (count: number, max: number | null) =>
  max == null ? `${count}` : `${count} / ${max}`;

export function PlanCards({ billing }: { billing: Billing }) {
  const { theme, spacing } = useTheme();
  const { subscription: plan, usage, counts } = billing;
  const included = plan?.included_documents ?? null;
  const used = usage.plan_allowance;
  const ratio = included ? Math.min(used / included, 1) : 0;

  return (
    <View style={{ gap: spacing.sm }}>
      <Card padding={spacing.lg} style={{ gap: spacing.xs }}>
        <Text size="sm" dim>
          Plan
        </Text>
        {plan ? (
          <>
            <Text family="heading" size="xl" accessibilityRole="header">
              {plan.plan}
            </Text>
            <Text size="sm">{formatMoney(plan.monthly_fee, "AED")} per month</Text>
            <Text size="xs" dim>
              Since {formatDate(plan.starts_on)}
            </Text>
          </>
        ) : (
          <Text>No active plan</Text>
        )}
      </Card>

      <Card padding={spacing.lg} style={{ gap: spacing.sm }}>
        <Text size="sm" dim>
          Documents this month
        </Text>
        <Text>
          <Text size="xl" semibold>
            {used}
          </Text>
          {included != null ? <Text dim> of {included} included</Text> : null}
        </Text>
        {included != null ? (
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
                width: `${ratio * 100}%`,
                height: "100%",
                backgroundColor: usage.overage > 0 ? theme.warning : theme.primary,
              }}
            />
          </View>
        ) : null}
        {usage.free_entitlement > 0 ? (
          <Text size="xs" dim>
            {usage.free_entitlement} free
          </Text>
        ) : null}
        {usage.overage > 0 ? (
          <Text size="xs" style={{ color: theme.warning }}>
            {usage.overage} extra · {formatMoney(usage.overage_amount, "AED")}
          </Text>
        ) : null}
      </Card>

      {plan ? (
        <Card padding={spacing.lg} style={{ gap: spacing.xs }}>
          <Text size="sm" dim>
            Limits
          </Text>
          <Text size="sm">
            Legal entities: {limit(counts.legal_entities, plan.max_legal_entities)}
          </Text>
          <Text size="sm">
            Users (incl. invitations): {limit(counts.users, plan.max_users)}
          </Text>
          <Text size="sm">
            Extra documents: {formatMoney(plan.overage_price, "AED")} each
          </Text>
        </Card>
      ) : null}
    </View>
  );
}
