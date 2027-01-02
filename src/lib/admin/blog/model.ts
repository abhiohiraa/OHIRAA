export const blockTypes = ["heading","richText","image","gallery","imageText","products","featuredProduct","quote","info","table","faq","video","divider","cta"] as const;
export type BlockType = typeof blockTypes[number];
export type TextRun = { text: string; bold: boolean; italic: boolean; underline: boolean; href: string };
export type Paragraph = { style: "paragraph" | "ordered" | "unordered"; align: "left" | "center" | "right"; runs: TextRun[] };
export type BlogImage = { src: string; alt: string; caption: string; mobileSrc?: string;
  width?: "full" | "wide" | "inline"; ratio?: "original" | "landscape" | "square" | "portrait" };
export type BlogBlock = {
  id: string; type: BlockType; heading: string; level: 2 | 3; toc: boolean; text: string;
  paragraphs: Paragraph[]; media: BlogImage[]; productIds: string[];
  layout: "grid" | "carousel"; columns: 2 | 3; showPrice: boolean;
  rows: string[][]; faqs: { question: string; answer: string }[];
  attribution: string; alignment: "left" | "right"; url: string; label: string;
};
export type BlogDocument = {
  id: string; title: string; slug: string; excerpt: string; hero: BlogImage; featured: BlogImage;
  category: string; author: string; tags: string[]; seoTitle: string; metaDescription: string; contentHtml?: string; publicationStatus?: "draft" | "published" | "archived"; updatedAt?: string; publishedAt?: string | null;
  relatedIds: string[]; blocks: BlogBlock[];
  shopLook?: { enabled:boolean; heading:string; description:string; productIds:string[]; columns:2 | 3 | 4; showPrice:boolean };
};
export const blockLabels: Record<BlockType,string> = {
  heading:"Heading", richText:"Rich text", image:"Image", gallery:"Image gallery", imageText:"Image with text",
  products:"Product recommendations", featuredProduct:"Featured product", quote:"Quote", info:"Information box",
  table:"Table", faq:"FAQ", video:"Video", divider:"Divider", cta:"Call to action",
};
export function blogSlug(title: string) { return title.toLowerCase().trim().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,""); }
export function textRun(text = ""): TextRun { return { text,bold:false,italic:false,underline:false,href:"" }; }
export function paragraph(text = ""): Paragraph { return { style:"paragraph",align:"left",runs:[textRun(text)] }; }
export function newBlock(type: BlockType, id: string): BlogBlock {
  return { id,type,heading:"",level:2,toc:true,text:"",paragraphs:[paragraph()],media:[],productIds:[],
    layout:"grid",columns:2,showPrice:true,rows:[["",""],["",""]],faqs:[{ question:"",answer:"" }],
    attribution:"",alignment:"left",url:"",label:"" };
}
export function emptyBlog(id: string): BlogDocument {
  const image = { src:"",alt:"",caption:"" };
  return { id,title:"",slug:"",excerpt:"",hero:{ ...image },featured:{ ...image },category:"",author:"",tags:[],contentHtml:"",
    seoTitle:"",metaDescription:"",relatedIds:[],blocks:[],shopLook:{ enabled:false,heading:"Shop the Look",description:"",productIds:[],columns:3,showPrice:true } };
}
export function headingAnchors(blocks: BlogBlock[]) {
  return blocks.filter(b => b.type === "heading" && b.toc && b.heading.trim()).map(b => ({
    blockId:b.id,id:`section-${b.id}`,label:b.heading,level:b.level,
  }));
}
export function validateBlog(doc: BlogDocument, others: BlogDocument[], productIds?: string[]) {
  const errors: string[] = [];
  if (!doc.title.trim()) errors.push("Enter a title.");
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(doc.slug)) errors.push("Enter a valid URL slug.");
  if (others.some(d => d.id !== doc.id && d.slug === doc.slug)) errors.push("This slug is already used.");
  if (new Set(doc.blocks.map(b => b.id)).size !== doc.blocks.length) errors.push("Block IDs must be unique.");
  for (const b of doc.blocks) {
    if (b.type === "heading" && !b.heading.trim()) errors.push("A heading is empty.");
    if (["products","featuredProduct"].includes(b.type) && !b.productIds.length) errors.push("Select products for each product block.");
    if (productIds && b.productIds.some(id => !productIds.includes(id))) errors.push("A selected product is no longer in the catalog.");
    if (new Set(b.productIds).size !== b.productIds.length) errors.push("A product block contains duplicate references.");
    if (b.type === "featuredProduct" && b.productIds.length > 1) errors.push("A featured product block accepts one product.");
    if (["image","imageText","gallery"].includes(b.type) && (!b.media.length || b.media.some(m => !m.src || !m.alt.trim()))) errors.push("Images need a source and alt text.");
    if (b.type === "faq" && b.faqs.some(f => !f.question.trim() || !f.answer.trim())) errors.push("Complete each FAQ.");
    if (b.type === "table" && (!b.rows.length || b.rows.some(row => row.length !== b.rows[0].length))) errors.push("Table rows must have the same number of columns.");
    if (b.type === "video" && !b.url) errors.push("Select a video.");
  }
  return [...new Set(errors)];
}
