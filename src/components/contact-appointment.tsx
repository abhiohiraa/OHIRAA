"use client";

import Image from "next/image";
import Link from "next/link";
import { type FormEvent, useState } from "react";
import styles from "./contact-appointment.module.css";

const interests = ["Rings", "Necklaces", "Bracelets", "Earrings", "Bespoke design", "Something else"];

export function ContactLeadForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [interest, setInterest] = useState("");
  const [message, setMessage] = useState("");
  const [consent, setConsent] = useState(false);
  const [notice, setNotice] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const subject = `OHIRAA enquiry from ${name.trim()}`;
    const body = [
      `Name: ${name.trim()}`,
      `Email: ${email.trim()}`,
      `Phone or WhatsApp: ${phone.trim()}`,
      `Interested in: ${interest}`,
      `Message: ${message.trim() || "Not provided"}`,
      "",
      "The customer agreed to be contacted about this enquiry.",
    ].join("\n");
    const mailto = `mailto:support@ohira.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

    setNotice("Your email app should open with this enquiry. Send the email to complete your request.");
    window.location.href = mailto;
  }

  return (
    <main className={styles.page}>
      <div className={styles.container}>
        <nav className={styles.breadcrumb} aria-label="Breadcrumb">
          <Link href="/">Home</Link>
          <span aria-hidden="true">›</span>
          <span aria-current="page">Contact</span>
        </nav>

        <div className={styles.layout}>
          <aside className={styles.visual} aria-label="OHIRAA private concierge">
            <Image
              className={styles.visualImage}
              src="/assets/appointment/appointment-feature.png"
              alt="A client wearing OHIRAA diamond and emerald jewellery"
              fill
              priority
              sizes="(max-width: 900px) 100vw, 42vw"
            />
            <div className={styles.visualCopy}>
              <p className={styles.visualKicker}>OHIRAA PRIVATE CONCIERGE</p>
              <h2>A conversation,<br />made personal.</h2>
              <p>Private viewings, thoughtful advice, and bespoke design enquiries.</p>
            </div>
          </aside>

          <section className={styles.formPanel} aria-labelledby="contact-heading">
            <p className={styles.kicker}>PRIVATE CLIENT SERVICES</p>
            <h1 className={styles.heading} id="contact-heading">Tell us what you have in mind.</h1>
            <p className={styles.lede}>Share a few details and our jewellery specialists can help you explore the right next step.</p>

            <form className={styles.form} onSubmit={handleSubmit}>
              <div className={styles.fields}>
                <label className={styles.field}>
                  <span>Full name</span>
                  <input autoComplete="name" name="name" required value={name} onChange={(event) => setName(event.target.value)} placeholder="Your name" />
                </label>
                <label className={styles.field}>
                  <span>Email address</span>
                  <input autoComplete="email" name="email" type="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" />
                </label>
                <label className={styles.field}>
                  <span>Phone or WhatsApp</span>
                  <input autoComplete="tel" name="phone" type="tel" required value={phone} onChange={(event) => setPhone(event.target.value)} placeholder="+91 98725 68691" />
                </label>
                <label className={styles.field}>
                  <span>I&apos;m interested in</span>
                  <select name="interest" required value={interest} onChange={(event) => setInterest(event.target.value)}>
                    <option value="" disabled>Select a collection</option>
                    {interests.map((item) => <option key={item} value={item}>{item}</option>)}
                  </select>
                </label>
                <label className={`${styles.field} ${styles.wideField}`}>
                  <span>How can we help? <small>(optional)</small></span>
                  <textarea name="message" value={message} onChange={(event) => setMessage(event.target.value)} placeholder="Tell us about the piece or service you’re looking for" />
                </label>
              </div>

              <label className={styles.consent}>
                <input type="checkbox" required checked={consent} onChange={(event) => setConsent(event.target.checked)} />
                <span>I agree that OHIRAA may contact me about this enquiry.</span>
              </label>
              <div className={styles.submitRow}>
                <button className={styles.submitButton} type="submit">Send enquiry</button>
                <p className={styles.submitNote}>A private conversation, with no obligation.</p>
              </div>
              <p className={styles.notice} aria-live="polite">{notice}</p>
            </form>

            <div className={styles.directContact}>
              <a href="tel:+9198725686910"><Image src="/assets/footer/phone-icon.svg" alt="" width={17} height={17} unoptimized />+91 98725686910</a>
              <a href="mailto:support@ohira.com"><Image src="/assets/footer/email-icon.svg" alt="" width={17} height={17} unoptimized />support@ohira.com</a>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
