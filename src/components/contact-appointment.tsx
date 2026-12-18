"use client";

import Image from "next/image";
import Link from "next/link";
import { type FormEvent, useState } from "react";
import styles from "./contact-appointment.module.css";

const consultationTypes = [
  "Private Salon Visit",
  "Virtual Video Consultation",
  "Bespoke Design",
  "Bridal & Solitaire",
];

const timeSlots = ["10:30 AM", "12:00 PM", "2:30 PM", "4:30 PM", "6:00 PM"];
const interests = ["Rings", "Necklaces", "Bracelets", "Earrings", "Custom Piece"];

export function ContactAppointment() {
  const [consultationType, setConsultationType] = useState(consultationTypes[0]);
  const [interest, setInterest] = useState("Rings");
  const [date, setDate] = useState("");
  const [timeSlot, setTimeSlot] = useState(timeSlots[1]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);
  }

  return (
    <main className={styles.page}>
      <div className={styles.container}>
        <div className={styles.breadcrumb}>
          <Link href="/">Home</Link>
          <span>›</span>
          <span>Book an Appointment</span>
        </div>

        <div className={styles.layout}>
          <aside className={styles.visualColumn}>
            <div className={styles.imageFrame}>
              <Image
                src="/assets/appointment/appointment-feature.png"
                alt="Model wearing OHIRAA diamond and emerald jewellery"
                fill
                priority
                sizes="(max-width: 900px) 100vw, 40vw"
              />
            </div>

            <div className={styles.conciergeCard}>
              <h2>OHIRAA Private Concierge</h2>
              <p className={styles.conciergeHours}>
                Monday – Saturday · 10:00 AM – 7:00 PM IST<br />
                Dedicated diamond specialists for private viewings &amp; bespoke commissions.
              </p>
              <div className={styles.conciergeLinks}>
                <a href="tel:+9198725686910">
                  <Image src="/assets/footer/phone-icon.svg" alt="" width={18} height={18} unoptimized />
                  <span>+91 98725686910</span>
                </a>
                <a href="mailto:support@ohira.com">
                  <Image src="/assets/footer/email-icon.svg" alt="" width={18} height={18} unoptimized />
                  <span>support@ohira.com</span>
                </a>
              </div>
              <a className={styles.whatsappPill} href="https://wa.me/" target="_blank" rel="noreferrer">
                <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
                  <circle cx="12" cy="12" r="10" fill="#25D366" />
                  <path d="M16.2 14.3c-.2-.1-1.3-.6-1.5-.7-.2-.1-.3-.1-.5.1-.1.2-.6.7-.7.9-.1.1-.3.2-.5.1-.2-.1-.9-.3-1.8-1.1-.7-.6-1.1-1.3-1.2-1.5-.1-.2 0-.3.1-.4.1-.1.2-.3.3-.4.1-.1.1-.2.2-.3.1-.1 0-.3 0-.4-.1-.1-.5-1.2-.7-1.6-.2-.4-.4-.4-.5-.4h-.4c-.2 0-.4.1-.6.3-.2.2-.8.8-.8 1.9 0 1.1.8 2.2.9 2.3.1.2 1.6 2.5 3.9 3.4.5.2 1 .4 1.3.5.5.2 1 .1 1.4.1.4-.1 1.3-.5 1.5-1 .2-.5.2-1 .1-1.1-.1-.1-.2-.2-.4-.3z" fill="#fff" />
                </svg>
                <span>Chat on WhatsApp</span>
              </a>
            </div>
          </aside>

          <section className={styles.formColumn} aria-labelledby="appointment-heading">
            <p className={styles.kicker}>PRIVATE CLIENT SERVICES</p>
            <h1 className={styles.heading} id="appointment-heading">Book an Appointment</h1>
            <p className={styles.lede}>
              Whether for a private shopping experience, custom design, or expert diamond advice, our specialists are here to assist you.
            </p>

            {submitted ? (
              <div className={styles.confirmation} role="status">
                <p className={styles.kicker}>APPOINTMENT REQUEST</p>
                <h2>Your consultation request is ready</h2>
                <p>
                  Thank you, {name || "valued guest"}. Your details have been staged locally (live booking and email dispatch will activate once backend scheduling is connected).
                </p>
                <dl className={styles.summaryList}>
                  <div><dt>Consultation</dt><dd>{consultationType}</dd></div>
                  <div><dt>Collection Focus</dt><dd>{interest}</dd></div>
                  <div><dt>Preferred Date</dt><dd>{date || "Flexible"}</dd></div>
                  <div><dt>Preferred Time</dt><dd>{timeSlot}</dd></div>
                </dl>
                <button type="button" className={styles.secondaryPill} onClick={() => setSubmitted(false)}>
                  Edit details
                </button>
              </div>
            ) : (
              <form className={styles.form} onSubmit={handleSubmit}>
                <fieldset className={styles.group}>
                  <legend>Consultation Experience</legend>
                  <div className={styles.pillGrid}>
                    {consultationTypes.map((type) => (
                      <button
                        key={type}
                        type="button"
                        className={`${styles.choicePill} ${consultationType === type ? styles.choicePillActive : ""}`}
                        aria-pressed={consultationType === type}
                        onClick={() => setConsultationType(type)}
                      >
                        {type}
                      </button>
                    ))}
                  </div>
                </fieldset>

                <fieldset className={styles.group}>
                  <legend>Collection of Interest</legend>
                  <div className={styles.pillGrid}>
                    {interests.map((item) => (
                      <button
                        key={item}
                        type="button"
                        className={`${styles.choicePill} ${interest === item ? styles.choicePillActive : ""}`}
                        aria-pressed={interest === item}
                        onClick={() => setInterest(item)}
                      >
                        {item}
                      </button>
                    ))}
                  </div>
                </fieldset>

                <div className={styles.fieldGrid}>
                  <label className={styles.field}>
                    <span>Preferred Date</span>
                    <input type="date" required value={date} onChange={(event) => setDate(event.target.value)} />
                  </label>
                  <div className={styles.field}>
                    <span>Preferred Time</span>
                    <div className={styles.pillGrid}>
                      {timeSlots.map((slot) => (
                        <button
                          key={slot}
                          type="button"
                          className={`${styles.choicePill} ${timeSlot === slot ? styles.choicePillActive : ""}`}
                          aria-pressed={timeSlot === slot}
                          onClick={() => setTimeSlot(slot)}
                        >
                          {slot}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className={styles.fieldGrid}>
                  <label className={styles.field}>
                    <span>Full Name</span>
                    <input type="text" required placeholder="Your full name" value={name} onChange={(event) => setName(event.target.value)} />
                  </label>
                  <label className={styles.field}>
                    <span>Email Address</span>
                    <input type="email" required placeholder="you@example.com" value={email} onChange={(event) => setEmail(event.target.value)} />
                  </label>
                  <label className={`${styles.field} ${styles.fullField}`}>
                    <span>Phone or WhatsApp Number</span>
                    <input type="tel" required placeholder="+91 98725 68691" value={phone} onChange={(event) => setPhone(event.target.value)} />
                  </label>
                  <label className={`${styles.field} ${styles.fullField}`}>
                    <span>Design Preferences or Ring Size (Optional)</span>
                    <textarea
                      placeholder="Share pieces you’d like to preview, preferred metal tone, or ring size..."
                      value={notes}
                      onChange={(event) => setNotes(event.target.value)}
                    />
                  </label>
                </div>

                <div className={styles.submitRow}>
                  <button type="submit" className={styles.submitBtn}>CONFIRM APPOINTMENT</button>
                  <p className={styles.submitNote}>Complimentary consultation · No obligation</p>
                </div>
              </form>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}
