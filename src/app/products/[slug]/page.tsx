import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { Header, Footer } from "@/components/chrome";
import { EternalSolisProduct } from "@/components/eternal-solis-product";
import { LiveProductDetail } from "@/components/live-product-detail";
import {
  allCollectionProducts,
  collectionLabels,
  findExactProductBySlug,
  getProductBreadcrumbItems,
} from "@/lib/collection-catalogs";
import { productPageMetadata } from "@/lib/product-page-metadata";
import {
  getPublishedProductBySlug,
  resolveProductSlugRedirect,
} from "@/lib/storefront-products";
import {
  buildBreadcrumbJsonLd,
  getCanonicalUrl,
  getCategoryHref,
  getProductHref,
  legacyProductSlugRedirects,
} from "@/lib/subcategory-routes";

export const dynamicParams = true;
export const revalidate = 120;

export function generateStaticParams() {
  return allCollectionProducts
    .filter((product) => product.slug !== "eternal-solis-ring")
    .map((product) => ({ slug: product.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const staticProduct = findExactProductBySlug(slug);
  if (staticProduct) {
    const { title, description } = productPageMetadata(staticProduct);
    const canonical = getCanonicalUrl(getProductHref(staticProduct.slug));
    return {
      title,
      description,
      alternates: { canonical },
      openGraph: { title, description, url: canonical, type: "website" },
    };
  }

  const liveProduct = await getPublishedProductBySlug(slug);
  if (liveProduct) {
    const title = liveProduct.seoTitle || `${liveProduct.title} | OHIRAA`;
    const description =
      liveProduct.metaDescription ||
      liveProduct.shortDescription ||
      `Explore ${liveProduct.title} from OHIRAA fine jewellery.`;
    const canonical = getCanonicalUrl(getProductHref(liveProduct.slug));
    return {
      title,
      description,
      alternates: { canonical },
      openGraph: { title, description, url: canonical, type: "website" },
    };
  }

  return { title: "Product not found | OHIRAA" };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const redirectedSlug = legacyProductSlugRedirects[slug];
  if (redirectedSlug) {
    permanentRedirect(getProductHref(redirectedSlug));
  }

  const staticProduct = findExactProductBySlug(slug);
  if (staticProduct) {
    const breadcrumbJsonLd = buildBreadcrumbJsonLd(getProductBreadcrumbItems(staticProduct));
    return (
      <>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
        />
        <Header />
        <EternalSolisProduct selectedSlug={staticProduct.slug} />
        <Footer />
      </>
    );
  }

  // Check permanent redirect table for renamed published products
  const dbRedirect = await resolveProductSlugRedirect(slug);
  if (dbRedirect) {
    permanentRedirect(getProductHref(dbRedirect));
  }

  const liveProduct = await getPublishedProductBySlug(slug);
  if (!liveProduct) {
    notFound();
  }

  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: collectionLabels[liveProduct.categorySlug], path: getCategoryHref(liveProduct.categorySlug) },
    { name: liveProduct.title, path: getProductHref(liveProduct.slug) },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <Header />
      <LiveProductDetail product={liveProduct} />
      <Footer />
    </>
  );
}
