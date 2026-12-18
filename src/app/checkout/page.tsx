import type { Metadata } from "next";
import CheckoutPage from "@/components/checkout-page";

export const metadata: Metadata = {
  title: "Checkout | OHIRAA",
  description: "Review your OHIRAA jewellery order and delivery details.",
};

export default function Page() {
  return <CheckoutPage />;
}
