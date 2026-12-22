import Image from "next/image";
import Link from "next/link";
import { blakeLapides } from "@/lib/journal-writers";
import styles from "./journal-writer-card.module.css";

export function JournalWriterCard() {
  return (
    <section className={styles.card} aria-labelledby="journal-writer-name">
      <Image
        className={styles.portrait}
        src={blakeLapides.image}
        alt={blakeLapides.imageAlt}
        width={104}
        height={104}
      />
      <div className={styles.content}>
        <p className={styles.eyebrow}>ABOUT THE WRITER</p>
        <h2 id="journal-writer-name">{blakeLapides.name}</h2>
        <p className={styles.role}>{blakeLapides.role}</p>
        <p className={styles.bio}>{blakeLapides.bio}</p>
        <Link className={styles.link} href={`/journal/writers/${blakeLapides.slug}`}>
          All articles by {blakeLapides.name} <span aria-hidden="true">→</span>
        </Link>
      </div>
    </section>
  );
}
