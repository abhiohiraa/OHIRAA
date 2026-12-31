import Image from "next/image";
import Link from "next/link";
import type { PublicCollectionSeoPayload } from "@/lib/collection-seo/types";
import { CollectionReadMore } from "./collection-read-more";
import styles from "./collection-seo-content.module.css";

export function CollectionSeoContent({
  seo,
}: {
  seo: PublicCollectionSeoPayload | null | undefined;
}) {
  if (!seo) return null;

  const hasEditorial = Boolean(seo.seoContent.trim() || seo.contentSections.length > 0);
  const hasFaqs = seo.faqItems.length > 0;
  const hasRelated = seo.relatedCollections.length > 0;

  if (!hasEditorial && !hasFaqs && !hasRelated) return null;

  const totalBodyChars =
    seo.seoContent.length +
    seo.contentSections.reduce((sum, s) => sum + s.bodyHtml.length + (s.styles?.length ?? 0) * 120, 0);
  const useReadMore = seo.readMoreEnabled && totalBodyChars > 520;

  return (
    <div className={styles.seoRoot}>
      {hasEditorial && (
        <section className={styles.editorialSection} aria-label={`About ${seo.title}`}>
          <div className={styles.editorialInner}>
            <CollectionReadMore id={`seo-content-${seo.slug}`} enabled={useReadMore}>
              {seo.seoContent.trim() && (
                <div
                  className={styles.richText}
                  dangerouslySetInnerHTML={{ __html: seo.seoContent }}
                />
              )}

              {seo.contentSections.map((section) => (
                <article className={styles.sectionBlock} key={section.id}>
                  {section.heading && <h2>{section.heading}</h2>}
                  {section.bodyHtml.trim() && (
                    <div
                      className={styles.richText}
                      dangerouslySetInnerHTML={{ __html: section.bodyHtml }}
                    />
                  )}
                  {section.styles && section.styles.length > 0 && (
                    <div className={styles.stylesGrid}>
                      {section.styles.map((style) => (
                        <div className={styles.styleCard} key={style.id}>
                          <h3>
                            {style.href ? (
                              <Link href={style.href} className={styles.styleLink}>
                                {style.label}
                                <span aria-hidden="true"> →</span>
                              </Link>
                            ) : (
                              style.label
                            )}
                          </h3>
                          {style.description && <p>{style.description}</p>}
                        </div>
                      ))}
                    </div>
                  )}
                </article>
              ))}
            </CollectionReadMore>
          </div>
        </section>
      )}

      {hasFaqs && (
        <section className={styles.faqSection} aria-labelledby={`faq-heading-${seo.slug}`}>
          <div className={styles.faqInner}>
            <h2 id={`faq-heading-${seo.slug}`} className={styles.sectionTitle}>
              Frequently Asked Questions
            </h2>
            <div className={styles.faqList}>
              {seo.faqItems.map((faq) => (
                <details className={styles.faqItem} key={faq.id}>
                  <summary>{faq.question}</summary>
                  <p>{faq.answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      )}

      {hasRelated && (
        <section className={styles.relatedSection} aria-labelledby={`related-heading-${seo.slug}`}>
          <div className={styles.relatedInner}>
            <h2 id={`related-heading-${seo.slug}`} className={styles.sectionTitle}>
              Explore More Jewellery
            </h2>
            <div className={styles.relatedGrid}>
              {seo.relatedCollections.map((item) => (
                <Link className={styles.relatedCard} href={item.href} key={item.slug}>
                  <div className={styles.relatedMedia}>
                    <Image
                      src={item.image}
                      alt={item.imageAlt}
                      fill
                      sizes="(max-width: 640px) 50vw, (max-width: 900px) 33vw, 25vw"
                    />
                  </div>
                  <span className={styles.relatedTitle}>{item.title}</span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
