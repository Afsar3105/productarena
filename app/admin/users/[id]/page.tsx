
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import styles from "./profile.module.css";

type CategoryScore = {
  category: string;
  score: number;
  feedback?: string;
};

type InterviewFeedback = {
  summary?: string;
  strengths?: string[];
  improvements?: string[];
  nextSteps?: string[];
  overallScore?: number;
  categoryScores?: CategoryScore[];
};

type Interview = {
  id: string;
  scenario_id: number;
  scenario_title: string;
  overall_score: number;
  feedback: InterviewFeedback | null;
  created_at: string;
};

type UserProfile = {
  id: string;
  email: string;
  displayName: string;
  createdAt: string;
  lastSignInAt: string | null;
};

type ProfileData = {
  user: UserProfile;
  statistics: {
    interviewCount: number;
    averageScore: number;
  };
  interviews: Interview[];
};

export default function AdminUserProfilePage() {
  const params = useParams<{ id: string }>();
  const userId = params.id;

  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedInterview, setSelectedInterview] =
    useState<string | null>(null);

  const fetchProfile = useCallback(async () => {
    try {
      setError("");

      const response = await fetch(
        `/api/admin/users/${userId}`,
        { cache: "no-store" }
      );

      if (!response.ok) {
        throw new Error("Unable to load this user's profile.");
      }

      const data: ProfileData = await response.json();

      setProfile(data);

      if (data.interviews.length > 0) {
        setSelectedInterview(data.interviews[0].id);
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  const formatDate = (date: string | null) => {
    if (!date) return "Never";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  };

  const selected = profile?.interviews.find(
    (interview) => interview.id === selectedInterview
  );

  if (loading) {
    return (
      <main className={styles.page}>
        <div className={styles.message}>Loading user profile...</div>
      </main>
    );
  }

  if (error || !profile) {
    return (
      <main className={styles.page}>
        <Link href="/admin/users" className={styles.backLink}>
          ← Back to users
        </Link>
        <div className={styles.error}>
          {error || "User profile not found."}
        </div>
      </main>
    );
  }

  const { user, statistics, interviews } = profile;

  return (
    <main className={styles.page}>
      <Link href="/admin/users" className={styles.backLink}>
        ← Back to user management
      </Link>

      <div className={styles.eyebrow}>
        ADMINISTRATION / USER PROFILE
      </div>

      <section className={styles.profileHeader}>
        <div className={styles.identity}>
          <div className={styles.avatar}>
            {user.displayName.charAt(0).toUpperCase()}
          </div>

          <div>
            <h1>{user.displayName}</h1>
            <p>{user.email}</p>
            <span className={styles.accountId}>
              Account ID: {user.id}
            </span>
          </div>
        </div>

        <div className={styles.accountStatus}>
          <span className={styles.statusDot} />
          Registered account
        </div>
      </section>

      <section className={styles.accountInfo}>
        <div>
          <span>Account created</span>
          <strong>{formatDate(user.createdAt)}</strong>
        </div>

        <div>
          <span>Last sign-in</span>
          <strong>{formatDate(user.lastSignInAt)}</strong>
        </div>
      </section>

      <div className={styles.sectionHeading}>
        <div>
          <h2>Performance overview</h2>
          <p>Interview performance across completed sessions.</p>
        </div>
      </div>

      <section className={styles.statsGrid}>
        <article className={styles.statCard}>
          <span>Interviews completed</span>
          <strong>{statistics.interviewCount}</strong>
          <small>Total saved sessions</small>
        </article>

        <article className={styles.statCard}>
          <span>Average score</span>
          <strong>{statistics.averageScore}<small>/100</small></strong>
          <small>Across scored interviews</small>
        </article>

        <article className={styles.statCard}>
          <span>Latest score</span>
          <strong>
            {interviews.length > 0
              ? interviews[0].overall_score
              : "—"}
            {interviews.length > 0 && <small>/100</small>}
          </strong>
          <small>Most recent interview</small>
        </article>
      </section>

      <section className={styles.historySection}>
        <div className={styles.sectionHeading}>
          <div>
            <h2>Interview history</h2>
            <p>Select an interview to inspect its AI evaluation.</p>
          </div>
        </div>

        {interviews.length === 0 ? (
          <div className={styles.emptyState}>
            This user has not completed any interviews yet.
          </div>
        ) : (
          <div className={styles.historyLayout}>
            <div className={styles.interviewList}>
              {interviews.map((interview, index) => (
                <button
                  key={interview.id}
                  className={`${styles.interviewItem} ${
                    selectedInterview === interview.id
                      ? styles.selectedInterview
                      : ""
                  }`}
                  onClick={() => setSelectedInterview(interview.id)}
                >
                  <div className={styles.interviewTop}>
                    <span>Interview {interviews.length - index}</span>
                    <strong>{interview.overall_score}/100</strong>
                  </div>

                  <h3>{interview.scenario_title}</h3>

                  <small>{formatDate(interview.created_at)}</small>
                </button>
              ))}
            </div>

            <div className={styles.feedbackPanel}>
              {selected && (
                <>
                  <div className={styles.feedbackHeader}>
                    <div>
                      <span>INTERVIEW EVALUATION</span>
                      <h2>{selected.scenario_title}</h2>
                    </div>

                    <div className={styles.scoreCircle}>
                      {selected.overall_score}
                      <small>/100</small>
                    </div>
                  </div>

                  <div className={styles.feedbackBlock}>
                    <h3>AI feedback summary</h3>
                    <p>
                      {selected.feedback?.summary ||
                        "No summary available for this interview."}
                    </p>
                  </div>

                  <div className={styles.feedbackGrid}>
                    <div className={styles.feedbackBlock}>
                      <h3>Strengths</h3>

                      {selected.feedback?.strengths?.length ? (
                        <ul className={styles.strengthList}>
                          {selected.feedback.strengths.map(
                            (item, index) => (
                              <li key={index}>{item}</li>
                            )
                          )}
                        </ul>
                      ) : (
                        <p>No strengths recorded.</p>
                      )}
                    </div>

                    <div className={styles.feedbackBlock}>
                      <h3>Areas to improve</h3>

                      {selected.feedback?.improvements?.length ? (
                        <ul className={styles.improvementList}>
                          {selected.feedback.improvements.map(
                            (item, index) => (
                              <li key={index}>{item}</li>
                            )
                          )}
                        </ul>
                      ) : (
                        <p>No improvements recorded.</p>
                      )}
                    </div>
                  </div>

                  <div className={styles.feedbackBlock}>
                    <h3>Recommended next steps</h3>

                    {selected.feedback?.nextSteps?.length ? (
                      <ul className={styles.nextStepsList}>
                        {selected.feedback.nextSteps.map(
                          (item, index) => (
                            <li key={index}>{item}</li>
                          )
                        )}
                      </ul>
                    ) : (
                      <p>No next steps recorded.</p>
                    )}
                  </div>

                  <div className={styles.feedbackBlock}>
                    <h3>Category score breakdown</h3>

                    {selected.feedback?.categoryScores?.length ? (
                      <div className={styles.categoryList}>
                        {selected.feedback.categoryScores.map(
                          (category, index) => (
                            <div
                              className={styles.categoryItem}
                              key={index}
                            >
                              <div className={styles.categoryTop}>
                                <strong>{category.category}</strong>
                                <span>{category.score}/100</span>
                              </div>

                              <div className={styles.progressTrack}>
                                <div
                                  className={styles.progressFill}
                                  style={{
                                    width: `${Math.min(
                                      100,
                                      Math.max(0, category.score)
                                    )}%`,
                                  }}
                                />
                              </div>

                              {category.feedback && (
                                <p>{category.feedback}</p>
                              )}
                            </div>
                          )
                        )}
                      </div>
                    ) : (
                      <p>No category scores recorded.</p>
                    )}
                  </div>
                </>
              )}
            </div>
          </div>
        )}
      </section>
    </main>
  );
}
