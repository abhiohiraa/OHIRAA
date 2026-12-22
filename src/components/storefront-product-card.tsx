import Image from "next/image";
import Link from "next/link";
import { formatUsd } from "@/lib/currency";
import { CollectionWishlistButton } from "./collection-wishlist-button";
import styles from "./product-pages.module.css";

export type StorefrontProductCardItem = {
  id: string;
  name: string;
  price?: number;
  image: string;
  href: string;
  studio?: boolean;
};

export function StorefrontProductCard({
  product,
  wishlistPrefix = "product",
  priority = false,
}: {
  product: StorefrontProductCardItem;
  wishlistPrefix?: string;
  priority?: boolean;
}) {
  return (
    <article className={`${styles.productCard} ${styles.collectionCardShell}`}>
      <Link className={styles.collectionCardLink} href={product.href}>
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
        <span className={styles.productName}>{product.name}</span>
        {product.price !== undefined && <span className={styles.productPrice}>{formatUsd(product.price)}</span>}
      </Link>
      {product.price !== undefined && (
        <CollectionWishlistButton
          item={{
            id: `${wishlistPrefix}:${product.id}`,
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
