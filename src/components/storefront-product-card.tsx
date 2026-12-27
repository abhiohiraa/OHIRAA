import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { formatUsd } from "@/lib/currency";
import { CollectionWishlistButton } from "./collection-wishlist-button";
import styles from "./product-pages.module.css";

export type StorefrontProductCardItem = {
  id: string;
  name: string;
  price?: number;
  compareAtPrice?: number;
  discountPercent?: number;
  image: string;
  href: string;
  studio?: boolean;
};

export function StorefrontProductCard({
  product,
  wishlistPrefix = "product",
  wishlistItemId,
  priority = false,
  hoverActions,
}: {
  product: StorefrontProductCardItem;
  wishlistPrefix?: string;
  wishlistItemId?: string;
  priority?: boolean;
  hoverActions?: ReactNode;
}) {
  const resolvedWishlistId = wishlistItemId ?? `${wishlistPrefix}:${product.id}`;
  const hasCompareAt =
    product.price !== undefined &&
    product.compareAtPrice !== undefined &&
    product.compareAtPrice > product.price;
  const computedDiscount =
    product.discountPercent && product.discountPercent > 0
      ? Math.round(product.discountPercent)
      : hasCompareAt
        ? Math.round(((product.compareAtPrice! - product.price!) / product.compareAtPrice!) * 100)
        : 0;

  return (
    <article
      className={`${styles.productCard} ${styles.collectionCardShell} ${hoverActions ? styles.cardWithHoverActions : ""}`}
    >
      <div className={styles.cardMediaShell}>
        <Link className={styles.cardImageLink} href={product.href} aria-label={product.name}>
          <div className={styles.productImage}>
            <Image
              src={product.image}
              alt={product.name}
              fill
              sizes="(max-width: 650px) 47vw, (max-width: 1000px) 31vw, 23vw"
              priority={priority}
              className={product.studio ? styles.studioImage : undefined}
            />
          </div>
        </Link>
        {computedDiscount > 0 && (
          <span className={styles.discountBadge} aria-label={`${computedDiscount}% off`}>
            {computedDiscount}% OFF
          </span>
        )}
        {hoverActions && (
          <div className={styles.cardHoverOverlay}>
            <div className={styles.cardHoverActions}>{hoverActions}</div>
          </div>
        )}
      </div>

      <Link className={styles.cardMetaLink} href={product.href}>
        <span className={styles.productName}>{product.name}</span>
        {product.price !== undefined && (
          <span className={styles.productPriceRow}>
            <span className={styles.productPrice}>{formatUsd(product.price)}</span>
            {hasCompareAt && (
              <s className={styles.productComparePrice}>{formatUsd(product.compareAtPrice!)}</s>
            )}
          </span>
        )}
      </Link>

      {hoverActions && <div className={styles.cardTouchActions}>{hoverActions}</div>}

      {product.price !== undefined && (
        <CollectionWishlistButton
          item={{
            id: resolvedWishlistId,
            name: product.name,
            price: product.price,
            image: product.image,
            href: product.href,
          }}
        />
      )}
    </article>
  );
}
