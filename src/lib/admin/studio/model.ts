export type StudioKind = "homepage" | "lookbook" | "blog" | "policies" | "pages" | "category" | "subcategory" | "product";
export type StudioRecord = {
  id: string; kind: StudioKind; title: string; summary: string; body: string;
  path: string; image: string; seoTitle: string; metaDescription: string;
};
export function studioKey(record: StudioRecord) { return `${record.kind}:${record.id}`; }
export function studioSlug(value: string) { return value.toLowerCase().trim().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,""); }
