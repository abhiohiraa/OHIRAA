"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { type FormEvent, useState } from "react";
import { getSafeNextPath } from "@/lib/supabase/config";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import styles from "./account.module.css";

function PasswordInput({
  id,
  name,
  autoComplete,
  value,
  onChange,
  required = true,
  placeholder,
}: {
  id: string;
  name: string;
  autoComplete: string;
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
  placeholder?: string;
}) {
  const [visible, setVisible] = useState(false);

  return (
    <div className={styles.passwordField}>
      <input
        id={id}
        name={name}
        type={visible ? "text" : "password"}
        autoComplete={autoComplete}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        required={required}
        placeholder={placeholder}
      />
      <button
        type="button"
        className={styles.passwordToggle}
        onClick={() => setVisible((prev) => !prev)}
        aria-label={visible ? "Hide password" : "Show password"}
      >
        {visible ? (
          <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
            <path d="M3 3l18 18M10.6 10.6a2 2 0 0 0 2.8 2.8" />
            <path d="M9.9 5.2A10.7 10.7 0 0 1 12 5c6.5 0 10 7 10 7a17.7 17.7 0 0 1-3.1 4.1M6.3 6.3A17.8 17.8 0 0 0 2 12s3.5 7 10 7c1.6 0 3-.4 4.3-1" />
          </svg>
        ) : (
          <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
            <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" />
            <circle cx="12" cy="12" r="3" />
          </svg>
        )}
      </button>
    </div>
  );
}

export function LoginForm({
  isConfigured,
  nextPath = "/account",
  initialError,
}: {
  isConfigured: boolean;
  nextPath?: string;
  initialError?: string;
}) {
  const router = useRouter();
  const safeNext = getSafeNextPath(nextPath, "/account");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(
    initialError === "verification_failed"
      ? "The verification or recovery link could not be confirmed. Please request a new link."
      : initialError
        ? "We could not complete sign-in. Please try again."
        : "",
  );

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError("");
    if (!isConfigured) {
      setError("Account sign-in is temporarily unavailable. Please try again later.");
      return;
    }

    setLoading(true);
    try {
      const supabase = createSupabaseBrowserClient();
      if (!supabase) {
        setError("Authentication service is currently unavailable.");
        return;
      }
      const { error: authError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (authError) {
        setError("Invalid email address or password. Please try again.");
        return;
      }
      router.push(safeNext);
      router.refresh();
    } catch {
      setError("Unable to sign in right now. Please try again shortly.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <p className={styles.eyebrow}>Welcome Back</p>
      <h1 className={styles.pageTitle}>Sign In</h1>
      <p className={styles.pageLead}>
        Access your OHIRAA orders, saved jewellery, addresses and certificates.
      </p>

      <form className={styles.authForm} onSubmit={handleSubmit}>
        {error && <p className={styles.errorNotice} role="alert">{error}</p>}

        <div className={styles.field}>
          <label htmlFor="login-email">Email Address</label>
          <input
            id="login-email"
            name="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@example.com"
          />
        </div>

        <div className={styles.field}>
          <label htmlFor="login-password">Password</label>
          <PasswordInput
            id="login-password"
            name="password"
            autoComplete="current-password"
            value={password}
            onChange={setPassword}
            placeholder="Enter your password"
          />
        </div>

        <div className={styles.authMetaRow}>
          <Link href="/account/forgot-password">Forgot password?</Link>
        </div>

        <button className={styles.primaryBtn} type="submit" disabled={loading}>
          {loading ? "Signing in..." : "Sign In"}
        </button>
      </form>

      <div className={styles.authDivider} />
      <p className={styles.authSwitch}>
        New to OHIRAA?{" "}
        <Link href={`/account/register${safeNext !== "/account" ? `?next=${encodeURIComponent(safeNext)}` : ""}`}>
          Create an account
        </Link>
      </p>
    </>
  );
}

export function RegisterForm({
  isConfigured,
  nextPath = "/account",
}: {
  isConfigured: boolean;
  nextPath?: string;
}) {
  const safeNext = getSafeNextPath(nextPath, "/account");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [marketingConsent, setMarketingConsent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (password.length < 8) {
      setError("Password must be at least 8 characters long.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    if (!acceptedTerms) {
      setError("Please accept the Terms of Use and Privacy Policy to continue.");
      return;
    }
    if (!isConfigured) {
      setError("Account registration is temporarily unavailable. Please try again later.");
      return;
    }

    setLoading(true);
    try {
      const supabase = createSupabaseBrowserClient();
      if (!supabase) {
        setError("Registration service is currently unavailable.");
        return;
      }
      const redirectTo = `${window.location.origin}/auth/callback?next=${encodeURIComponent(safeNext)}`;
      const { error: authError } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          emailRedirectTo: redirectTo,
          data: {
            first_name: firstName.trim(),
            last_name: lastName.trim(),
            phone: phone.trim(),
            marketing_consent: marketingConsent,
          },
        },
      });
      if (authError) {
        setError(authError.message || "Could not create your account. Please verify your details.");
        return;
      }
      setSuccess("Please check your email inbox to verify your account before signing in.");
    } catch {
      setError("Unable to create your account right now. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <p className={styles.eyebrow}>Create Account</p>
      <h1 className={styles.pageTitle}>Join OHIRAA</h1>
      <p className={styles.pageLead}>
        Create your personal account for seamless order tracking, saved jewellery and care services.
      </p>

      <form className={styles.authForm} onSubmit={handleSubmit}>
        {error && <p className={styles.errorNotice} role="alert">{error}</p>}
        {success && <p className={styles.successNotice} role="status">{success}</p>}

        <div className={styles.formGrid}>
          <div className={styles.field}>
            <label htmlFor="reg-first">First Name</label>
            <input id="reg-first" type="text" autoComplete="given-name" required value={firstName} onChange={(e) => setFirstName(e.target.value)} />
          </div>
          <div className={styles.field}>
            <label htmlFor="reg-last">Last Name</label>
            <input id="reg-last" type="text" autoComplete="family-name" required value={lastName} onChange={(e) => setLastName(e.target.value)} />
          </div>
        </div>

        <div className={styles.field}>
          <label htmlFor="reg-email">Email Address</label>
          <input id="reg-email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
        </div>

        <div className={styles.field}>
          <label htmlFor="reg-phone">Phone Number (Optional)</label>
          <input id="reg-phone" type="tel" autoComplete="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+91 ..." />
        </div>

        <div className={styles.field}>
          <label htmlFor="reg-password">Password</label>
          <PasswordInput id="reg-password" name="password" autoComplete="new-password" value={password} onChange={setPassword} placeholder="At least 8 characters" />
        </div>

        <div className={styles.field}>
          <label htmlFor="reg-confirm">Confirm Password</label>
          <PasswordInput id="reg-confirm" name="confirmPassword" autoComplete="new-password" value={confirmPassword} onChange={setConfirmPassword} placeholder="Re-enter your password" />
        </div>

        <label className={styles.checkboxRow}>
          <input type="checkbox" checked={acceptedTerms} onChange={(e) => setAcceptedTerms(e.target.checked)} required />
          <span>
            I agree to the <Link href="/policies#terms-of-use">Terms of Use</Link> and acknowledge the{" "}
            <Link href="/policies#privacy-policy">Privacy Policy</Link>.
          </span>
        </label>

        <label className={styles.checkboxRow}>
          <input type="checkbox" checked={marketingConsent} onChange={(e) => setMarketingConsent(e.target.checked)} />
          <span>I would like to receive private collection previews and updates from OHIRAA (optional).</span>
        </label>

        <button className={styles.primaryBtn} type="submit" disabled={loading}>
          {loading ? "Creating account..." : "Create Account"}
        </button>
      </form>

      <p className={styles.authSwitch}>
        Already have an account? <Link href="/account/login">Sign in</Link>
      </p>
    </>
  );
}

export function ForgotPasswordForm({ isConfigured }: { isConfigured: boolean }) {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!isConfigured) {
      setError("Password recovery is temporarily unavailable. Please try again later.");
      return;
    }

    setLoading(true);
    try {
      const supabase = createSupabaseBrowserClient();
      if (!supabase) {
        setError("Authentication service is currently unavailable.");
        return;
      }
      const redirectTo = `${window.location.origin}/auth/callback?next=/account/reset-password`;
      const { error: authError } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo,
      });
      if (authError) {
        setError("We could not send a recovery link right now. Please try again.");
        return;
      }
      setSuccess("If an account exists for that email, a password reset link has been sent.");
    } catch {
      setError("Unable to process your request right now.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <p className={styles.eyebrow}>Account Recovery</p>
      <h1 className={styles.pageTitle}>Forgot Password</h1>
      <p className={styles.pageLead}>Enter your email address and we will send you a secure password reset link.</p>

      <form className={styles.authForm} onSubmit={handleSubmit}>
        {error && <p className={styles.errorNotice} role="alert">{error}</p>}
        {success && <p className={styles.successNotice} role="status">{success}</p>}

        <div className={styles.field}>
          <label htmlFor="forgot-email">Email Address</label>
          <input id="forgot-email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
        </div>

        <button className={styles.primaryBtn} type="submit" disabled={loading}>
          {loading ? "Sending link..." : "Send Reset Link"}
        </button>
      </form>

      <p className={styles.authSwitch}>
        Remembered your password? <Link href="/account/login">Back to Sign In</Link>
      </p>
    </>
  );
}

