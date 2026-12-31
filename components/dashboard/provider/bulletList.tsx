import { SectionCard } from "@/components/dashboard/shared/sectionCard";
import { Text } from "@/components/ui/text";
import React from "react";

export function BulletList({ title, items }: { title: string; items: string[] }) {
  if (!items.length) return null;
  return (
    <SectionCard title={title}>
      {items.map((item) => (
        <Text key={item} size="sm">• {item}</Text>
      ))}
    </SectionCard>
  );
}
