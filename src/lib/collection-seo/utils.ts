import { collectionLabels, collectionMetadata, type CollectionSlug } from "@/lib/collection-catalogs";
import { lookbookCopy, type LookbookSlug } from "@/lib/lookbook-collections";
import { sanitizeRichTextHtml, stripHtmlToPlainText } from "@/lib/sanitize-html";
import {
  COLLECTION_SLUGS,
  getCategoryHref,
  getSubcategoryHref,
  subcategoryCatalogCategories,
} from "@/lib/subcategory-routes";
import {
  FAQ_WORD_TARGET,
  INTRO_WORD_TARGET,
  WORD_COUNT_TARGETS,
  type CollectionContentSection,
  type CollectionFaqItem,
  type CollectionPageType,
  type CollectionSeoRecord,
  type CollectionStyleLink,
  type ContentCompletionSummary,
  type KnownCollectionRef,
} from "./types";

const CATEGORY_IMAGES: Record<CollectionSlug, { image: string; alt: string }> = {
  rings: { image: "/assets/categories/rings-poster.png", alt: "OHIRAA Rings collection" },
  necklaces: { image: "/assets/categories/necklaces-poster.png", alt: "OHIRAA Necklaces collection" },
  bracelets: { image: "/assets/categories/bracelets-poster.png", alt: "OHIRAA Bracelets collection" },
  earrings: { image: "/assets/categories/earrings-poster.png", alt: "OHIRAA Earrings collection" },
  "for-him": { image: "/assets/categories/for-him-poster.png", alt: "OHIRAA For Him collection" },
};

const SUBCATEGORY_FALLBACK_IMAGES: Record<string, string> = {
  "solitaire-rings": "/assets/megamenu/rings-solitaire.jpg",
  "eternity-bands": "/assets/megamenu/rings-eternity.jpg",
  "fashion-rings": "/assets/megamenu/rings-fashion.jpg",
  "toi-et-moi-rings": "/assets/megamenu/rings-toi-et-moi.jpg",
  "cocktail-rings": "/assets/megamenu/rings-cocktail.jpg",
  "tennis-necklaces": "/assets/megamenu/necklaces-tennis.jpg",
  "layered-necklaces": "/assets/megamenu/necklaces-layered.jpg",
  "solitaire-pendant-necklaces": "/assets/megamenu/necklaces-solitaire-pendant.jpg",
  "initial-pendant-necklaces": "/assets/megamenu/necklaces-initial-pendant.jpg",
  "statement-necklaces": "/assets/megamenu/necklaces-statement.jpg",
  "choker-and-collar-necklaces": "/assets/megamenu/necklaces-choker.jpg",
  "pearl-necklaces": "/assets/megamenu/necklaces-pearl.jpg",
  mangalsutra: "/assets/megamenu/necklaces-mangalsutra.jpg",
  "tennis-bracelets": "/assets/megamenu/bracelets-tennis.jpg",
  "cuff-bracelet-bangles": "/assets/megamenu/bracelets-cuff.jpg",
  "chain-bracelets": "/assets/megamenu/bracelets-chain.jpg",
  "charm-bracelets": "/assets/megamenu/bracelets-charm.jpg",
  "stud-earrings": "/assets/megamenu/earrings-stud.jpg",
  "hoops-huggies-earrings": "/assets/megamenu/earrings-hoops.jpg",
  "drop-dangle-earrings": "/assets/megamenu/earrings-drop.jpg",
  "cocktail-statement-earrings": "/assets/megamenu/earrings-cocktail.jpg",
  rings: "/assets/megamenu/him-rings.jpg",
  "chains-pendants": "/assets/megamenu/him-chains-pendants.jpg",
  bracelets: "/assets/megamenu/him-bracelets.jpg",
  watches: "/assets/megamenu/him-watches.jpg",
  brooches: "/assets/megamenu/him-brooches.jpg",
  cufflinks: "/assets/megamenu/him-cufflinks.jpg",
  "shirt-studs-pins": "/assets/megamenu/him-shirt-studs.jpg",
};

const LOOKBOOK_IMAGES: Record<LookbookSlug, string> = {
  bloom: "/assets/lookbook/collection/image-1.png",
  amore: "/assets/lookbook/collection/image-3.png",
  grace: "/assets/lookbook/collection/image-2.png",
};

