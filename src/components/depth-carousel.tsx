"use client";

import Image from "next/image";
import Link from "next/link";
import styles from "./depth-carousel.module.css";

export type DepthCarouselItem = Readonly<{
  id: string;
  title: string;
  image: string;
  alt: string;
  href: string;
}>;

export interface DepthCarouselProps {
  items: ReadonlyArray<DepthCarouselItem>;
  activeIndex: number;
  onSelect: (index: number) => void;
}

export function DepthCarousel({ items, activeIndex, onSelect }: DepthCarouselProps) {
  return (
    <div className={styles.carousel} role="group" aria-roledescription="carousel" aria-label="Look Book collections">
      <div className={styles.stage}>
        {items.map((item, index) => {
          const slot = (index - activeIndex + items.length) % items.length;
          const image = (
            <>
              <Image src={item.image} alt={item.alt} fill sizes="(max-width: 640px) 62vw, (max-width: 900px) 38vw, 34vw" priority={index === 0} />
              <span className={styles.shade} aria-hidden="true" />
            </>
          );

          return (
            <figure className={styles.card} data-slot={slot} key={item.id}>
              {slot === 0 ? (
                <Link className={styles.cardLink} href={item.href} aria-label={`Open ${item.title} Look Book`}>
                  {image}
                </Link>
              ) : (
                <button className={styles.cardButton} type="button" aria-label={`Bring ${item.title} to the front`} onClick={() => onSelect(index)}>
                  {image}
                </button>
              )}
            </figure>
          );
        })}
      </div>
    </div>
  );
}
