import { Header, Footer } from "@/components/chrome";
import { BestSellersSection, HeroCarousel } from "@/components/home-interactions";
import { WelcomeOfferModal } from "@/components/welcome-offer-modal";
import { StoriesReelsServer } from "@/components/stories-reels-server";
import {
  AppointmentSection,
  BenefitsSection,
  CategorySection,
  CollectionsBottomSection,
  CollectionsTopSection,
  FAQSection,
  FeaturedSection,
  FounderSection,
  BlogSection,
  TrustStripSection,
} from "@/components/home-sections";

export const revalidate = 300;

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
      <StoriesReelsServer />
      <FAQSection />
      <BlogSection />
    </main>
    <Footer />
  </>;
}