/**
 * Single source of truth for all real, existing OHIRAA collection routes.
 * Used for related-collection pickers, style-link validation, and admin listing.
 */
export function getAllKnownCollectionRegistry(): KnownCollectionRef[] {
  const refs: KnownCollectionRef[] = [];

  for (const slug of COLLECTION_SLUGS) {
    refs.push({
      slug,
      routePath: getCategoryHref(slug),
      title: collectionLabels[slug],
      pageType: "main",
      image: CATEGORY_IMAGES[slug].image,
      imageAlt: CATEGORY_IMAGES[slug].alt,
      defaultSeoTitle: collectionMetadata[slug].title,
      defaultMetaDescription: collectionMetadata[slug].description,
    });
  }

  // Curated collections
  refs.push(
    {
      slug: "best-sellers",
      routePath: "/best-selling-jewelry",
      title: "Best Sellers",
      pageType: "curated",
      image: "/assets/collections/best-selling-jewelry-image.png",
      imageAlt: "OHIRAA Best Sellers fine jewellery",
      defaultSeoTitle: "Best Sellers | OHIRAA",
      defaultMetaDescription: "Discover the jewellery pieces our customers love most at OHIRAA.",
    },
    {
      slug: "special-offers",
      routePath: "/antique-old-cut-jewelry",
      title: "Special Offers",
      pageType: "curated",
      image: "/assets/collections/discount-banner-poster.jpg",
      imageAlt: "OHIRAA Special Offers fine jewellery",
      defaultSeoTitle: "Exclusive Offers & Discounts | OHIRAA",
      defaultMetaDescription:
        "Explore specially priced OHIRAA fine jewellery with exclusive savings across rings, necklaces, bracelets, earrings, and pieces for him.",
    },
  );

  for (const lbSlug of ["bloom", "amore", "grace"] as const) {
    const copy = lookbookCopy[lbSlug];
    refs.push({
      slug: lbSlug,
      routePath: `/lookbook/${lbSlug}/collection`,
      title: `${copy.title} Collection`,
      pageType: "curated",
      image: LOOKBOOK_IMAGES[lbSlug],
      imageAlt: `OHIRAA ${copy.title} Collection`,
      defaultSeoTitle: `${copy.title} Collection | Look Book | OHIRAA`,
      defaultMetaDescription: `${copy.tagline} ${copy.heroExcerpt}`,
    });
  }

  for (const catSlug of COLLECTION_SLUGS) {
    const subs = subcategoryCatalogCategories[catSlug];
    for (const [subSlug, label] of Object.entries(subs)) {
      const parentLabel = collectionLabels[catSlug];
      refs.push({
        slug: `${catSlug}-${subSlug}`,
        routePath: getSubcategoryHref(catSlug, subSlug),
        title: catSlug === "for-him" ? `${label} (For Him)` : label,
        pageType: "subcategory",
        parentCategory: catSlug,
        image: SUBCATEGORY_FALLBACK_IMAGES[subSlug] ?? CATEGORY_IMAGES[catSlug].image,
        imageAlt: `OHIRAA ${label} in ${parentLabel}`,
        defaultSeoTitle: `${label} | ${parentLabel} | OHIRAA`,
        defaultMetaDescription: `Explore OHIRAA ${label.toLowerCase()} in our ${parentLabel.toLowerCase()} collection — crafted in fine gold and conflict-free diamonds.`,
      });
    }
  }

  return refs;
}

export function findKnownCollectionBySlug(slug: string): KnownCollectionRef | undefined {
  return getAllKnownCollectionRegistry().find((r) => r.slug === slug);
}

export function findKnownCollectionByRoute(routePath: string): KnownCollectionRef | undefined {
  const normalized = normalizeRoutePath(routePath);
  return getAllKnownCollectionRegistry().find((r) => r.routePath === normalized);
}

export function normalizeRoutePath(routePath: string): string {
  const trimmed = routePath.trim().split("?")[0].split("#")[0];
  if (!trimmed) return "/";
  const withSlash = trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
  return withSlash.length > 1 && withSlash.endsWith("/") ? withSlash.slice(0, -1) : withSlash;
}

