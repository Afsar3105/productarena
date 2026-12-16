
import type { ReactNode } from "react";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { getAdminUser } from "../../lib/admin-auth";
import AdminSidebar from "./AdminSidebar";
import styles from "./admin-layout.module.css";

async function AdminGuard({
  children,
}: {
  children: ReactNode;
}) {
  await connection();

  const user = await getAdminUser();

  if (!user) {
    redirect("/login");
  }

  return (
    <div className={styles.shell}>
      <AdminSidebar />

      <main className={styles.main}>
        {children}
      </main>
    </div>
  );
}

export default function AdminLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <main
          style={{
            minHeight: "100vh",
            padding: "48px",
            background: "#08111f",
            color: "#ffffff",
          }}
        >
          Verifying admin access...
        </main>
      }
    >
      <AdminGuard>{children}</AdminGuard>
    </Suspense>
  );
}