export function ResetPasswordForm({ isConfigured }: { isConfigured: boolean }) {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (password.length < 8) {
      setError("Password must be at least 8 characters long.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    if (!isConfigured) {
      setError("Password reset is temporarily unavailable. Please try again later.");
      return;
    }

    setLoading(true);
    try {
      const supabase = createSupabaseBrowserClient();
      if (!supabase) {
        setError("Authentication service is currently unavailable.");
        return;
      }
      const { error: authError } = await supabase.auth.updateUser({ password });
      if (authError) {
        setError("Could not update your password. Please request a fresh reset link.");
        return;
      }
      setSuccess("Your password has been updated.");
      setTimeout(() => router.push("/account"), 1200);
    } catch {
      setError("Unable to update your password right now.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <p className={styles.eyebrow}>Security</p>
      <h1 className={styles.pageTitle}>Reset Password</h1>
      <p className={styles.pageLead}>Choose a strong new password for your OHIRAA account.</p>

      <form className={styles.authForm} onSubmit={handleSubmit}>
        {error && <p className={styles.errorNotice} role="alert">{error}</p>}
        {success && <p className={styles.successNotice} role="status">{success}</p>}

        <div className={styles.field}>
          <label htmlFor="reset-password">New Password</label>
          <PasswordInput id="reset-password" name="password" autoComplete="new-password" value={password} onChange={setPassword} placeholder="At least 8 characters" />
        </div>

        <div className={styles.field}>
          <label htmlFor="reset-confirm">Confirm New Password</label>
          <PasswordInput id="reset-confirm" name="confirmPassword" autoComplete="new-password" value={confirmPassword} onChange={setConfirmPassword} placeholder="Re-enter your new password" />
        </div>

        <button className={styles.primaryBtn} type="submit" disabled={loading}>
          {loading ? "Updating..." : "Update Password"}
        </button>
      </form>
    </>
  );
}
