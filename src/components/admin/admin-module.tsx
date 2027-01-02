import { BlogWorkspace } from "./blog/blog-workspace";
import { legacyBlogDocuments } from "@/lib/admin/blog/legacy";
import { ContentStudio } from "./studio/content-studio";
import { MediaLibrary } from "./studio/media-library";
import { NavigationStudio, RedirectStudio, SettingsStudio } from "./studio/store-studio";
import { DiscountStudio } from "./studio/discount-studio";
import { AnalyticsWorkspace, BusinessRecords } from "./studio/business-views";
import { businessReader } from "@/lib/admin/studio/business-model";
import { productReader } from "@/lib/admin/services/products";
import { studioRecords } from "@/lib/admin/studio/source";
import { localAssets } from "@/lib/admin/studio/media-source";
import { collectionLabels } from "@/lib/collection-catalogs";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { OrdersWorkspace } from "./studio/orders-workspace";

export async function AdminModule({ slug }: { slug: string }) {
  if (slug === "blog") {
    const supabase = await createSupabaseServerClient();
    const result = supabase ? await supabase.from("blog_posts").select("id,slug,title,status,document,published_at,updated_at,created_at").order("updated_at", { ascending: false }) : null;
    const data = result?.data ?? [];
    const saved = (data ?? []).map((row: any) => ({ ...row.document, id: row.id, slug: row.slug, title: row.title, publicationStatus: row.status, updatedAt:row.updated_at, publishedAt:row.published_at }));
    return <BlogWorkspace initial={[...saved, ...legacyBlogDocuments()]} products={await productReader.list()} assets={await localAssets()} backendReady={Boolean(result && !result.error)} />;
  }
  if (["content","homepage","lookbook","policies","seo"].includes(slug)) {
    const records = studioRecords(await productReader.list());
    const images = (await localAssets()).filter(a => a.type === "image").map(a => a.path);
    return <ContentStudio initial={records} images={images} mode={slug as Parameters<typeof ContentStudio>[0]["mode"]} />;
  }
  if (slug === "media") return <MediaLibrary assets={await localAssets()} />;
  if (slug === "navigation") {
    const records = studioRecords([]);
    const links = [
      { label: "Home", target: "/" }, { label: "About Us", target: "/about-us" },
      { label: "Contact", target: "/contact" }, { label: "Blog", target: "/blog" },
      { label: "Lookbook", target: "/lookbook" }, { label: "Policies", target: "/policies" },
      ...records.filter(r => ["category","subcategory","blog","lookbook"].includes(r.kind)).map(r => ({ label:r.title,target:r.path })),
    ];
    return <NavigationStudio links={links} initial={Object.entries(collectionLabels).map(([key,label]) => ({ label,target: `/${key}` }))} />;
  }
  if (slug === "redirects") return <RedirectStudio />;
  if (slug === "settings") return <SettingsStudio />;
  if (slug === "discounts") return <DiscountStudio products={await productReader.list()} />;
  if (slug === "orders") return <OrdersWorkspace orders={await businessReader.orders()} />;
  if (slug === "customers") return <BusinessRecords kind="customers" orders={null} customers={await businessReader.customers()} />;
  if (slug === "analytics" || slug === "reports") return <AnalyticsWorkspace reports={slug === "reports"} />;
  return <UnavailableModule slug={slug} />;
}
import { AdminEmptyState, AdminPageHeader, AdminStatusBadge } from "./admin-ui";
import { findAdminItem } from "@/lib/admin/navigation";
function UnavailableModule({ slug }: { slug: string }) {
  const item = findAdminItem(`/admin/${slug}`);
  return <>
    <AdminPageHeader title={item?.label ?? "Workspace"} description="Review workspace availability." icon={item?.icon ?? "content"} />
    <section className="adm-panel"><div className="adm-panel-head"><h2>{item?.label ?? "Workspace"}</h2><AdminStatusBadge>Not connected</AdminStatusBadge></div>
      <AdminEmptyState title="Workspace unavailable" description="This module has no connected data source." icon={item?.icon} />
    </section>
  </>;
}

