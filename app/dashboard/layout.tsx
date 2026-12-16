import type { ReactNode } from "react";
import DashboardSidebar from "../../components/DashboardSidebar";
import "./dashboard.css";

export default function DashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <div className="productarena-dashboard">
      <div className="dashboard-layout">
        <DashboardSidebar />

        <main className="dashboard-main">{children}</main>
      </div>
    </div>
  );
}
