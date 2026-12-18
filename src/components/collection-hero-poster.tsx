import Image from "next/image";
import Link from "next/link";
import styles from "./product-pages.module.css";

export function CollectionHeroPoster({
  eyebrow,
  title,
  subtitle,
  meta,
  imageSrc,
  imageAlt,
}: {
  eyebrow: string;
  title: string;
  subtitle: string;
  meta: string;
  imageSrc: string;
  imageAlt: string;
}) {
  return (
    <section className={styles.collectionHero} aria-label={eyebrow}>
      <Image
        src={imageSrc}
        alt={imageAlt}
        fill
        priority
        sizes="(max-width: 640px) 94vw, (max-width: 1440px) 90vw, 1300px"
        className={styles.collectionHeroImage}
      />
      <div className={styles.collectionHeroScrim} aria-hidden="true" />
      <div className={styles.collectionHeroCopy}>
        <p className={styles.collectionHeroEyebrow}>{eyebrow}</p>
        <h1>{title}</h1>
        <p className={styles.collectionHeroSubtitle}>{subtitle}</p>
        <p className={styles.collectionHeroMeta}>
          <span aria-hidden="true" />
          {meta}
        </p>
      </div>
    </section>
  );
}

export function CollectionGridPoster({
  href,
  imageSrc,
  imageAlt,
  title,
  subtitle,
  ctaLabel,
}: {
  href: string;
  imageSrc: string;
  imageAlt: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
}) {
  return (
    <Link className={styles.editorialTile} href={href}>
      <Image
        src={imageSrc}
        alt={imageAlt}
        fill
        sizes="(max-width: 640px) 94vw, (max-width: 900px) 64vw, 46vw"
      />
      <div className={styles.editorialContent}>
        <strong>{title}</strong>
        <p>{subtitle}</p>
        <span className={styles.editorialButton}>{ctaLabel}</span>
      </div>
    </Link>
  );
}
