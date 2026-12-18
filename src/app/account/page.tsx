import type { Metadata } from "next";
import Link from "next/link";
import { Footer, Header } from "@/components/chrome";
import styles from "@/components/commerce-pages.module.css";

export const metadata: Metadata = { title: "Your Account | OHIRAA", description: "Find help with OHIRAA orders and get in touch with our jewellery care team." };
export default function AccountPage() {
  return <><Header /><main className={styles.page}><div className={styles.wrap}><div className={styles.crumb}><Link href="/">Home</Link>　›　My account</div><header className={styles.intro}><p className={styles.eyebrow}>A PERSONAL OHIRAA EXPERIENCE</p><h1 className={styles.title}>Your account</h1><p className={styles.description}>A little more care at every step. Our team is here to help with your order, your piece, and everything in between.</p></header><section className={styles.layout}><article className={styles.panel}><p className={styles.eyebrow}>WELCOME TO OHIRAA</p><h2>How may we help you?</h2><p>Account sign-in and order history are not available yet. For help with an existing order or a jewellery enquiry, our customer care team will be glad to assist.</p><div className={styles.links}><Link className={styles.button} href="/contact">Contact our team</Link><Link className={styles.outlineButton} href="/policies">Delivery & returns</Link></div></article><aside className={styles.panel}><h2>Continue exploring</h2><p>Discover a piece to mark a moment or browse the collection again.</p><div className={styles.links}><Link className={styles.outlineButton} href="/collections">Explore collections</Link><Link className={styles.outlineButton} href="/cart">View your bag</Link></div></aside></section></div></main><Footer /></>;
}
