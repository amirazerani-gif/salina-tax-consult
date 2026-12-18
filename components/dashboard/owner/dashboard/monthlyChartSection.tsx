/**
 * components/dashboard/owner/dashboard/monthlyChartSection.tsx
 * "Documents issued per month": a bar chart of the last six months
 * (GET /dashboard `invoices.months`), drawn with react-native-gifted-charts.
 * The chart is sized to the card it sits in, and each non-zero bar shows its
 * value above it.
 */
import { Card } from "@/components/ui/card";
import { Text } from "@/components/ui/text";
import type { Dashboard } from "@/hooks/resources/prod/owner/Dashboard.r";
import { useTheme } from "@/theme";
import React, { useState } from "react";
import { View } from "react-native";
import { BarChart } from "react-native-gifted-charts";
import { CardTitle } from "./cardTitle";

const CHART_HEIGHT = 160;

export function MonthlyChartSection({ data }: { data: Dashboard }) {
  const { theme, spacing } = useTheme();
  const [width, setWidth] = useState(0);
  const months = data.invoices.months;
  const highest = Math.max(...months.map((m) => m.documents), 0);

  const bars = months.map((m) => ({
    value: m.documents,
    label: m.label,
    frontColor: theme.primary,
    topLabelComponent:
      m.documents > 0
        ? () => (
            <Text size="xs" semibold style={{ marginBottom: 4 }}>
              {m.documents}
            </Text>
          )
        : undefined,
  }));

  const slot = months.length > 0 && width > 0 ? width / months.length : 0;
  const barWidth = Math.max(Math.min(slot * 0.62, 44), 12);

  return (
    <Card padding={spacing.lg} style={{ gap: spacing.md }}>
      <CardTitle
        title="Documents issued per month"
        subtitle={`Invoices and credit notes, last ${months.length} months.`}
      />
      <View onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
        {width > 0 ? (
          <BarChart
            data={bars}
            width={width}
            height={CHART_HEIGHT}
            barWidth={barWidth}
            spacing={Math.max(slot - barWidth, 4)}
            initialSpacing={(slot - barWidth) / 2}
            endSpacing={0}
            maxValue={Math.max(highest, 4)}
            noOfSections={4}
            barBorderTopLeftRadius={4}
            barBorderTopRightRadius={4}
            hideYAxisText
            yAxisThickness={0}
            xAxisThickness={1}
            xAxisColor={theme.border}
            rulesColor={theme.border}
            hideRules
            xAxisLabelTextStyle={{ color: theme.textSecondary, fontSize: 11 }}
            disableScroll
            isAnimated
          />
        ) : null}
      </View>
    </Card>
  );
}
