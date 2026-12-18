import type { Metadata } from "next";
import { Header, Footer } from "@/components/chrome";
import { ContactAppointment } from "@/components/contact-appointment";

export const metadata: Metadata = {
  title: "Book an Appointment | OHIRAA",
  description: "Schedule a private jewellery consultation or custom design appointment with the OHIRAA concierge.",
};

export default function ContactPage() {
  return (
    <>
      <Header />
      <ContactAppointment />
      <Footer />
    </>
  );
}
