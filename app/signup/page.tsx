
"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";

import { supabase } from "../../lib/supabase";
import styles from "./signup.module.css";

export default function SignupPage() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  async function handleSignup(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setMessage("");
    setErrorMessage("");
    setLoading(true);

    try {
      const normalizedEmail = email.trim().toLowerCase();

      const { data, error } = await supabase.auth.signUp({
        email: normalizedEmail,
        password,
        options: {
          data: {
            full_name: fullName.trim(),
          },
        },
      });

      if (error) {
        const errorText = error.message.toLowerCase();

        if (
          errorText.includes("already registered") ||
          errorText.includes("already exists") ||
          errorText.includes("user already") ||
          errorText.includes("email address is already")
        ) {
          setErrorMessage(
            "Account already exists with this email."
          );
        } else {
          setErrorMessage(error.message);
        }

        return;
      }

      // Supabase may return an empty identities array
      // when the email is already registered.
      if (data.user && data.user.identities?.length === 0) {
        setErrorMessage(
          "Account already exists with this email."
        );
        return;
      }

      setMessage(
        "Account created successfully! Please check your email to confirm your account."
      );

      setFullName("");
      setEmail("");
      setPassword("");
    } catch {
      setErrorMessage(
        "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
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
          <span className={styles.sectionLabel}>JOIN THE ARENA</span>

          <h1>Start thinking like a product manager.</h1>

          <p>
            Create your account and start practicing realistic product
            interviews with AI.
          </p>
        </div>

        <form className={styles.authForm} onSubmit={handleSignup}>
          <label>
            Full name
            <input
              type="text"
              name="name"
              placeholder="Enter your name"
              autoComplete="name"
              value={fullName}
              onChange={(event) => {
                setFullName(event.target.value);
                setErrorMessage("");
                setMessage("");
              }}
              required
            />
          </label>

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
                setErrorMessage("");
                setMessage("");
              }}
              required
            />
          </label>

          <label>
            Password
            <input
              type="password"
              name="password"
              placeholder="Create a password"
              autoComplete="new-password"
              value={password}
              onChange={(event) => {
                setPassword(event.target.value);
                setErrorMessage("");
                setMessage("");
              }}
              minLength={6}
              required
            />
          </label>

          {errorMessage && (
            <p className={styles.authError} role="alert">
              {errorMessage}
            </p>
          )}

          {message && (
            <p className={styles.authSuccess} role="status">
              {message}
            </p>
          )}

          <button
            className={styles.authSubmit}
            type="submit"
            disabled={loading}
          >
            {loading ? "Creating account..." : "Create account"}
            {!loading && <span>→</span>}
          </button>
        </form>

        <p className={styles.authSwitch}>
          Already have an account?{" "}
          <Link href="/login">Log in</Link>
        </p>

        <p className={styles.authTerms}>
          By creating an account, you agree to use ProductArena responsibly.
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
