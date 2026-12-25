import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { Header, Footer } from "@/components/chrome";
import { EternalSolisProduct } from "@/components/eternal-solis-product";
import {
  allCollectionProducts,
  findExactProductBySlug,
  getProductBreadcrumbItems,
  getProductPrimaryHierarchy,
} from "@/lib/collection-catalogs";
import {
  buildBreadcrumbJsonLd,
  getCanonicalUrl,
  getProductHref,
  legacyProductSlugRedirects,
} from "@/lib/subcategory-routes";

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
  const product = findExactProductBySlug(slug);
  if (!product) {
    return { title: "Product not found | OHIRAA" };
  }

  const { subcategoryLabel, categoryLabel } = getProductPrimaryHierarchy(product);
  const title = `${product.name} | OHIRAA`;
  const contextLabel = subcategoryLabel ?? categoryLabel ?? "fine jewellery";
  const description = `Discover the ${product.name} from OHIRAA's ${contextLabel.toLowerCase()} collection — crafted in fine gold and conflict-free diamonds.`;
  const canonical = getCanonicalUrl(getProductHref(product.slug));

  return {
    title,
    description,
    alternates: { canonical },
    openGraph: {
      title,
      description,
      url: canonical,
      type: "website",
    },
  };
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

  const product = findExactProductBySlug(slug);
  if (!product) {
    notFound();
  }

  const breadcrumbJsonLd = buildBreadcrumbJsonLd(getProductBreadcrumbItems(product));

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <Header />
      <EternalSolisProduct selectedSlug={product.slug} />
      <Footer />
    </>
  );
}
