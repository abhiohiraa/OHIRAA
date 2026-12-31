import Link from "next/link";
import { notFound } from "next/navigation";
import { Header, Footer } from "@/components/chrome";
import { BestSellersListing } from "@/components/best-sellers-listing";
import { BraceletsListing } from "@/components/bracelets-listing";
import { EarringsListing } from "@/components/earrings-listing";
import { ForHimListing } from "@/components/for-him-listing";
import { LookbookCollectionListing } from "@/components/lookbook-collection-listing";
import { NecklacesListing } from "@/components/necklaces-listing";
import { OldCutDiscountedListing } from "@/components/old-cut-discounted-listing";
import { RingsListing } from "@/components/rings-listing";
import { assertAdminPageAccess } from "@/lib/admin/auth";
import {
  getAdminCollectionSeoByKey,
  recordToPreviewPayload,
} from "@/lib/collection-seo/server";
import { isLookbookSlug } from "@/lib/lookbook-collections";
import { getSubcategoryLabel, isCollectionSlug } from "@/lib/subcategory-routes";

export const dynamic = "force-dynamic";

export default async function CollectionSeoPreviewPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  // Strictly fail-closed: only authenticated active admins may preview drafts
  await assertAdminPageAccess();

  const { id } = await params;
  const decoded = decodeURIComponent(id);
  const { record } = await getAdminCollectionSeoByKey(decoded);
  if (!record) notFound();

  const previewSeo = recordToPreviewPayload(record);
  const parts = record.routePath.split("/").filter(Boolean);

  let content;
  if (parts[0] === "best-selling-jewelry") {
    content = <BestSellersListing seo={previewSeo} />;
  } else if (parts[0] === "antique-old-cut-jewelry") {
    content = <OldCutDiscountedListing seo={previewSeo} />;
  } else if (parts[0] === "lookbook" && parts[1] && isLookbookSlug(parts[1])) {
    content = <LookbookCollectionListing slug={parts[1]} seo={previewSeo} />;
  } else if (parts[0] && isCollectionSlug(parts[0])) {
    const sub = parts[1] && getSubcategoryLabel(parts[0], parts[1]) ? parts[1] : undefined;
    switch (parts[0]) {
      case "rings":
        content = <RingsListing initialCategory={sub} seo={previewSeo} />;
        break;
      case "necklaces":
        content = <NecklacesListing initialCategory={sub} seo={previewSeo} />;
        break;
      case "bracelets":
        content = <BraceletsListing initialCategory={sub} seo={previewSeo} />;
        break;
      case "earrings":
        content = <EarringsListing initialCategory={sub} seo={previewSeo} />;
        break;
      case "for-him":
        content = <ForHimListing initialCategory={sub} seo={previewSeo} />;
        break;
    }
  } else {
    content = <RingsListing seo={previewSeo} />;
  }

  return (
    <>
      <div
        role="status"
        style={{
          background: "#310b18",
          color: "#fff8ed",
          padding: "10px 20px",
          fontSize: "12.5px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: "12px",
          flexWrap: "wrap",
        }}
      >
        <span>
          <strong>Admin Preview ({record.contentStatus === "published" ? "Published" : "Draft"})</strong>
          {" · "}
          {record.title} ({record.routePath})
        </span>
        <Link
          href={`/admin/collections/${encodeURIComponent(record.slug)}/seo`}
          style={{ color: "#e5ccaa", textDecoration: "underline" }}
        >
          ← Back to Content &amp; SEO Editor
        </Link>
      </div>
      <Header />
      {content}
      <Footer />
    </>
  );
}
