import Image from "next/image";
import type { ReactNode } from "react";
import { Footer, Header } from "@/components/chrome";
import styles from "./account.module.css";

export function AuthSplitShell({
  eyebrow = "OHIRAA PRIVATE CLIENT",
  headline = "A personal space for timeless brilliance.",
  imageSrc = "/assets/appointment/appointment-feature.png",
  imageAlt = "Model wearing OHIRAA fine diamond and emerald jewellery",
  children,
}: {
  eyebrow?: string;
  headline?: string;
  imageSrc?: string;
  imageAlt?: string;
  children: ReactNode;
}) {
  return (
    <>
      <Header />
      <main className={styles.authPage}>
        <section className={styles.authVisual} aria-hidden="true">
          <Image src={imageSrc} alt={imageAlt} fill sizes="(max-width: 900px) 100vw, 50vw" priority />
          <div className={styles.authVisualOverlay}>
            <p>{eyebrow}</p>
            <h2>{headline}</h2>
          </div>
        </section>
        <section className={styles.authFormPane}>
          <div className={styles.authFormWrap}>{children}</div>
        </section>
      </main>
      <Footer />
    </>
  );
}
