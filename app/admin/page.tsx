
"use client";

import { useCallback, useEffect, useState } from "react";
import styles from "./admin.module.css";

type OverviewData = {
  totalUsers: number;
  totalInterviews: number;
  activeUsers: number;
  averageScore: number;
};

const initialData: OverviewData = {
  totalUsers: 0,
  totalInterviews: 0,
  activeUsers: 0,
  averageScore: 0,
};

export default function AdminPage() {
  const [overview, setOverview] = useState<OverviewData>(initialData);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchOverview = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/admin/overview", {
        method: "GET",
        cache: "no-store",
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.error || "Unable to load admin overview."
        );
      }

      setOverview(result);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOverview();
  }, [fetchOverview]);

  const metrics = [
    {
      label: "Total users",
      value: overview.totalUsers,
      icon: "👥",
      color: "blue",
      footer: "Registered accounts",
    },
    {
      label: "Interviews completed",
      value: overview.totalInterviews,
      icon: "🎯",
      color: "purple",
      footer: "Saved interview results",
    },
    {
      label: "Active users",
      value: overview.activeUsers,
      icon: "⚡",
      color: "green",
      footer: "Interview activity in last 7 days",
    },
    {
      label: "Average score",
      value: `${overview.averageScore}/100`,
      icon: "📊",
      color: "orange",
      footer: "Across scored interviews",
    },
  ];

  return (
    <main className={styles.dashboard}>
      <div className={styles.container}>
        <header className={styles.topbar}>
          <div className={styles.brand}>
            <div className={styles.brandIcon}>P</div>

            <div>
              <div className={styles.brandName}>
                ProductArena
              </div>
              <div className={styles.brandSubtitle}>
                Platform Administration
              </div>
            </div>
          </div>

          <div className={styles.ownerBadge}>
            OWNER ACCESS
          </div>
        </header>

        <section className={styles.heading}>
          <div className={styles.eyebrow}>
            ADMINISTRATION / OVERVIEW
          </div>

          <h1 className={styles.title}>
            Platform overview
          </h1>

          <p className={styles.subtitle}>
            Monitor users, interview activity and platform performance
            from one place.
          </p>
        </section>

        <section>
          <div className={styles.sectionHeader}>
            <div>
              <h2 className={styles.sectionTitle}>
                Key metrics
              </h2>
              <p className={styles.sectionDescription}>
                Live data from your ProductArena database.
              </p>
            </div>

            <button
              className={styles.refreshButton}
              onClick={fetchOverview}
              disabled={loading}
            >
              {loading ? "Refreshing..." : "↻ Refresh data"}
            </button>
          </div>

          {error && (
            <div className={styles.error}>
              {error}
            </div>
          )}

          {loading && (
            <div className={styles.loading}>
              Loading platform metrics...
            </div>
          )}

          <div className={styles.metricsGrid}>
            {metrics.map((metric) => (
              <article
                key={metric.label}
                className={styles.metricCard}
              >
                <div className={styles.metricTop}>
                  <span className={styles.metricLabel}>
                    {metric.label}
                  </span>

                  <span
                    className={`${styles.metricIcon} ${
                      styles[metric.color as keyof typeof styles]
                    }`}
                  >
                    {metric.icon}
                  </span>
                </div>

                <div className={styles.metricValue}>
                  {loading ? "—" : metric.value}
                </div>

                <div className={styles.metricFooter}>
                  {metric.footer}
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className={styles.contentGrid}>
          <article className={styles.panel}>
            <h2 className={styles.panelTitle}>
              Platform status
            </h2>

            <p className={styles.panelSubtitle}>
              Current overview API connection.
            </p>

            <div className={styles.overviewStatus}>
              <span className={styles.statusDot} />
              {error
                ? "Unable to retrieve platform metrics"
                : loading
                  ? "Connecting to Supabase..."
                  : "Supabase overview API connected"}
            </div>
          </article>

          <article className={styles.panel}>
            <h2 className={styles.panelTitle}>
              Overview details
            </h2>

            <p className={styles.panelSubtitle}>
              Metric definitions and reporting.
            </p>

            <div className={styles.infoList}>
              <div className={styles.infoRow}>
                <span>Active user window</span>
                <span className={styles.infoValue}>7 days</span>
              </div>

              <div className={styles.infoRow}>
                <span>Interview source</span>
                <span className={styles.infoValue}>
                  interview_results
                </span>
              </div>

              <div className={styles.infoRow}>
                <span>Data access</span>
                <span className={styles.infoValue}>
                  Owner protected
                </span>
              </div>
            </div>
          </article>
        </section>

        <footer className={styles.footer}>
          ProductArena Administration · Secure owner dashboard
        </footer>
      </div>
    </main>
  );
}
