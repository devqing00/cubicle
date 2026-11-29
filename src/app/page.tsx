import Navbar from "@/components/ui/Navbar";
import Footer from "@/components/ui/Footer";
import FizensLoader from "@/components/motion/FizensLoader";
import HeroSection from "@/components/sections/HeroSection";
import StatementSection from "@/components/sections/StatementSection";
import FeaturesBentoSection from "@/components/sections/FeaturesBentoSection";
import BenefitsSection from "@/components/sections/BenefitsSection";
import MetricsTestimonialsSection from "@/components/sections/MetricsTestimonialsSection";
import PricingSection from "@/components/sections/PricingSection";
import BriefingsSection from "@/components/sections/BriefingsSection";
import FAQSection from "@/components/sections/FAQSection";
import CTASection from "@/components/sections/CTASection";

export default function Home() {
  return (
    <>
      <FizensLoader />
      <Navbar />
      <main>
        <HeroSection />
        <StatementSection />
        <FeaturesBentoSection />
        <BenefitsSection />
        <MetricsTestimonialsSection />
        <PricingSection />
        <BriefingsSection />
        <FAQSection />
        <CTASection />
      </main>
      <Footer />
    </>
  );
}
