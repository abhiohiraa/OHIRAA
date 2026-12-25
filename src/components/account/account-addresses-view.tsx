"use client";

import { type FormEvent, useState } from "react";
import type { CustomerAddress } from "@/lib/account/types";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import styles from "./account.module.css";

const EMPTY_FORM = {
  full_name: "",
  phone: "",
  address_line_1: "",
  address_line_2: "",
  city: "",
  state: "",
  postal_code: "",
  country: "India",
  address_type: "home" as "home" | "work" | "other",
  is_default_shipping: false,
  is_default_billing: false,
};

export function AccountAddressesView({
  userId,
  initialAddresses,
  isConfigured,
}: {
  userId: string | null;
  initialAddresses: CustomerAddress[];
  isConfigured: boolean;
}) {
  const [addresses, setAddresses] = useState<CustomerAddress[]>(initialAddresses);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  function openNew() {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setError("");
    setSuccess("");
    setShowForm(true);
  }

  function openEdit(address: CustomerAddress) {
    setEditingId(address.id);
    setForm({
      full_name: address.full_name,
      phone: address.phone,
      address_line_1: address.address_line_1,
      address_line_2: address.address_line_2 ?? "",
      city: address.city,
      state: address.state,
      postal_code: address.postal_code,
      country: address.country,
      address_type: address.address_type,
      is_default_shipping: address.is_default_shipping,
      is_default_billing: address.is_default_billing,
    });
    setError("");
    setSuccess("");
    setShowForm(true);
  }

  async function handleSave(event: FormEvent) {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!isConfigured || !userId) {
      setError("Please sign in to save delivery addresses.");
      return;
    }

    setSaving(true);
    try {
      const supabase = createSupabaseBrowserClient();
      if (!supabase) {
        setError("Address service is currently unavailable.");
        return;
      }

      if (form.is_default_shipping) {
        await supabase.from("customer_addresses").update({ is_default_shipping: false }).eq("user_id", userId);
      }
      if (form.is_default_billing) {
        await supabase.from("customer_addresses").update({ is_default_billing: false }).eq("user_id", userId);
      }

      const payload = {
        user_id: userId,
        full_name: form.full_name.trim(),
        phone: form.phone.trim(),
        address_line_1: form.address_line_1.trim(),
        address_line_2: form.address_line_2.trim() || null,
        city: form.city.trim(),
        state: form.state.trim(),
        postal_code: form.postal_code.trim(),
        country: form.country.trim(),
        address_type: form.address_type,
        is_default_shipping: form.is_default_shipping,
        is_default_billing: form.is_default_billing,
      };

      const { error: saveError } = editingId
        ? await supabase.from("customer_addresses").update(payload).eq("id", editingId).eq("user_id", userId)
        : await supabase.from("customer_addresses").insert(payload);

      if (saveError) {
        setError("We could not save this address. Please check your details and try again.");
        return;
      }

      const { data: refreshed } = await supabase
        .from("customer_addresses")
        .select("*")
        .eq("user_id", userId)
        .order("is_default_shipping", { ascending: false })
        .order("created_at", { ascending: false });

      if (refreshed) setAddresses(refreshed as CustomerAddress[]);
      setShowForm(false);
      setEditingId(null);
      setSuccess(editingId ? "Address updated." : "Address added to your book.");
    } catch {
      setError("Unable to save address right now.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    if (!isConfigured || !userId) return;
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;
    const { error: delError } = await supabase.from("customer_addresses").delete().eq("id", id).eq("user_id", userId);
    if (delError) {
      setError("Could not delete that address.");
      return;
    }
    setAddresses((prev) => prev.filter((item) => item.id !== id));
    setConfirmDeleteId(null);
    setSuccess("Address removed.");
  }

  async function handleSetDefault(id: string, field: "is_default_shipping" | "is_default_billing") {
    if (!isConfigured || !userId) return;
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;
    await supabase.from("customer_addresses").update({ [field]: false }).eq("user_id", userId);
    await supabase.from("customer_addresses").update({ [field]: true }).eq("id", id).eq("user_id", userId);
    setAddresses((prev) => prev.map((item) => ({ ...item, [field]: item.id === id })));
    setSuccess(field === "is_default_shipping" ? "Default shipping address updated." : "Default billing address updated.");
  }

  return (
    <>
      <header className={styles.sectionHeader}>
        <p className={styles.eyebrow}>Delivery &amp; Billing</p>
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 14 }}>
          <h1 className={styles.pageTitle} style={{ margin: 0 }}>Address Book</h1>
          {!showForm && (
            <button type="button" className={styles.primaryBtn} onClick={openNew}>Add New Address</button>
          )}
        </div>
        <p className={styles.pageLead} style={{ marginTop: 10 }}>
          Save delivery and billing addresses for faster, smoother checkout.
        </p>
      </header>

      {error && <p className={styles.errorNotice} role="alert">{error}</p>}
      {success && <p className={styles.successNotice} role="status">{success}</p>}

      {showForm && (
        <section className={styles.panel} style={{ marginBottom: 24 }}>
          <h2>{editingId ? "Edit Address" : "New Address"}</h2>
          <form onSubmit={handleSave}>
            <div className={styles.formGrid}>
              <div className={styles.field}>
                <label htmlFor="addr-name">Full Name</label>
                <input id="addr-name" required value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} />
              </div>
              <div className={styles.field}>
                <label htmlFor="addr-phone">Phone Number</label>
                <input id="addr-phone" required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
              </div>
              <div className={`${styles.field} ${styles.fieldFull}`}>
                <label htmlFor="addr-line1">Address Line 1</label>
                <input id="addr-line1" required value={form.address_line_1} onChange={(e) => setForm({ ...form, address_line_1: e.target.value })} />
              </div>
              <div className={`${styles.field} ${styles.fieldFull}`}>
                <label htmlFor="addr-line2">Address Line 2 (Optional)</label>
                <input id="addr-line2" value={form.address_line_2} onChange={(e) => setForm({ ...form, address_line_2: e.target.value })} />
              </div>
              <div className={styles.field}>
                <label htmlFor="addr-city">City</label>
                <input id="addr-city" required value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
              </div>
              <div className={styles.field}>
                <label htmlFor="addr-state">State / Province</label>
                <input id="addr-state" required value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} />
              </div>
              <div className={styles.field}>
                <label htmlFor="addr-postal">Postal Code</label>
                <input id="addr-postal" required value={form.postal_code} onChange={(e) => setForm({ ...form, postal_code: e.target.value })} />
              </div>
              <div className={styles.field}>
                <label htmlFor="addr-country">Country</label>
                <input id="addr-country" required value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} />
              </div>
              <div className={styles.field}>
                <label htmlFor="addr-type">Address Type</label>
                <select id="addr-type" value={form.address_type} onChange={(e) => setForm({ ...form, address_type: e.target.value as "home" | "work" | "other" })}>
                  <option value="home">Home</option>
                  <option value="work">Work</option>
                  <option value="other">Other</option>
                </select>
              </div>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 18 }}>
              <label className={styles.checkboxRow}>
                <input type="checkbox" checked={form.is_default_shipping} onChange={(e) => setForm({ ...form, is_default_shipping: e.target.checked })} />
                <span>Set as default shipping address</span>
              </label>
              <label className={styles.checkboxRow}>
                <input type="checkbox" checked={form.is_default_billing} onChange={(e) => setForm({ ...form, is_default_billing: e.target.checked })} />
                <span>Set as default billing address</span>
              </label>
            </div>

            <div className={styles.btnRow}>
              <button type="submit" className={styles.primaryBtn} disabled={saving}>{saving ? "Saving..." : "Save Address"}</button>
              <button type="button" className={styles.secondaryBtn} onClick={() => setShowForm(false)}>Cancel</button>
            </div>
          </form>
        </section>
      )}

      {addresses.length > 0 ? (
        <div className={styles.addressGrid}>
          {addresses.map((address) => (
            <article className={styles.addressCard} key={address.id}>
              <div className={styles.badgeRow}>
                <span className={styles.statusBadge}>{address.address_type}</span>
                {address.is_default_shipping && <span className={styles.statusBadge}>Default Shipping</span>}
                {address.is_default_billing && <span className={styles.statusBadge}>Default Billing</span>}
              </div>
              <h3>{address.full_name}</h3>
              <p>
                {address.address_line_1}<br />
                {address.address_line_2 && <>{address.address_line_2}<br /></>}
                {address.city}, {address.state} {address.postal_code}<br />
                {address.country}<br />
                {address.phone}
              </p>
              <div className={styles.addressActions}>
                <button type="button" className={styles.inlineAction} onClick={() => openEdit(address)}>Edit</button>
                {!address.is_default_shipping && (
                  <button type="button" className={styles.inlineAction} onClick={() => handleSetDefault(address.id, "is_default_shipping")}>Set Shipping</button>
                )}
                {!address.is_default_billing && (
                  <button type="button" className={styles.inlineAction} onClick={() => handleSetDefault(address.id, "is_default_billing")}>Set Billing</button>
                )}
                {confirmDeleteId === address.id ? (
                  <>
                    <button type="button" className={styles.inlineAction} onClick={() => handleDelete(address.id)}>Confirm Delete</button>
                    <button type="button" className={`${styles.inlineAction} ${styles.inlineActionMuted}`} onClick={() => setConfirmDeleteId(null)}>Cancel</button>
                  </>
                ) : (
                  <button type="button" className={`${styles.inlineAction} ${styles.inlineActionMuted}`} onClick={() => setConfirmDeleteId(address.id)}>Delete</button>
                )}
              </div>
            </article>
          ))}
        </div>
      ) : (
        !showForm && (
          <div className={styles.emptyState}>
            <p className={styles.eyebrow}>Saved Locations</p>
            <h3>Add your first delivery address.</h3>
            <p>Keep your preferred shipping and billing addresses ready for seamless checkout.</p>
            <button type="button" className={styles.primaryBtn} onClick={openNew}>Add New Address</button>
          </div>
        )
      )}
    </>
  );
}
