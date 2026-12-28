"use client";

import { useMemo, useRef, useState } from "react";
// @ts-expect-error React Bits component is kept in its supplied JavaScript form.
import Masonry from "./masonry.jsx";
import type { LookbookSlug } from "@/lib/lookbook-collections";
import styles from "./lookbook-masonry-gallery.module.css";

type LookbookGalleryItem = {
  id: string;
  collection: LookbookSlug;
  img: string;
  width: number;
  height: number;
  title: string;
  description: string;
  alt: string;
  url: string;
};

const lookbookGalleryItems: LookbookGalleryItem[] = [
  // BLOOM collection (all campaign & editorial photography)
  { id: "bloom-campaign", collection: "bloom", img: "/assets/lookbook/collection/image-1.png", width: 1536, height: 1024, title: "BLOOM", description: "Floral diamond campaign portrait", alt: "Model in blush tailored blazer wearing OHIRAA BLOOM floral diamond jewellery", url: "/lookbook/bloom" },
  { id: "bloom-11", collection: "bloom", img: "/assets/lookbook/bloom/image-11.png", width: 1024, height: 1280, title: "BLOOM", description: "Floral diamond earrings and necklace", alt: "Model in cream blazer wearing floral diamond earrings and necklace", url: "/lookbook/bloom" },
  { id: "bloom-1", collection: "bloom", img: "/assets/lookbook/bloom/image-1.png", width: 1024, height: 960, title: "BLOOM", description: "Diamond flower pendant", alt: "Diamond flower pendant on a fine chain", url: "/lookbook/bloom" },
  { id: "bloom-3", collection: "bloom", img: "/assets/lookbook/bloom/image-3.png", width: 1024, height: 1220, title: "BLOOM", description: "Floral diamond stud earrings", alt: "Model resting hand near neck with floral diamond stud earrings", url: "/lookbook/bloom" },
  { id: "bloom-2", collection: "bloom", img: "/assets/lookbook/bloom/image-2.png", width: 1024, height: 1024, title: "BLOOM", description: "Floral diamond drop portrait", alt: "Close profile portrait showcasing floral diamond earrings", url: "/lookbook/bloom" },
  { id: "bloom-6", collection: "bloom", img: "/assets/lookbook/bloom/image-6.png", width: 1024, height: 1180, title: "BLOOM", description: "Marquise floral pendant necklace", alt: "Marquise diamond floral pendant necklace on an ivory studio surface", url: "/lookbook/bloom" },
  { id: "bloom-12", collection: "bloom", img: "/assets/lookbook/bloom/image-12.png", width: 1024, height: 960, title: "BLOOM", description: "Floral diamond rings", alt: "Floral diamond rings worn on the hand", url: "/lookbook/bloom" },
  { id: "bloom-10", collection: "bloom", img: "/assets/lookbook/bloom/image-10.png", width: 1024, height: 1260, title: "BLOOM", description: "Floral diamond suite", alt: "Model in blush pink blazer wearing floral diamond jewellery", url: "/lookbook/bloom" },
  { id: "bloom-4", collection: "bloom", img: "/assets/lookbook/bloom/image-4.png", width: 1024, height: 1024, title: "BLOOM", description: "Petal diamond detail", alt: "OHIRAA BLOOM petal-inspired diamond jewellery", url: "/lookbook/bloom" },
  { id: "bloom-5", collection: "bloom", img: "/assets/lookbook/bloom/image-5.png", width: 1024, height: 1220, title: "BLOOM", description: "Floral brilliance study", alt: "OHIRAA BLOOM floral diamond piece in soft light", url: "/lookbook/bloom" },
  { id: "bloom-7", collection: "bloom", img: "/assets/lookbook/bloom/image-7.png", width: 1024, height: 980, title: "BLOOM", description: "Delicate botanical setting", alt: "OHIRAA BLOOM diamond botanical design", url: "/lookbook/bloom" },
  { id: "bloom-8", collection: "bloom", img: "/assets/lookbook/bloom/image-8.png", width: 1024, height: 1260, title: "BLOOM", description: "Nature-inspired craftsmanship", alt: "OHIRAA BLOOM floral diamond styling", url: "/lookbook/bloom" },
  { id: "bloom-9", collection: "bloom", img: "/assets/lookbook/bloom/image-9.png", width: 1024, height: 1120, title: "BLOOM", description: "Model wearing floral earrings", alt: "Model wearing floral diamond earrings", url: "/lookbook/bloom" },
  { id: "bloom-13", collection: "bloom", img: "/assets/lookbook/bloom/image-13.png", width: 1024, height: 1024, title: "BLOOM", description: "Diamond floral stud pair", alt: "Pair of diamond floral stud earrings from the BLOOM collection", url: "/lookbook/bloom" },
  { id: "bloom-14", collection: "bloom", img: "/assets/lookbook/bloom/image-14.png", width: 1024, height: 1180, title: "BLOOM", description: "Floral heirloom study", alt: "OHIRAA BLOOM diamond jewellery editorial frame", url: "/lookbook/bloom" },

  // AMORE collection
  { id: "amore-campaign", collection: "amore", img: "/assets/lookbook/collection/image-3.png", width: 1536, height: 1024, title: "AMORE", description: "Gold medallion campaign", alt: "Two models wearing OHIRAA AMORE gold medallion necklaces and hoops", url: "/lookbook/amore" },
  { id: "amore-portrait", collection: "amore", img: "/assets/products/image03-gold-ring-and-hoop-portrait.png", width: 1394, height: 1128, title: "AMORE", description: "Sculpted gold ring and hoops", alt: "Portrait featuring sculpted gold ring and hoop earrings", url: "/lookbook/amore" },
  { id: "amore-statement", collection: "amore", img: "/assets/megamenu/necklaces-statement.jpg", width: 1024, height: 1180, title: "AMORE", description: "18K gold statement collar", alt: "18K gold botanical statement collar necklace", url: "/lookbook/amore" },
  { id: "amore-toi", collection: "amore", img: "/assets/megamenu/rings-toi-et-moi.jpg", width: 1024, height: 1024, title: "AMORE", description: "Toi et Moi diamond ring", alt: "Toi Et Moi diamond ring in 18K yellow gold", url: "/lookbook/amore" },
  { id: "amore-smiling", collection: "amore", img: "/assets/products/image05-smiling-jewellery-model.png", width: 1394, height: 1128, title: "AMORE", description: "Warm gold earrings portrait", alt: "Smiling portrait showcasing warm gold earrings", url: "/lookbook/amore" },
  { id: "amore-hoops", collection: "amore", img: "/assets/megamenu/earrings-hoops.jpg", width: 1024, height: 1160, title: "AMORE", description: "Diamond pavé oval hoops", alt: "18K gold and diamond pavé oval hoop earrings", url: "/lookbook/amore" },
  { id: "amore-choker", collection: "amore", img: "/assets/megamenu/necklaces-choker.jpg", width: 1024, height: 980, title: "AMORE", description: "Gold lattice collar necklace", alt: "Curved gold and diamond lattice collar necklace", url: "/lookbook/amore" },

  // GRACE collection
  { id: "grace-campaign", collection: "grace", img: "/assets/lookbook/collection/image-2.png", width: 1536, height: 1024, title: "GRACE", description: "Pear-cut diamond campaign", alt: "Model in navy blazer wearing OHIRAA GRACE pear-cut diamond jewellery", url: "/lookbook/grace" },
  { id: "grace-bracelets", collection: "grace", img: "/assets/products/image01-gold-bracelets.png", width: 1407, height: 1118, title: "GRACE", description: "Gold tennis and link bracelets", alt: "Gold tennis and link bracelets styled on a wrist", url: "/lookbook/grace" },
  { id: "grace-cuff", collection: "grace", img: "/assets/megamenu/bracelets-cuff.jpg", width: 1024, height: 1200, title: "GRACE", description: "Twisted 18K gold open cuff", alt: "Sculptural twisted 18K yellow gold open cuff bangle", url: "/lookbook/grace" },
  { id: "grace-tennis-neck", collection: "grace", img: "/assets/megamenu/necklaces-tennis.jpg", width: 1024, height: 1024, title: "GRACE", description: "Diamond tennis necklace", alt: "18K gold round brilliant diamond tennis necklace", url: "/lookbook/grace" },
  { id: "grace-bangles", collection: "grace", img: "/assets/products/image02-stacked-bangles.png", width: 1407, height: 1118, title: "GRACE", description: "Stacked sculpted gold bangles", alt: "Stacked sculpted gold bangles worn in sunlight", url: "/lookbook/grace" },
  { id: "grace-tennis-brace", collection: "grace", img: "/assets/megamenu/bracelets-tennis.jpg", width: 1024, height: 1160, title: "GRACE", description: "Diamond tennis bracelet", alt: "18K yellow gold diamond tennis bracelet", url: "/lookbook/grace" },
  { id: "grace-solitaire", collection: "grace", img: "/assets/megamenu/rings-solitaire.jpg", width: 1024, height: 980, title: "GRACE", description: "Classic solitaire ring", alt: "Classic 18K gold solitaire diamond ring", url: "/lookbook/grace" },
  { id: "grace-eternity", collection: "grace", img: "/assets/megamenu/rings-eternity.jpg", width: 1024, height: 1120, title: "GRACE", description: "Full-circle eternity band", alt: "Full-circle diamond eternity band ring", url: "/lookbook/grace" },
];

