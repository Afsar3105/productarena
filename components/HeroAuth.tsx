"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import { supabase } from "../lib/supabase";

export default function HeroAuth() {
  const [user, setUser] = useState<boolean | null>(null);

  useEffect(() => {
    async function getUser() {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      setUser(Boolean(user));
    }

    getUser();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(Boolean(session?.user));
    });

    return () => subscription.unsubscribe();
  }, []);

  // Avoid showing the wrong button while authentication is loading.
  if (user === null) {
    return null;
  }

  if (user) {
    return (
      <Link href="/dashboard" className="primary-button">
        Explore the arena
        <span>→</span>
      </Link>
    );
  }

  return (
    <Link href="/signup" className="primary-button">
      Start practicing
      <span>→</span>
    </Link>
  );
}