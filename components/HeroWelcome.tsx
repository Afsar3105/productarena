"use client";

import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

export default function HeroWelcome() {
  const [name, setName] = useState("");

  useEffect(() => {
    async function getUser() {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (user) {
        setName(
          user.user_metadata.full_name ||
            user.email?.split("@")[0] ||
            ""
        );
      }
    }

    getUser();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      const currentUser = session?.user;

      setName(
        currentUser?.user_metadata.full_name ||
          currentUser?.email?.split("@")[0] ||
          ""
      );
    });

    return () => subscription.unsubscribe();
  }, []);

  if (!name) return null;

  return (
    <div className="hero-welcome">
      <span className="hero-welcome-name">
        <span className="welcome-text">Welcome back,</span>{" "}
        <span className="welcome-user">{name}</span> 👋
      </span>
  
      <span className="hero-welcome-message">
        Ready to take on your next product challenge?
      </span>
    </div>
  );
}