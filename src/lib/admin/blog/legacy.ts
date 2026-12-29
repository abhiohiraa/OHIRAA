import { blogArticles, type BlogSectionBlock, type BlogProductPick } from "@/lib/blog-articles";
import { allCollectionProducts } from "@/lib/collection-catalogs";
import { blogWriterCategories, blakeLapides } from "@/lib/blog-writers";
import { emptyBlog, newBlock, paragraph, textRun, type BlogBlock, type BlogDocument } from "./model";

/** Read-only conversion for editing previews. Original blog source remains untouched. */
export function legacyBlogDocuments(): BlogDocument[] {
  return blogArticles.map(article => {
    const blocks: BlogBlock[] = [];
    function add(type: BlogBlock["type"], patch: Partial<BlogBlock>) {
      blocks.push({ ...newBlock(type,`${article.id}-block-${blocks.length}`), ...patch });
    }
    function section(s: BlogSectionBlock) {
      add("heading",{ heading:s.heading });
      if (s.body.length) add("richText",{ paragraphs:s.body.map(paragraph) });
      if (s.bullets?.length) add("richText",{ paragraphs:s.bullets.map(b => ({
        ...paragraph(),style:"unordered",runs:[{ ...textRun(b.label + ": "),bold:true },textRun(b.detail)],
      })) });
    }
    function shelf(title: string, picks: BlogProductPick[]) {
      const ids: string[] = [];
      const references: BlogProductPick[] = [];
      for (const pick of picks) {
        const product = allCollectionProducts.find(p => p.name === pick.name);
        if (product) ids.push(product.slug);
        else references.push(pick);
      }
      add("heading",{ heading:title });
      if (ids.length) add("products",{ productIds:[...new Set(ids)] });
      for (const pick of references) add("cta",{ heading:pick.name,label:"Explore",url:pick.href });
    }
    add("info",{ heading:"AI Summary",text:article.summary });
    add("richText",{ paragraphs:article.intro.map(paragraph) });
    section(article.firstSection);
    const rows = article.firstSection.bullets ?? [article.firstSection,article.secondSection,article.thirdSection]
      .map(s => ({ label:s.heading,detail:s.body[0] ?? "" }));
    add("table",{ heading:"Key Points at a Glance",rows:[["Focus","What to know"],...rows.map(r => [r.label,r.detail])] });
    add("image",{ media:[{ src:article.wideImage.src,alt:article.wideImage.alt,caption:"" }] });
    section(article.secondSection);
    shelf(article.firstShelfTitle,article.firstShelf);
    section(article.thirdSection);
    add("gallery",{ media:article.pairImages.map(i => ({ src:i.src,alt:i.alt,caption:"" })) });
    section(article.fourthSection);
    shelf(article.secondShelfTitle,article.secondShelf);
    add("image",{ media:[{ src:article.closingImage.src,alt:article.closingImage.alt,caption:"" }] });
    section(article.closingNote);
    add("faq",{ heading:"FAQs",faqs:article.faqs.map(f => ({ ...f })) });
    return { ...emptyBlog(article.id),title:article.title,slug:article.id,excerpt:article.deck,
      hero:{ src:article.heroImage,alt:article.heroImageAlt,caption:"" },
      featured:{ src:article.image,alt:article.imageAlt,caption:"" },
      category:blogWriterCategories[article.id] ?? "",author:blakeLapides.name,
      seoTitle:`${article.title} | The OHIRAA Blog`,metaDescription:article.deck,
      relatedIds:blogArticles.filter(a => a.id !== article.id).map(a => a.id),blocks };
  });
}
