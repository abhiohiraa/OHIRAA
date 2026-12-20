import Image from "next/image";
import Link from "next/link";
import styles from "./flowing-menu.module.css";

type FlowingMenuItem = {
  link: string;
  text: string;
  image: string;
  note: string;
};

export function FlowingMenu({ items }: { items: FlowingMenuItem[] }) {
  return <nav className={styles.menu} aria-label="Look Book collections">
    {items.map((item, index) => <Link className={styles.item} href={item.link} key={item.text}>
      <span className={styles.base}>
        <span className={styles.index}>0{index + 1}</span>
        <span className={styles.label}>{item.text}</span>
        <span className={styles.note}>{item.note}</span>
        <span className={styles.arrow} aria-hidden="true">↗</span>
      </span>
      <span className={styles.band} aria-hidden="true">
        <span className={styles.marquee}>{Array.from({ length: 4 }, (_, copy) => <span className={styles.marqueePart} key={copy}><span>{item.text}</span><span className={styles.dot}>✦</span><span>{item.text} COLLECTION</span><span className={styles.image}><Image src={item.image} alt="" fill sizes="170px" /></span></span>)}</span>
      </span>
    </Link>)}
  </nav>;
}
