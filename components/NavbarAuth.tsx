"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { supabase } from "../lib/supabase";

type UserData = {
  name: string;
  email: string;
};

export default function NavbarAuth() {
  const router = useRouter();
  const menuRef = useRef<HTMLDivElement>(null);

  const [user, setUser] = useState<UserData | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function getUser() {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (user) {
        setUser({
          name:
            user.user_metadata.full_name ||
            user.email?.split("@")[0] ||
            "ProductArena User",
          email: user.email || "",
        });
      }

      setLoading(false);
    }

    getUser();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      const currentUser = session?.user;

      if (currentUser) {
        setUser({
          name:
            currentUser.user_metadata.full_name ||
            currentUser.email?.split("@")[0] ||
            "ProductArena User",
          email: currentUser.email || "",
        });
      } else {
        setUser(null);
      }

      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        menuRef.current &&
        !menuRef.current.contains(event.target as Node)
      ) {
        setMenuOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  async function handleLogout() {
    setMenuOpen(false);

    await supabase.auth.signOut();

    router.push("/");
    router.refresh();
  }

  if (loading) {
    return <div className="nav-auth-loading" />;
  }

  if (!user) {
    return (
      <div className="nav-auth-actions">
        <Link href="/login" className="nav-login">
          Log in
        </Link>

        <Link href="/signup" className="nav-button">
          Start practicing
        </Link>
      </div>
    );
  }

  const initial = user.name.charAt(0).toUpperCase();

  return (
    <div className="user-menu-wrapper" ref={menuRef}>
      <button
        className="user-menu-trigger"
        type="button"
        onClick={() => setMenuOpen((current) => !current)}
        aria-expanded={menuOpen}
      >
        <span className="user-avatar">{initial}</span>

        <span className="user-name">{user.name}</span>

        <span className={`user-chevron ${menuOpen ? "user-chevron-open" : ""}`}>
          ▾
        </span>
      </button>

      {menuOpen && (
        <div className="user-dropdown">
          <div className="user-dropdown-info">
            <span className="user-dropdown-name">{user.name}</span>
            <span className="user-dropdown-email">{user.email}</span>
          </div>

          <div className="user-dropdown-divider" />

          <button
            type="button"
            className="logout-button"
            onClick={handleLogout}
          >
            <span>Log out</span>
            <span>→</span>
          </button>
        </div>
      )}
    </div>
  );
}