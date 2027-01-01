import Navbar from "@/components/ui/Navbar";
import Footer from "@/components/ui/Footer";
import HomeHero from "@/components/home/HomeHero";
import InstructorStorySection from "@/components/home/InstructorStorySection";
import StandoutSection from "@/components/home/StandoutSection";
import BookingJourneySection from "@/components/home/BookingJourneySection";
import SocialProofSection from "@/components/home/SocialProofSection";
import HomePricingSection from "@/components/home/HomePricingSection";
import { FaqStructuredData } from "@/components/seo/JsonLd";
import { HOME_FAQS } from "@/lib/marketing-data";

export default function Home() {
  return (
    <>
      <FaqStructuredData items={HOME_FAQS} />
      <Navbar />
      <main className="bg-[#fcfaf7] text-[#0b1224] overflow-x-clip">
        <HomeHero />
        <InstructorStorySection />
        <StandoutSection />
        <BookingJourneySection />
        <SocialProofSection />
        <HomePricingSection />
      </main>
      <Footer />
    </>
  );
}
