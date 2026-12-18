import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Footer, Header } from "@/components/chrome";
import styles from "@/components/commerce-pages.module.css";

export const metadata: Metadata = { title: "Fine Jewellery Collections | OHIRAA", description: "Explore OHIRAA fine jewellery by category and discover signature collections." };
const categories = [
  ["Rings", "/collections/rings", "/assets/categories/rings-poster.png", "A forever piece, shaped around your story."],
  ["Earrings", "/collections/earrings", "/assets/categories/earrings-poster.png", "Everyday light, with a little more brilliance."],
  ["Necklaces", "/collections/necklaces", "/assets/categories/necklaces-poster.png", "A considered finish for every neckline."],
  ["Bracelets", "/collections/bracelets", "/assets/categories/bracelets-poster.png", "An elegant detail that moves with you."],
  ["For Him", "/collections/for-him", "/assets/categories/for-him-poster.png", "Distinctive forms with enduring character."],
];
const features = [
  ["Best Selling Jewelry", "/collections/best-selling-jewelry", "/assets/collections/best-selling-jewelry-image.png", "The pieces our clients return to."],
  ["Antique Old Cut", "/collections/antique-old-cut-jewelry", "/assets/collections/antique-old-cut-jewelry-image.png", "Old-world character, made to be treasured."],
  ["Customized Stud Earrings", "/collections/customized-stud-earrings", "/assets/collections/customized-stud-earrings-diamond-shape-options.png", "Choose a shape that feels like you."],
  ["The Jewellery Display", "/collections/jewellery-display", "/assets/collections/jewelry-display-blue-ring-tray.png", "A closer look at the details."],
];
export default function CollectionsPage() {
  return <><Header /><main className={styles.page}><div className={styles.wrap}><div className={styles.crumb}><Link href="/">Home</Link>　›　Collections</div><header className={styles.intro}><p className={styles.eyebrow}>THE OHIRAA EDIT</p><h1 className={styles.title}>Find your forever piece</h1><p className={styles.description}>Explore fine jewellery by form, feeling and finish. Each collection brings together considered design and timeless detail.</p></header><section aria-label="Shop by category" className={styles.categoryGrid}>{categories.map(([name, href, image, copy]) => <Link className={styles.categoryCard} href={href} key={name}><div className={styles.categoryImage}><Image src={image} alt={`${name} jewellery`} fill sizes="(max-width: 640px) 46vw, 20vw" /></div><h2>{name}</h2><span>{copy}</span></Link>)}</section><div className={styles.sectionHead}><h2>Collections to discover</h2><i /></div><section className={styles.featureGrid} aria-label="Featured collections">{features.map(([name, href, image, copy]) => <Link href={href} className={styles.featureCard} key={name}><div className={styles.featureImage}><Image src={image} alt="" fill sizes="(max-width: 640px) 100vw, 50vw" /></div><div className={styles.featureCopy}><small>{copy}</small><h3>{name}</h3></div></Link>)}</section></div></main><Footer /></>;
}
