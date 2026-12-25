import type { Metadata } from "next";
import Link from "next/link";
import { Footer, Header } from "@/components/chrome";
import { allPolicyNavLinks, policyGroups, policyNavGroups, type PolicyBlock } from "@/lib/policies";
import { getCanonicalUrl } from "@/lib/subcategory-routes";
import styles from "./policies.module.css";

export const metadata: Metadata = {
  title: "Policies | OHIRAA",
  description: "Read OHIRAA's official Privacy Policy and Terms of Use, including shipping, returns, order modifications, certification and jewellery care terms.",
  alternates: {
    canonical: getCanonicalUrl("/policies"),
  },
};

function renderPolicyBlock(block: PolicyBlock, key: string) {
  switch (block.type) {
    case "paragraph":
      return <p key={key}>{block.text}</p>;
    case "subheading":
      return (
        <h4 className={styles.subHeading} key={key}>
          {block.label ? `${block.label} ${block.text}` : block.text}
        </h4>
      );
    case "list":
      if (block.style === "ordered") {
        return (
          <ol className={styles.policyList} key={key}>
            {block.items.map((item, idx) => (
              <li key={`${key}-item-${idx}`}>{item}</li>
            ))}
          </ol>
        );
      }
      return (
        <ul className={styles.policyList} key={key}>
          {block.items.map((item, idx) => (
            <li key={`${key}-item-${idx}`}>{item}</li>
          ))}
        </ul>
      );
    case "table":
      return (
        <div className={styles.tableWrap} key={key}>
          <table className={styles.policyTable}>
            {block.headers && block.headers.length > 0 && (
              <thead>
                <tr>
                  {block.headers.map((header, idx) => (
                    <th scope="col" key={`${key}-th-${idx}`}>
                      {header}
                    </th>
                  ))}
                </tr>
              </thead>
            )}
            <tbody>
              {block.rows.map((row, rowIdx) => (
                <tr key={`${key}-row-${rowIdx}`}>
                  {row.map((cell, cellIdx) => (
                    <td key={`${key}-cell-${rowIdx}-${cellIdx}`}>{cell}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
  }
}

export default function PoliciesPage() {
  return (
    <>
      <Header />
      <main className={styles.page}>
        <div className={styles.wrap}>
          <nav className={`${styles.breadcrumb} site-breadcrumb`} aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span aria-hidden="true">›</span>
            <Link href="/contact">Customer Service</Link>
            <span aria-hidden="true">›</span>
            <span aria-current="page">Policies</span>
          </nav>

          <div className={styles.layout}>
            <aside className={styles.sidebar}>
              <h2>Customer Service</h2>
              {policyNavGroups.map((group) => (
                <details className={styles.sidebarGroup} key={group.id} open>
                  <summary>{group.title}</summary>
                  <nav aria-label={group.title}>
                    {group.links.map((link) => (
                      <a href={`#${link.anchor}`} key={link.id}>{link.title}</a>
                    ))}
                  </nav>
                </details>
              ))}
              <Link className={styles.sidebarContact} href="/contact">Contact Us</Link>
            </aside>

            <article className={styles.article}>
              <h1>Policies</h1>
              <p className={styles.lead}>
                For questions about our policies, please <Link href="/contact">contact our team</Link>.
              </p>

              <nav className={styles.contents} aria-label="Policies on this page">
                {allPolicyNavLinks.map((link) => (
                  <a href={`#${link.anchor}`} key={link.id}>{link.title}</a>
                ))}
              </nav>

              {policyGroups.flatMap((group) => group.policies).map((policy) => (
                <section className={styles.policySection} id={policy.id} key={policy.id}>
                  <h2>{policy.title}</h2>
                  {policy.sections.map((section) => (
                    <div className={styles.policySubSection} id={section.id} key={section.id}>
                      <h3 className={styles.sectionHeading}>
                        {section.number ? `${section.number}. ${section.heading}` : section.heading}
                      </h3>
                      {section.blocks.map((block, blockIdx) =>
                        renderPolicyBlock(block, `${section.id}-block-${blockIdx}`)
                      )}
                    </div>
                  ))}
                </section>
              ))}
            </article>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
