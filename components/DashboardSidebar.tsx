
"use client";

import { useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { supabase } from "../lib/supabase";

type UserData = {
  name: string;
  email: string;
  isOwner: boolean;
};

const navigation = [
  {
    name: "Home",
    href: "/dashboard",
    icon: "⌂",
  },
  {
    name: "Interview",
    href: "/dashboard/interview",
    icon: "◉",
  },
  {
    name: "Interview Prep",
    href: "/dashboard/prep",
    icon: "◇",
  },
  {
    name: "Progress",
    href: "/dashboard/progress",
    icon: "◔",
  },
];

export default function DashboardSidebar() {
  const pathname = usePathname();
  const router = useRouter();

  const [user, setUser] = useState<UserData | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [theme, setTheme] = useState<"dark" | "light">("dark");

  useEffect(() => {
    const savedTheme = localStorage.getItem(
      "productarena-dashboard-theme"
    );

    if (savedTheme === "light" || savedTheme === "dark") {
      setTheme(savedTheme);
      document.documentElement.setAttribute(
        "data-dashboard-theme",
        savedTheme
      );
    } else {
      document.documentElement.setAttribute(
        "data-dashboard-theme",
        "dark"
      );
    }

    function updateUser(currentUser: User | null) {
      if (!currentUser) {
        setUser(null);
        return;
      }

      setUser({
        name:
          currentUser.user_metadata?.full_name ||
          currentUser.email?.split("@")[0] ||
          "User",
        email: currentUser.email || "",
        isOwner: currentUser.app_metadata?.["role"] === "owner",
      });
    }

    async function getUser() {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      updateUser(user);
    }

    getUser();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      updateUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  const toggleTheme = () => {
    const newTheme = theme === "dark" ? "light" : "dark";

    setTheme(newTheme);

    localStorage.setItem(
      "productarena-dashboard-theme",
      newTheme
    );

    document.documentElement.setAttribute(
      "data-dashboard-theme",
      newTheme
    );
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/");
    router.refresh();
  };

  return (
    <>
      <button
        type="button"
        className="dashboard-menu-button"
        onClick={() => setIsOpen(true)}
        aria-label="Open dashboard menu"
      >
        <span />
        <span />
        <span />
      </button>

      {isOpen && (
        <button
          type="button"
          className="dashboard-overlay"
          onClick={() => setIsOpen(false)}
          aria-label="Close dashboard menu"
        />
      )}

      <aside
        className={`dashboard-sidebar ${
          isOpen ? "sidebar-open" : ""
        }`}
      >
        <div className="sidebar-top">
          <Link
            href="/dashboard"
            className="dashboard-logo"
            onClick={() => setIsOpen(false)}
          >
            <div className="dashboard-logo-mark">
              <span />
              <span />
              <span />
            </div>

            <span>ProductArena</span>
          </Link>

          <button
            type="button"
            className="sidebar-close-button"
            onClick={() => setIsOpen(false)}
            aria-label="Close dashboard menu"
          >
            ×
          </button>

          <nav className="dashboard-nav">
            <span className="nav-section-label">
              WORKSPACE
            </span>

            {navigation.map((item) => {
              const isActive =
                item.href === "/dashboard"
                  ? pathname === "/dashboard"
                  : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className={`dashboard-nav-item ${
                    isActive ? "active" : ""
                  }`}
                  onClick={() => setIsOpen(false)}
                >
                  <span className="nav-icon">
                    {item.icon}
                  </span>

                  <span>{item.name}</span>
                </Link>
              );
            })}

            {user?.isOwner && (
              <>
                <span className="nav-section-label">
                  ADMINISTRATION
                </span>

                <Link
                  href="/admin"
                  className={`dashboard-nav-item ${
                    pathname.startsWith("/admin")
                      ? "active"
                      : ""
                  }`}
                  onClick={() => setIsOpen(false)}
                >
                  <span className="nav-icon">▣</span>
                  <span>Admin Dashboard</span>
                </Link>
              </>
            )}
          </nav>
        </div>

        <div className="sidebar-bottom">
          <div className="theme-switch">
            <button
              type="button"
              className={
                theme === "light" ? "active-theme" : ""
              }
              onClick={() =>
                theme !== "light" && toggleTheme()
              }
              aria-label="Switch to light mode"
            >
              ☀
            </button>

            <button
              type="button"
              className={
                theme === "dark" ? "active-theme" : ""
              }
              onClick={() =>
                theme !== "dark" && toggleTheme()
              }
              aria-label="Switch to dark mode"
            >
              ☾
            </button>
          </div>

          {user && (
            <div className="dashboard-user">
              <div className="user-avatar">
                {user.name.charAt(0).toUpperCase()}
              </div>

              <div className="user-details">
                <span className="user-name">
                  {user.name}
                </span>

                <span className="user-email">
                  {user.email}
                </span>
              </div>
            </div>
          )}

          <button
            type="button"
            className="logout-button"
            onClick={handleLogout}
          >
            <span>↪</span>
            Logout
          </button>
        </div>
      </aside>
    </>
  );
}
