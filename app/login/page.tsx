
"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";

import { supabase } from "../../lib/supabase";
import styles from "./login.module.css";

type Notice = {
  type: "success" | "error";
  message: string;
};

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [resetLoading, setResetLoading] = useState(false);
  const [notice, setNotice] = useState<Notice | null>(null);

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setNotice(null);
    setLoading(true);

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) {
        setNotice({
          type: "error",
          message: error.message,
        });
        return;
      }

      router.push("/");
    } catch {
      setNotice({
        type: "error",
        message: "Something went wrong. Please try again.",
      });
    } finally {
      setLoading(false);
    }
  }

  async function handleForgotPassword() {
    setNotice(null);

    const trimmedEmail = email.trim();

    if (!trimmedEmail) {
      setNotice({
        type: "error",
        message: "Please enter your email address first.",
      });
      return;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(trimmedEmail)) {
      setNotice({
        type: "error",
        message: "Please enter a valid email address.",
      });
      return;
    }

    setResetLoading(true);

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(
        trimmedEmail,
        {
          redirectTo: `${window.location.origin}/reset-password`,
        }
      );

      if (error) {
        setNotice({
          type: "error",
          message: error.message,
        });
        return;
      }

      setNotice({
        type: "success",
        message:
          "If an account exists for this email, you will receive a password reset link shortly. Please check your inbox.",
      });
    } catch {
      setNotice({
        type: "error",
        message: "Unable to send the reset link. Please try again.",
      });
    } finally {
      setResetLoading(false);
    }
  }

  return (
    <main className={styles.authPage}>
      <Link href="/" className={styles.authBrand}>
        <div className={styles.logoMark}>
          <span />
          <span />
          <span />
        </div>

        <span>ProductArena</span>
      </Link>

      <motion.section
        className={styles.authCard}
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <div className={styles.authHeading}>
          <span className={styles.sectionLabel}>WELCOME BACK</span>

          <h1>Ready for your next challenge?</h1>

          <p>
            Continue practicing your product thinking and build stronger
            interview skills.
          </p>
        </div>

        <form className={styles.authForm} onSubmit={handleLogin}>
          <label>
            Email address
            <input
              type="email"
              name="email"
              placeholder="you@example.com"
              autoComplete="email"
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);
                setNotice(null);
              }}
              required
            />
          </label>

          <label>
            Password
            <input
              type="password"
              name="password"
              placeholder="Enter your password"
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />
          </label>

          <div className={styles.authFormOptions}>
            <label className={styles.rememberOption}>
              <input type="checkbox" />
              <span>Remember me</span>
            </label>

            <button
              type="button"
              className={styles.forgotPassword}
              onClick={handleForgotPassword}
              disabled={resetLoading || loading}
            >
              {resetLoading ? "Sending link..." : "Forgot password?"}
            </button>
          </div>

          {notice && (
            <div
              className={`${styles.authNotice} ${
                notice.type === "success"
                  ? styles.authNoticeSuccess
                  : styles.authNoticeError
              }`}
              role="status"
            >
              {notice.message}
            </div>
          )}

          <button
            className={styles.authSubmit}
            type="submit"
            disabled={loading || resetLoading}
          >
            {loading ? "Logging in..." : "Log in"}
            {!loading && <span>→</span>}
          </button>
        </form>

        <p className={styles.authSwitch}>
          New to ProductArena?{" "}
          <Link href="/signup">Create an account</Link>
        </p>
      </motion.section>

      <div
        className={`${styles.backgroundGlow} ${styles.backgroundGlowOne}`}
      />

      <div
        className={`${styles.backgroundGlow} ${styles.backgroundGlowTwo}`}
      />
    </main>
  );
}
