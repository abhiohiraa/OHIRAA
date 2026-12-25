import Link from "next/link";
import { termsOfUseSections } from "@/lib/policies";
import styles from "./account.module.css";

function getClause(num: string) {
  return termsOfUseSections.find((section) => section.number === num);
}

export function AccountCareView() {
  const careClause = getClause("19");
  const diamondClause = getClause("6");
  const qualityClause = getClause("18");
  const clauses = [careClause, qualityClause, diamondClause].filter(Boolean);

  return (
    <>
      <header className={styles.sectionHeader}>
        <p className={styles.eyebrow}>Care &amp; Assurance</p>
        <h1 className={styles.pageTitle}>Jewellery Care</h1>
        <p className={styles.pageLead}>
          Guidance sourced directly from OHIRAA&apos;s published Terms of Use to help keep your pieces radiant.
        </p>
      </header>

      {clauses.map((clause) => (
        <section className={styles.policyBlock} key={clause!.id}>
          <h2>{clause!.heading}</h2>
          {clause!.blocks.map((block, idx) =>
            block.type === "paragraph" ? <p key={`${clause!.id}-${idx}`}>{block.text}</p> : null,
          )}
        </section>
      ))}

      <div className={styles.btnRow}>
        <Link href="/policies#authenticity-and-warranty" className={styles.secondaryBtn}>Authenticity &amp; Warranty Policy</Link>
        <Link href="/account/support?topic=care_or_repair" className={styles.primaryBtn}>Request Care Assistance</Link>
      </div>
    </>
  );
}
