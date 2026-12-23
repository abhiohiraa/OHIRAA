import { Header, Footer } from "@/components/chrome";
import { BestSellersSection, HeroCarousel } from "@/components/home-interactions";
import { WelcomeOfferModal } from "@/components/welcome-offer-modal";
import {
  AppointmentSection,
  BenefitsSection,
  CategorySection,
  CollectionsBottomSection,
  CollectionsTopSection,
  FAQSection,
  FeaturedSection,
  FounderSection,
  JournalSection,
  TrustStripSection,
} from "@/components/home-sections";

export default function HomePage() {
  return <>
    <Header />
    <WelcomeOfferModal />
    <main>
      <HeroCarousel />
      <TrustStripSection />
      <CategorySection />
      <FeaturedSection />
      <FounderSection />
      <BenefitsSection />
      <CollectionsTopSection />
      <BestSellersSection />
      <CollectionsBottomSection />
      <AppointmentSection />
      <FAQSection />
      <JournalSection />
    </main>
    <Footer />
  </>;
}
