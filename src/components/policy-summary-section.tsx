import Link from "next/link";
import { POLICY_SUMMARIES } from "@/lib/policies";
import styles from "./policy-summary-section.module.css";

export function PolicySummarySection() {
  const shipping = POLICY_SUMMARIES.shipping;
  const returns = POLICY_SUMMARIES.returns;

  return (
    <section className={styles.section} aria-label="Shipping and return policy summary">
      <article className={styles.card}>
        <h2>{shipping.title}</h2>
        <p>{shipping.shortSummary}</p>
        <Link href={shipping.href} className={styles.link}>
          {shipping.linkLabel} <span aria-hidden="true">→</span>
        </Link>
      </article>
      <article className={styles.card}>
        <h2>{returns.title}</h2>
        <p>{returns.shortSummary}</p>
        <Link href={returns.href} className={styles.link}>
          {returns.linkLabel} <span aria-hidden="true">→</span>
        </Link>
      </article>
    </section>
  );
}