export function countWords(text: string): number {
  const clean = text.replace(/\s+/g, " ").trim();
  if (!clean) return 0;
  return clean.split(" ").filter(Boolean).length;
}

export function countVisibleEditorialWords(record: Pick<
  CollectionSeoRecord,
  "shortDescription" | "seoContent" | "contentSections" | "faqItems"
>): { totalWords: number; introWords: number; faqWords: number } {
  const introWords = countWords(stripHtmlToPlainText(record.shortDescription));
  let bodyWords = countWords(stripHtmlToPlainText(record.seoContent));

  for (const section of record.contentSections) {
    if (!section.enabled) continue;
    bodyWords += countWords(section.heading);
    bodyWords += countWords(stripHtmlToPlainText(section.bodyHtml));
    if (Array.isArray(section.styles)) {
      for (const st of section.styles) {
        bodyWords += countWords(st.label);
        bodyWords += countWords(st.description);
      }
    }
  }

  let faqWords = 0;
  for (const faq of record.faqItems) {
    if (!faq.enabled) continue;
    faqWords += countWords(faq.question);
    faqWords += countWords(faq.answer);
  }

  return {
    introWords,
    faqWords,
    totalWords: introWords + bodyWords + faqWords,
  };
}

export function computeContentCompletion(
  record: Pick<
    CollectionSeoRecord,
    | "pageType"
    | "shortDescription"
    | "seoContent"
    | "contentSections"
    | "faqItems"
    | "relatedCollectionIds"
    | "seoTitle"
    | "metaDescription"
  >,
): ContentCompletionSummary {
  const { totalWords, introWords, faqWords } = countVisibleEditorialWords(record);
  const target = WORD_COUNT_TARGETS[record.pageType];
  const status: ContentCompletionSummary["status"] =
    totalWords < target.min ? "short" : totalWords > target.max ? "long" : "optimal";

  const hasSection = (type: CollectionContentSection["type"]) =>
    record.contentSections.some(
      (s) =>
        s.enabled &&
        s.type === type &&
        (countWords(stripHtmlToPlainText(s.bodyHtml)) > 0 || (s.styles?.length ?? 0) > 0),
    );

  const checklist = [
    {
      key: "intro",
      label: `Short introduction (${INTRO_WORD_TARGET.min}–${INTRO_WORD_TARGET.max} words)`,
      done: introWords >= 15,
    },
    {
      key: "about",
      label: "About section",
      done: hasSection("about") || countWords(stripHtmlToPlainText(record.seoContent)) >= 40,
    },
    { key: "styles", label: "Explore styles", done: hasSection("styles") },
    { key: "buying_guide", label: "How to choose guide", done: hasSection("buying_guide") },
    { key: "care", label: "Craftsmanship & care", done: hasSection("care") },
    {
      key: "faqs",
      label: `FAQs (${FAQ_WORD_TARGET.min}–${FAQ_WORD_TARGET.max} words target)`,
      done: record.faqItems.some((f) => f.enabled && f.question.trim() && f.answer.trim()),
    },
    {
      key: "related",
      label: "Related collections",
      done: record.relatedCollectionIds.length > 0,
    },
    { key: "seoTitle", label: "SEO page title", done: Boolean(record.seoTitle.trim()) },
    { key: "metaDescription", label: "Meta description", done: Boolean(record.metaDescription.trim()) },
  ];

  const completed = checklist.filter((item) => item.done).length;
  return {
    totalWords,
    introWords,
    faqWords,
    target,
    status,
    percent: Math.round((completed / checklist.length) * 100),
    checklist,
  };
}

export function sanitizeInternalOrExternalHref(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return "";
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return parsed.toString();
    }
  } catch {
    return "";
  }
  return "";
}

export function sanitizeCanonicalUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return "";
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return parsed.toString();
    }
  } catch {
    return "";
  }
  return "";
}

