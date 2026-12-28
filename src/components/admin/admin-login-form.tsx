"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { AdminFormField, AdminInput } from "@/components/admin/admin-ui";

export function AdminLoginForm({ nextPath = "/admin" }: { nextPath?: string }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to sign in.");
        return;
      }
      router.push(nextPath);
      router.refresh();
    } catch {
      setError("Network error while signing in.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="adm-login-fields">
      {error && <div className="adm-error-banner" role="alert">{error}</div>}
      <AdminFormField label="Email" htmlFor="admin-email">
        <AdminInput
          id="admin-email"
          type="email"
          autoComplete="email"
          required
          placeholder="staff@ohiraa.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </AdminFormField>
      <AdminFormField label="Password" htmlFor="admin-password">
        <AdminInput
          id="admin-password"
          type="password"
          autoComplete="current-password"
          required
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
      </AdminFormField>
      <button type="submit" className="adm-button" disabled={busy}>
        {busy ? "Signing in…" : "Sign in to workspace"}
      </button>
    </form>
  );
}