export function LookbookMasonryGallery({
  initialCollection,
}: {
  initialCollection: LookbookSlug;
}) {
  const [expanded, setExpanded] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);

  const visibleItems = useMemo(
    () => lookbookGalleryItems.filter((item) => item.collection === initialCollection),
    [initialCollection],
  );

  const handleToggle = () => {
    const next = !expanded;
    setExpanded(next);
    if (next) {
      window.requestAnimationFrame(() => {
        panelRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    }
  };

  return (
    <section className={styles.wrap} aria-label={`${initialCollection.toUpperCase()} gallery`}>
      <div className={styles.toggleRow}>
        <button
          type="button"
          className={styles.toggleButton}
          aria-expanded={expanded}
          aria-controls="lookbook-masonry-panel"
          onClick={handleToggle}
        >
          <span>{expanded ? "Show Less" : "See More"}</span>
          <span className={styles.toggleIcon} aria-hidden="true">↓</span>
        </button>
      </div>

      {expanded && (
        <div ref={panelRef} id="lookbook-masonry-panel" className={styles.panel}>
          <Masonry
            items={visibleItems}
            columnWidth={250}
            gap={14}
            radius={10}
            animateFrom="bottom"
            hoverEffect="zoom"
            captions="hover"
            lightbox
            draggable
          />
        </div>
      )}
    </section>
  );
}
