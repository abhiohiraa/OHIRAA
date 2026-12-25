import type { Metadata } from "next";
import Link from "next/link";
import { Footer, Header } from "@/components/chrome";
import { policyGroups, type PolicyBlock } from "@/lib/policies";
import { getCanonicalUrl } from "@/lib/subcategory-routes";
import styles from "./policies.module.css";

export const metadata: Metadata = {
  title: "Policies | OHIRAA",
  description: "Read OHIRAA policies including Privacy Policy, Terms of Use, shipping, returns, cancellations, refunds, certification and care guidance.",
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
              {policyGroups.map((group) => (
                <details className={styles.sidebarGroup} key={group.id} open>
                  <summary>{group.title}</summary>
                  <nav aria-label={group.title}>
                    {group.policies.map((policy) => (
                      <a href={`#${policy.id}`} key={policy.id}>{policy.title}</a>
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
                {policyGroups.flatMap((group) => group.policies).map((policy) => (
                  <a href={`#${policy.id}`} key={policy.id}>{policy.title}</a>
                ))}
              </nav>

              {policyGroups.map((group) => (
                <section className={styles.policyGroup} id={group.id} key={group.id}>
                  {group.policies.map((policy) => (
                    <section className={styles.policySection} id={policy.id} key={policy.id}>
                      <h2>{policy.title}</h2>
                      {policy.note && (
                        <p className={styles.sourceNote}>
                          {policy.note}
                          {policy.noteLink && (
                            <>
                              {" "}
                              <a href={policy.noteLink.href}>{policy.noteLink.label}</a>.
                            </>
                          )}
                        </p>
                      )}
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
