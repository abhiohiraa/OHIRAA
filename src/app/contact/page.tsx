import type { Metadata } from "next";
import { Header, Footer } from "@/components/chrome";
import { ContactLeadForm } from "@/components/contact-appointment";

export const metadata: Metadata = {
  title: "Contact OHIRAA | Private Client Services",
  description: "Share your jewellery enquiry with the OHIRAA private concierge.",
};

export default function ContactPage() {
  return (
    <>
      <Header />
      <ContactLeadForm />
      <Footer />
    </>
  );
}
