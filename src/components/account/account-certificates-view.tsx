import Image from "next/image";
import Link from "next/link";
import type { CertificateRecord } from "@/lib/account/types";
import { formatOrderDate } from "@/lib/account/server";
import styles from "./account.module.css";

export function AccountCertificatesView({ certificates }: { certificates: CertificateRecord[] }) {
  return (
    <>
      <header className={styles.sectionHeader}>
        <p className={styles.eyebrow}>Authenticity &amp; Documentation</p>
        <h1 className={styles.pageTitle}>Jewellery Certificates</h1>
        <p className={styles.pageLead}>
          Access official grading reports and certification documents issued for your purchased OHIRAA pieces.
        </p>
      </header>

      {certificates.length > 0 ? (
        <div className={styles.orderList}>
          {certificates.map((cert) => (
            <article className={styles.orderCard} key={cert.id}>
              <div className={styles.orderBody} style={{ paddingTop: 0 }}>
                <div className={styles.orderItemPreview}>
                  {cert.product_image && (
                    <div className={styles.orderThumb}>
                      <Image src={cert.product_image} alt={cert.product_name} fill sizes="72px" />
                    </div>
                  )}
                  <div className={styles.orderItemText}>
                    <h3>{cert.product_name}</h3>
                    <p>
                      Certificate #{cert.certificate_number} · {cert.certification_authority}
                      {cert.issue_date ? ` · Issued ${formatOrderDate(cert.issue_date)}` : ""}
                      {cert.order_number ? ` · Order ${cert.order_number}` : ""}
                    </p>
                  </div>
                </div>
                <div className={styles.orderActions}>
                  {cert.signed_url ? (
                    <>
                      <a href={cert.signed_url} target="_blank" rel="noopener noreferrer" className={styles.secondaryBtn}>
                        View Certificate
                      </a>
                      <a href={cert.signed_url} download className={styles.primaryBtn}>
                        Download
                      </a>
                    </>
                  ) : (
                    <span className={styles.fieldHint}>Document pending upload</span>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className={styles.emptyState}>
          <span className={styles.emptyOrnament} aria-hidden="true">◇</span>
          <p className={styles.eyebrow}>Documentation</p>
          <h3>Your jewellery certificates will appear here when available.</h3>
          <p>
            Official certificates and grading reports are associated with eligible orders once issued by our team. For documentation on a specific piece, please reach out to customer support.
          </p>
          <div className={styles.btnRow} style={{ justifyContent: "center" }}>
            <Link href="/policies#authenticity-and-warranty" className={styles.secondaryBtn}>Authenticity &amp; Warranty Policy</Link>
            <Link href="/account/support" className={styles.primaryBtn}>Contact Support</Link>
          </div>
        </div>
      )}
    </>
  );
}