export function sanitizeSections(input: unknown): CollectionContentSection[] {
  if (!Array.isArray(input)) return [];
  const validTypes = new Set(["about", "styles", "buying_guide", "care", "custom"]);
  const seenIds = new Set<string>();
  const validRoutes = new Set(getAllKnownCollectionRegistry().map((r) => r.routePath));

  return input
    .slice(0, 20)
    .map((item, idx) => {
      const obj = (item ?? {}) as Record<string, unknown>;
      const rawId = typeof obj.id === "string" && obj.id.trim() ? obj.id.trim() : `section-${idx + 1}`;
      const id = seenIds.has(rawId) ? `${rawId}-${idx}` : rawId;
      seenIds.add(id);

      const rawType = typeof obj.type === "string" ? obj.type : "custom";
      const type = (validTypes.has(rawType) ? rawType : "custom") as CollectionContentSection["type"];

      let styles: CollectionStyleLink[] | undefined;
      if (Array.isArray(obj.styles)) {
        styles = obj.styles
          .slice(0, 16)
          .map((st, sIdx) => {
            const s = (st ?? {}) as Record<string, unknown>;
            const rawHref = typeof s.href === "string" ? normalizeRoutePath(s.href) : "";
            const href = validRoutes.has(rawHref) ? rawHref : "";
            return {
              id: typeof s.id === "string" && s.id.trim() ? s.id.trim() : `style-${sIdx + 1}`,
              label: typeof s.label === "string" ? s.label.trim().slice(0, 120) : "",
              description: typeof s.description === "string" ? s.description.trim().slice(0, 600) : "",
              href,
            };
          })
          .filter((s) => s.label.length > 0);
      }

      return {
        id,
        type,
        heading: typeof obj.heading === "string" ? obj.heading.trim().slice(0, 180) : "",
        bodyHtml: typeof obj.bodyHtml === "string" ? sanitizeRichTextHtml(obj.bodyHtml) : "",
        enabled: obj.enabled !== false,
        order: typeof obj.order === "number" && Number.isFinite(obj.order) ? obj.order : (idx + 1) * 10,
        ...(styles ? { styles } : {}),
      };
    })
    .sort((a, b) => a.order - b.order);
}

export function sanitizeFaqs(input: unknown): CollectionFaqItem[] {
  if (!Array.isArray(input)) return [];
  const seenIds = new Set<string>();

  return input
    .slice(0, 30)
    .map((item, idx) => {
      const obj = (item ?? {}) as Record<string, unknown>;
      const rawId = typeof obj.id === "string" && obj.id.trim() ? obj.id.trim() : `faq-${idx + 1}`;
      const id = seenIds.has(rawId) ? `${rawId}-${idx}` : rawId;
      seenIds.add(id);

      return {
        id,
        question: typeof obj.question === "string" ? obj.question.trim().slice(0, 300) : "",
        answer: typeof obj.answer === "string" ? obj.answer.trim().slice(0, 2000) : "",
        enabled: obj.enabled !== false,
        order: typeof obj.order === "number" && Number.isFinite(obj.order) ? obj.order : (idx + 1) * 10,
      };
    })
    .sort((a, b) => a.order - b.order);
}

export function sanitizeRelatedCollectionIds(input: unknown, selfSlug?: string): string[] {
  if (!Array.isArray(input)) return [];
  const knownSlugs = new Set(getAllKnownCollectionRegistry().map((r) => r.slug));
  const seen = new Set<string>();
  const result: string[] = [];
  for (const item of input) {
    if (typeof item !== "string") continue;
    const slug = item.trim();
    if (!slug || slug === selfSlug || seen.has(slug) || !knownSlugs.has(slug)) continue;
    seen.add(slug);
    result.push(slug);
    if (result.length >= 12) break;
  }
  return result;
}

export function emptyCollectionSeoRecord(ref: KnownCollectionRef): CollectionSeoRecord {
  return {
    id: `ref:${ref.slug}`,
    slug: ref.slug,
    routePath: ref.routePath,
    pageType: ref.pageType,
    title: ref.title,
    thumbnailUrl: ref.image,
    shortDescription: "",
    seoContent: "",
    contentSections: [],
    faqItems: [],
    relatedCollectionIds: [],
    seoTitle: ref.defaultSeoTitle,
    metaDescription: ref.defaultMetaDescription,
    canonicalUrl: "",
    ogImageUrl: ref.image,
    robotsIndex: true,
    robotsFollow: true,
    contentEnabled: true,
    contentStatus: "draft",
    readMoreEnabled: true,
    publishedAt: null,
    updatedAt: null,
    persisted: false,
  };
}
