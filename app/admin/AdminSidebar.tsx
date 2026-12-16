
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import styles from "./admin-layout.module.css";

const navigation = [
  {
    name: "Overview",
    href: "/admin",
    icon: "◫",
  },
  {
    name: "User Management",
    href: "/admin/users",
    icon: "♙",
  },
];

export default function AdminSidebar() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    setIsOpen(false);
  }, [pathname]);

  return (
    <>
      <button
        type="button"
        className={styles.menuButton}
        onClick={() => setIsOpen(true)}
        aria-label="Open admin navigation"
      >
        <span />
        <span />
        <span />
      </button>

      {isOpen && (
        <button
          type="button"
          className={styles.overlay}
          onClick={() => setIsOpen(false)}
          aria-label="Close admin navigation"
        />
      )}

      <aside
        className={`${styles.sidebar} ${
          isOpen ? styles.sidebarOpen : ""
        }`}
      >
        <div className={styles.sidebarTop}>
          <Link
            href="/admin"
            className={styles.logo}
            onClick={() => setIsOpen(false)}
          >
            <div className={styles.logoMark}>
              <span />
              <span />
              <span />
            </div>

            <span>ProductArena</span>
          </Link>

          <div className={styles.adminBadge}>
            <span className={styles.statusDot} />
            OWNER ACCESS
          </div>

          <div className={styles.navigation}>
            <span className={styles.sectionLabel}>
              PLATFORM ADMINISTRATION
            </span>

            {navigation.map((item) => {
              const isActive =
                item.href === "/admin"
                  ? pathname === "/admin"
                  : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`${styles.navItem} ${
                    isActive ? styles.active : ""
                  }`}
                  onClick={() => setIsOpen(false)}
                  aria-current={isActive ? "page" : undefined}
                >
                  <span className={styles.navIcon}>
                    {item.icon}
                  </span>

                  <span>{item.name}</span>

                  {isActive && (
                    <span className={styles.activeIndicator} />
                  )}
                </Link>
              );
            })}
          </div>
        </div>

        <div className={styles.sidebarBottom}>
          <Link
            href="/dashboard"
            className={styles.workspaceLink}
            onClick={() => setIsOpen(false)}
          >
            <span>←</span>
            <span>Back to Workspace</span>
          </Link>

          <div className={styles.sidebarFooter}>
            <span>ProductArena</span>
            <span>Platform Administration</span>
          </div>
        </div>
      </aside>
    </>
  );
}
