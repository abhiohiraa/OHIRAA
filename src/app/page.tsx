import { Header, Footer } from "@/components/chrome";
import { BestSellersSection, HeroCarousel } from "@/components/home-interactions";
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
  TestimonialsSection,
} from "@/components/home-sections";

export default function HomePage() {
  return <>
    <Header />
    <main>
      <HeroCarousel />
      <CategorySection />
      <FeaturedSection />
      <FounderSection />
      <BenefitsSection />
      <CollectionsTopSection />
      <BestSellersSection />
      <CollectionsBottomSection />
      <AppointmentSection />
      <TestimonialsSection />
      <FAQSection />
      <JournalSection />
    </main>
    <Footer />
  </>;
}
