"use client";

import { type FormEvent, useState } from "react";
import type { CustomerProfile } from "@/lib/account/types";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import styles from "./account.module.css";

export function AccountProfileView({
  initialProfile,
  isConfigured,
}: {
  initialProfile: CustomerProfile | null;
  isConfigured: boolean;
}) {
  const [editing, setEditing] = useState(false);
  const [firstName, setFirstName] = useState(initialProfile?.first_name ?? "");
  const [lastName, setLastName] = useState(initialProfile?.last_name ?? "");
  const [phone, setPhone] = useState(initialProfile?.phone ?? "");
  const [dob, setDob] = useState(initialProfile?.date_of_birth ?? "");
  const [emailPrefs, setEmailPrefs] = useState(Boolean(initialProfile?.communication_preferences?.email ?? true));
  const [smsPrefs, setSmsPrefs] = useState(Boolean(initialProfile?.communication_preferences?.sms));
  const [whatsappPrefs, setWhatsappPrefs] = useState(Boolean(initialProfile?.communication_preferences?.whatsapp));
  const [marketing, setMarketing] = useState(Boolean(initialProfile?.marketing_consent));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  function handleCancel() {
    setFirstName(initialProfile?.first_name ?? "");
    setLastName(initialProfile?.last_name ?? "");
    setPhone(initialProfile?.phone ?? "");
    setDob(initialProfile?.date_of_birth ?? "");
    setEmailPrefs(Boolean(initialProfile?.communication_preferences?.email ?? true));
    setSmsPrefs(Boolean(initialProfile?.communication_preferences?.sms));
    setWhatsappPrefs(Boolean(initialProfile?.communication_preferences?.whatsapp));
    setMarketing(Boolean(initialProfile?.marketing_consent));
    setError("");
    setEditing(false);
  }

  async function handleSave(event: FormEvent) {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!firstName.trim()) {
      setError("First name is required.");
      return;
    }
    if (!isConfigured || !initialProfile) {
      setError("Your profile cannot be updated right now. Please sign in or try again later.");
      return;
    }

    setSaving(true);
    try {
      const supabase = createSupabaseBrowserClient();
      if (!supabase) {
        setError("Profile updates are temporarily unavailable.");
        return;
      }
      const { error: updateError } = await supabase
        .from("profiles")
        .update({
          first_name: firstName.trim(),
          last_name: lastName.trim(),
          phone: phone.trim() || null,
          date_of_birth: dob || null,
          marketing_consent: marketing,
          communication_preferences: {
            email: emailPrefs,
            sms: smsPrefs,
            whatsapp: whatsappPrefs,
          },
        })
        .eq("id", initialProfile.id);

      if (updateError) {
        setError("We could not update your profile right now. Please try again.");
        return;
      }
      setSuccess("Your personal details have been saved.");
      setEditing(false);
    } catch {
      setError("Unable to save changes right now.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <header className={styles.sectionHeader}>
        <p className={styles.eyebrow}>Account Information</p>
        <h1 className={styles.pageTitle}>Personal Details</h1>
        <p className={styles.pageLead}>Manage your OHIRAA account information and communication preferences.</p>
      </header>

      <section className={styles.panel}>
        {error && <p className={styles.errorNotice} role="alert">{error}</p>}
        {success && <p className={styles.successNotice} role="status">{success}</p>}

        {!editing ? (
          <>
            <dl className={styles.profileGrid}>
              <div className={styles.profileItem}>
                <dt>First Name</dt>
                <dd>{firstName || "Not provided"}</dd>
              </div>
              <div className={styles.profileItem}>
                <dt>Last Name</dt>
                <dd>{lastName || "Not provided"}</dd>
              </div>
              <div className={styles.profileItem}>
                <dt>Email Address</dt>
                <dd>{initialProfile?.email || "Sign in to view"}</dd>
              </div>
              <div className={styles.profileItem}>
                <dt>Phone Number</dt>
                <dd>{phone || "Not provided"}</dd>
              </div>
              <div className={styles.profileItem}>
                <dt>Date of Birth</dt>
                <dd>{dob || "Not provided"}</dd>
              </div>
              <div className={styles.profileItem}>
                <dt>Communication Preferences</dt>
                <dd>
                  {[emailPrefs && "Email", smsPrefs && "SMS", whatsappPrefs && "WhatsApp"]
                    .filter(Boolean)
                    .join(", ") || "None selected"}
                </dd>
              </div>
            </dl>
            <div className={styles.btnRow}>
              <button
                type="button"
                className={styles.primaryBtn}
                onClick={() => {
                  setSuccess("");
                  setEditing(true);
                }}
              >
                Edit Details
              </button>
            </div>
          </>
        ) : (
          <form onSubmit={handleSave}>
            <div className={styles.formGrid}>
              <div className={styles.field}>
                <label htmlFor="profile-first">First Name</label>
                <input id="profile-first" type="text" value={firstName} onChange={(e) => setFirstName(e.target.value)} required />
              </div>
              <div className={styles.field}>
                <label htmlFor="profile-last">Last Name</label>
                <input id="profile-last" type="text" value={lastName} onChange={(e) => setLastName(e.target.value)} />
              </div>
              <div className={`${styles.field} ${styles.fieldFull}`}>
                <label htmlFor="profile-email">Email Address</label>
                <input id="profile-email" type="email" value={initialProfile?.email ?? ""} disabled />
                <span className={styles.fieldHint}>Email changes require verification. Contact our concierge team if you need to update your email address.</span>
              </div>
              <div className={styles.field}>
                <label htmlFor="profile-phone">Phone Number</label>
                <input id="profile-phone" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+91 ..." />
              </div>
              <div className={styles.field}>
                <label htmlFor="profile-dob">Date of Birth (Optional)</label>
                <input id="profile-dob" type="date" value={dob} onChange={(e) => setDob(e.target.value)} />
              </div>
            </div>

            <div style={{ marginTop: 26, paddingTop: 20, borderTop: "1px solid #e7ddd3" }}>
              <p className={styles.eyebrow}>Communication Preferences</p>
              <div style={{ display: "flex", flexDirection: "column", gap: 12, marginTop: 12 }}>
                <label className={styles.checkboxRow}>
                  <input type="checkbox" checked={emailPrefs} onChange={(e) => setEmailPrefs(e.target.checked)} />
                  <span>Order &amp; service updates via email</span>
                </label>
                <label className={styles.checkboxRow}>
                  <input type="checkbox" checked={smsPrefs} onChange={(e) => setSmsPrefs(e.target.checked)} />
                  <span>Order &amp; delivery updates via SMS</span>
                </label>
                <label className={styles.checkboxRow}>
                  <input type="checkbox" checked={whatsappPrefs} onChange={(e) => setWhatsappPrefs(e.target.checked)} />
                  <span>Concierge &amp; order updates via WhatsApp</span>
                </label>
                <label className={styles.checkboxRow}>
                  <input type="checkbox" checked={marketing} onChange={(e) => setMarketing(e.target.checked)} />
                  <span>Receive OHIRAA collection previews and private invitations</span>
                </label>
              </div>
            </div>

            <div className={styles.btnRow}>
              <button type="submit" className={styles.primaryBtn} disabled={saving}>
                {saving ? "Saving..." : "Save Changes"}
              </button>
              <button type="button" className={styles.secondaryBtn} onClick={handleCancel} disabled={saving}>
                Cancel
              </button>
            </div>
          </form>
        )}
      </section>
    </>
  );
}
