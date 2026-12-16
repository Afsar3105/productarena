
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import styles from "./users.module.css";

type AdminUser = {
  id: string;
  email: string;
  displayName: string;
  createdAt: string;
  lastSignInAt: string | null;
  interviewCount: number;
  averageScore: number;
};

export default function AdminUsersPage() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  const fetchUsers = useCallback(async () => {
    try {
      setError("");

      const response = await fetch("/api/admin/users", {
        cache: "no-store",
      });

      if (!response.ok) {
        throw new Error("Unable to load users.");
      }

      const data = await response.json();
      setUsers(data.users ?? []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const filteredUsers = useMemo(() => {
    const query = search.toLowerCase().trim();

    if (!query) return users;

    return users.filter(
      (user) =>
        user.displayName.toLowerCase().includes(query) ||
        user.email.toLowerCase().includes(query)
    );
  }, [users, search]);

  const totalInterviews = users.reduce(
    (sum, user) => sum + user.interviewCount,
    0
  );

  const activeUsers = users.filter((user) => {
    if (!user.lastSignInAt) return false;

    const daysSinceSignIn =
      (Date.now() - new Date(user.lastSignInAt).getTime()) /
      (1000 * 60 * 60 * 24);

    return daysSinceSignIn <= 7;
  }).length;

  const formatDate = (date: string | null) => {
    if (!date) return "Never";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <div>
          <Link href="/admin" className={styles.backLink}>
            ← Platform overview
          </Link>

          <div className={styles.eyebrow}>
            ADMINISTRATION / USER MANAGEMENT
          </div>

          <h1>User management</h1>

          <p>
            View registered accounts and monitor individual interview
            activity.
          </p>
        </div>

        <button
          className={styles.refreshButton}
          onClick={() => {
            setRefreshing(true);
            fetchUsers();
          }}
          disabled={loading || refreshing}
        >
          ↻ {refreshing ? "Refreshing..." : "Refresh users"}
        </button>
      </header>

      <section className={styles.statsGrid}>
        <article className={styles.statCard}>
          <span>Total users</span>
          <strong>{users.length}</strong>
          <small>Registered accounts</small>
        </article>

        <article className={styles.statCard}>
          <span>Interviews completed</span>
          <strong>{totalInterviews}</strong>
          <small>Saved interview results</small>
        </article>

        <article className={styles.statCard}>
          <span>Active users</span>
          <strong>{activeUsers}</strong>
          <small>Signed in within 7 days</small>
        </article>
      </section>

      <section className={styles.directory}>
        <div className={styles.directoryHeader}>
          <div>
            <h2>Registered users</h2>
            <p>
              {filteredUsers.length}{" "}
              {filteredUsers.length === 1 ? "account" : "accounts"} found
            </p>
          </div>

          <div className={styles.searchBox}>
            <span>⌕</span>
            <input
              type="search"
              placeholder="Search by name or email..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>
        </div>

        {loading ? (
          <div className={styles.message}>Loading users...</div>
        ) : error ? (
          <div className={styles.error}>{error}</div>
        ) : filteredUsers.length === 0 ? (
          <div className={styles.message}>
            {search ? "No matching users found." : "No registered users yet."}
          </div>
        ) : (
          <div className={styles.tableWrapper}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>User</th>
                  <th>Joined</th>
                  <th>Last sign-in</th>
                  <th>Interviews</th>
                  <th>Average score</th>
                  <th>Profile</th>
                </tr>
              </thead>

              <tbody>
                {filteredUsers.map((user) => (
                  <tr key={user.id}>
                    <td>
                      <div className={styles.userCell}>
                        <div className={styles.avatar}>
                          {user.displayName.charAt(0).toUpperCase()}
                        </div>

                        <div>
                          <strong>{user.displayName}</strong>
                          <small>{user.email}</small>
                        </div>
                      </div>
                    </td>

                    <td>{formatDate(user.createdAt)}</td>

                    <td>{formatDate(user.lastSignInAt)}</td>

                    <td>
                      <span className={styles.interviewCount}>
                        {user.interviewCount}
                      </span>
                    </td>

                    <td>
                      <span className={styles.score}>
                        {user.interviewCount > 0
                          ? `${user.averageScore}/100`
                          : "—"}
                      </span>
                    </td>

                    <td>
                      <Link
                        href={`/admin/users/${user.id}`}
                        className={styles.viewLink}
                      >
                        View profile →
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}
