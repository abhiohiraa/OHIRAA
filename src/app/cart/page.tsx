import type { Metadata } from "next";
import { Footer, Header } from "@/components/chrome";
import { CartPageView } from "@/components/cart-page-view";
export const metadata: Metadata = { title: "Shopping Bag | OHIRAA", description: "Review your selected OHIRAA fine jewellery." };
export default function CartPage() { return <><Header /><CartPageView /><Footer /></>; }
