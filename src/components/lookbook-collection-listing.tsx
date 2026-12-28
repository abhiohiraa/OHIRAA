import Link from "next/link";
import { BloomHero } from "@/components/bloom-hero";
import { CollectionListing } from "@/components/collection-listing";
import {
  findExactProductBySlug,
  slugifyCategory,
  type CollectionPosterConfig,
  type CollectionProduct,
  type CollectionSlug,
} from "@/lib/collection-catalogs";
import {
  lookbookCopy,
  lookbookHeroFrames,
  type LookbookSlug,
} from "@/lib/lookbook-collections";

const CATEGORY_ORDER: { slug: CollectionSlug; label: string }[] = [
  { slug: "rings", label: "Rings" },
  { slug: "necklaces", label: "Necklaces" },
  { slug: "bracelets", label: "Bracelets" },
  { slug: "earrings", label: "Earrings" },
  { slug: "for-him", label: "For Him" },
];

const lookbookProductSlugs: Record<LookbookSlug, readonly string[]> = {
  bloom: [
    "marquise-petal-diamond-ring",
    "bloom-cluster-diamond-ring",
    "petal-crown-cocktail-ring",
    "celeste-marquise-trio-ring",
    "bloom-floral-diamond-necklace",
    "marquise-petal-diamond-pendant",
    "fleur-layered-diamond-necklace",
    "bloom-floral-tennis-bracelet",
    "bloom-floral-diamond-studs",
    "diamond-floral-stud-earrings",
    "marquise-cascade-drop-earrings",
    "pear-halo-drop-earrings",
    "bow-drop-earrings",
    "diamond-huggie-earrings",
  ],
  amore: [
    "toi-et-moi-duo-ring",
    "emerald-ribbed-statement-ring",
    "verve-botanical-statement-necklace",
    "lumiere-lattice-diamond-collar",
    "solstice-triple-layered-necklace",
    "noor-halo-diamond-mangalsutra",
    "gold-huggie-hoop-earrings",
    "knot-statement-earrings",
    "twisted-sculptural-gold-hoops",
  ],
  grace: [
    "eternal-solis-ring",
    "celeste-diamond-eternity-band",
    "sapphire-deco-cocktail-ring",
    "aria-diamond-tennis-necklace",
    "celeste-solitaire-pendant-necklace",
    "eternal-round-diamond-tennis-bracelet",
    "serene-twisted-gold-cuff",
    "sculpted-gold-stack-bangles",
    "solis-layered-gold-bracelet-trio",
    "teardrop-drop-earrings",
    "pearl-halo-stud-earrings",
  ],
};

const lookbookPosterMeta: Record<LookbookSlug, { imageSrc: string; imageAlt: string }> = {
  bloom: {
    imageSrc: "/assets/lookbook/collection/image-1.png",
    imageAlt: "OHIRAA BLOOM floral diamond campaign",
  },
  amore: {
    imageSrc: "/assets/lookbook/collection/image-3.png",
    imageAlt: "OHIRAA AMORE gold jewellery campaign",
  },
  grace: {
    imageSrc: "/assets/lookbook/collection/image-2.png",
    imageAlt: "OHIRAA GRACE pear-cut diamond campaign",
  },
};

export function getLookbookCollectionProducts(slug: LookbookSlug): CollectionProduct[] {
  return lookbookProductSlugs[slug].flatMap((productSlug) => {
    const product = findExactProductBySlug(productSlug);
    return product ? [product] : [];
  });
}

export function getLookbookCollectionCategories(slug: LookbookSlug): string[] {
  const products = getLookbookCollectionProducts(slug);
  const present = new Set(products.map((product) => product.primaryCategory ?? product.collectionSlug));
  return ["All", ...CATEGORY_ORDER.filter((cat) => present.has(cat.slug)).map((cat) => cat.label)];
}

export function resolveLookbookCategoryParam(slug: LookbookSlug, param: string): string | null {
  return (
    getLookbookCollectionCategories(slug).find(
      (cat) => cat !== "All" && slugifyCategory(cat) === param,
    ) ?? null
  );
}

export function LookbookCollectionListing({
  slug,
  category = "All",
}: {
  slug: LookbookSlug;
  category?: string;
}) {
  const copy = lookbookCopy[slug];
  const frames = lookbookHeroFrames[slug];
  const products = getLookbookCollectionProducts(slug);
  const categories = getLookbookCollectionCategories(slug);

  const otherCollections: LookbookSlug[] = (["bloom", "amore", "grace"] as const).filter(
    (other) => other !== slug,
  );
  const posters: CollectionPosterConfig[] = otherCollections.map((other) => ({
    href: `/lookbook/${other}/collection`,
    imageSrc: lookbookPosterMeta[other].imageSrc,
    imageAlt: lookbookPosterMeta[other].imageAlt,
    title: `${lookbookCopy[other].title} Collection`,
    subtitle: lookbookCopy[other].tagline,
    ctaLabel: `Explore ${lookbookCopy[other].title}`,
  }));

  const curatedPath = `/lookbook/${slug}/collection`;

  const customHero = (
    <div
      className="lookbook-page bloom-page"
      style={{ minHeight: 0, padding: 0, background: "transparent" }}
    >
      <nav className="lookbook-breadcrumb site-breadcrumb" aria-label="Breadcrumb">
        <Link href="/">Home</Link>
        <span>›</span>
        <Link href="/lookbook">Look Book</Link>
        <span>›</span>
        <Link href={copy.href}>{copy.title}</Link>
        <span>›</span>
        {category === "All" ? (
          <span aria-current="page">Collection</span>
        ) : (
          <>
            <Link href={curatedPath}>Collection</Link>
            <span>›</span>
            <span aria-current="page">{category}</span>
          </>
        )}
      </nav>
      <BloomHero
        title={copy.title}
        tagline={copy.tagline}
        description={copy.heroExcerpt}
        frames={frames}
      />
    </div>
  );

  return (
    <CollectionListing
      collectionSlug="rings"
      collectionName={`${copy.title} Collection`}
      wishlistPrefix={`lookbook-${slug}`}
      curatedPath={curatedPath}
      initialCategory={category}
      customHero={customHero}
      hero={{
        eyebrow: `OHIRAA · ${copy.title}`,
        title: `${copy.title} Collection`,
        subtitle: copy.tagline,
        meta: copy.edition,
        imageSrc: frames[0].src,
        imageAlt: frames[0].alt,
      }}
      categories={categories}
      products={products}
      searchPlaceholder={`Search ${copy.title.toLowerCase()} pieces...`}
      emptyNoun="pieces"
      posters={posters}
    />
  );
}
