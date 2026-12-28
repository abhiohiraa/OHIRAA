import type { Metadata } from "next";
import { siteMetadata } from "@/lib/site-metadata";
import { CartProvider } from "@/components/cart-context";
import "./fonts.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "OHIRAA — Timeless Elegance. Forever Yours.",
  description: siteMetadata.description,
  icons: { icon: "/assets/logo-icons/logo%20.PNG" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" data-scroll-behavior="smooth"><body><CartProvider>{children}</CartProvider></body></html>;
}
