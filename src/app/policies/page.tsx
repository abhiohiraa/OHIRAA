import type { Metadata } from "next";
import Link from "next/link";
import { Footer, Header } from "@/components/chrome";
import styles from "./policies.module.css";

export const metadata: Metadata = {
  title: "Policies | OHIRAA",
  description: "Find OHIRAA policy information for shopping, delivery, returns, care and privacy.",
};

const policyGroups = [
  {
    id: "shopping",
    title: "Shopping with us",
    policies: [
      { id: "terms-and-conditions", title: "Terms & Conditions", summary: "For the current terms that apply to shopping with OHIRAA, please contact our team." },
      { id: "privacy-policy", title: "Privacy Policy", summary: "For questions about privacy or personal information, please contact the OHIRAA team." },
      { id: "terms-of-use", title: "Terms of Use", summary: "Please contact us with questions about the use of this website." },
    ],
  },
  {
    id: "delivery-and-returns",
    title: "Delivery & returns",
    policies: [
      { id: "free-and-secure-shipping", title: "Free & Secure Shipping", summary: "Contact our team for current shipping availability, coverage and delivery details." },
      { id: "return-policy", title: "Return Policy", summary: "Please contact us to confirm the return steps and eligibility for your item." },
      { id: "lifetime-exchange", title: "Lifetime Exchange", summary: "Our team can share the current exchange information for your piece." },
      { id: "cancellation-policy", title: "Cancellation Policy", summary: "For help with a change or cancellation to an order, contact us as soon as possible." },
      { id: "refund-and-return", title: "Refund & Return", summary: "Contact our team for information about the return or refund process for your order." },
    ],
  },
  {
    id: "care-and-assurance",
    title: "Care & assurance",
    policies: [
      { id: "authenticity-and-warranty", title: "Authenticity & Warranty", summary: "Please contact us for information and documentation related to a specific piece." },
    ],
  },
];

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
                      <p>{policy.summary}</p>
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
