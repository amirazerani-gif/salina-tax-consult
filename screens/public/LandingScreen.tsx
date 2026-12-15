/**
 * screens/public/LandingScreen.tsx
 * The public home page: the only screen a signed-out visitor sees besides the
 * auth forms. It only arranges the sections, which live in
 * components/public/home/ (one file per section, copy in content.ts):
 *
 *   HeroSection → InvoiceSection → FeaturesSection → StepsSection
 *   → PricingSection → FaqSection → CtaSection (+ copyright)
 *
 * The header (logo, Log in, Early access) comes from the tabs layout. The
 * hero's "What setting up involves" link scrolls to the steps section, whose
 * offset is measured here.
 */
import { CtaSection } from "@/components/public/home/ctaSection";
import { FaqSection } from "@/components/public/home/faqSection";
import { FeaturesSection } from "@/components/public/home/featuresSection";
import { HeroSection } from "@/components/public/home/heroSection";
import { InvoiceSection } from "@/components/public/home/invoiceSection";
import { PricingSection } from "@/components/public/home/pricingSection";
import { StepsSection } from "@/components/public/home/stepsSection";
import { useTheme } from "@/theme";
import React, { useRef } from "react";
import { ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function LandingScreen() {
  const { theme, spacing } = useTheme();
  const insets = useSafeAreaInsets();
  const scrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const stepsY = useRef(0);

  return (
    <ScrollView
      ref={scrollRef}
      style={{ flex: 1, backgroundColor: theme.background }}
      contentContainerStyle={{ paddingBottom: insets.bottom + spacing.lg }}
      showsVerticalScrollIndicator={false}
    >
      <HeroSection
        onSecondaryPress={() =>
          scrollRef.current?.scrollTo({ y: stepsY.current, animated: true })
        }
      />
      <InvoiceSection />
      <FeaturesSection />
      <View onLayout={(e) => (stepsY.current = e.nativeEvent.layout.y)}>
        <StepsSection />
      </View>
      <PricingSection />
      <FaqSection />
      <CtaSection />
    </ScrollView>
  );
}
