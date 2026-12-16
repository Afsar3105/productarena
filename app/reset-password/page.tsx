
"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "../../lib/supabase";
import styles from "./reset-password.module.css";

export default function ResetPasswordPage() {
  const router = useRouter();

  const [checkingSession, setCheckingSession] = useState(true);
  const [validSession, setValidSession] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    async function checkRecoverySession() {
      const { data, error } = await supabase.auth.getSession();

      if (error || !data.session) {
        setValidSession(false);
      } else {
        setValidSession(true);
      }

      setCheckingSession(false);
    }

    checkRecoverySession();
  }, []);

  async function handlePasswordReset(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setMessage("");

    if (newPassword.length < 8) {
      setError("Your password must contain at least 8 characters.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("Your passwords do not match.");
      return;
    }

    setSaving(true);

    const { error: updateError } = await supabase.auth.updateUser({
      password: newPassword,
    });

    setSaving(false);

    if (updateError) {
      setError(updateError.message);
      return;
    }

    setMessage("Your password has been reset successfully. You can now sign in with your new password.");
    setNewPassword("");
    setConfirmPassword("");

    await supabase.auth.signOut();
  }

  return (
    <main className={styles.page}>
      <section className={styles.card}>
        <div className={styles.brandMark}>P</div>

        <span className={styles.eyebrow}>PRODUCTARENA · ACCOUNT SECURITY</span>
        <h1>Reset your password</h1>
        <p className={styles.description}>
          Create a new password for your ProductArena account.
        </p>

        {checkingSession ? (
          <p className={styles.status}>Verifying your recovery link...</p>
        ) : !validSession ? (
          <div className={styles.messageError}>
            This password reset link is invalid or has expired. Please request
            a new recovery email from Account Settings.
          </div>
        ) : message ? (
          <div className={styles.messageSuccess}>
            {message}
            <button
              type="button"
              className={styles.submitButton}
              onClick={() => router.push("/login")}
            >
              Go to sign in
            </button>
          </div>
        ) : (
          <form onSubmit={handlePasswordReset} className={styles.form}>
            {error && <div className={styles.messageError}>{error}</div>}

            <label className={styles.field}>
              <span>New password</span>
              <input
                type="password"
                value={newPassword}
                onChange={(event) => setNewPassword(event.target.value)}
                placeholder="At least 8 characters"
                autoComplete="new-password"
                minLength={8}
                required
              />
            </label>

            <label className={styles.field}>
              <span>Confirm new password</span>
              <input
                type="password"
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                placeholder="Enter your new password again"
                autoComplete="new-password"
                minLength={8}
                required
              />
            </label>

            <button
              type="submit"
              className={styles.submitButton}
              disabled={saving}
            >
              {saving ? "Updating password..." : "Reset password"}
            </button>
          </form>
        )}
      </section>
    </main>
  );
}
