import type { Metadata } from "next";
import { SavedItemsPage } from "@/components/saved-items-page";
export const metadata: Metadata = { title: "Wishlist | OHIRAA", description: "Keep your favourite OHIRAA jewellery close at hand." };
export default function WishlistPage() { return <SavedItemsPage />; }
