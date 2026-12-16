
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import styles from "./feedback.module.css";

type CategoryScore = {
  category: string;
  score: number;
  feedback: string;
};

type InterviewFeedback = {
  overallScore: number;
  summary: string;
  strengths: string[];
  improvements: string[];
  categoryScores: CategoryScore[];
  nextSteps: string[];
};

export default function InterviewFeedbackPage() {
  const router = useRouter();

  const [feedback, setFeedback] = useState<InterviewFeedback | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      const savedFeedback = sessionStorage.getItem(
        "productarena-feedback"
      );

      if (savedFeedback) {
        setFeedback(JSON.parse(savedFeedback));
      }
    } catch (error) {
      console.error("Unable to load interview feedback:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  if (loading) {
    return (
      <main className={styles.feedbackPage}>
        <p>Loading your interview feedback...</p>
      </main>
    );
  }

  if (!feedback) {
    return (
      <main className={styles.feedbackPage}>
        <section className={styles.emptyState}>
          <h1>No interview feedback found</h1>
          <p>
            Complete an interview to view your personalized feedback.
          </p>
          <button
            type="button"
            onClick={() => router.push("/dashboard/interview")}
          >
            Back to scenarios
          </button>
        </section>
      </main>
    );
  }

  return (
    <main className={styles.feedbackPage}>
      <div className={styles.feedbackContainer}>
        <header className={styles.feedbackHeader}>
          <span className={styles.eyebrow}>PRODUCTARENA · INTERVIEW RESULTS</span>
          <h1>Interview completed</h1>
          <p>
            Here's a review of your QuickBite Product Manager interview.
          </p>
        </header>

        <section className={styles.scoreCard}>
          <div className={styles.scoreCircle}>
            <strong>{feedback.overallScore}</strong>
            <span>/ 100</span>
          </div>

          <div className={styles.scoreSummary}>
            <h2>Overall performance</h2>
            <p>{feedback.summary}</p>
          </div>
        </section>

        <section className={styles.feedbackSection}>
          <h2>Performance breakdown</h2>

          <div className={styles.categoryGrid}>
            {feedback.categoryScores.map((item) => (
              <article className={styles.categoryCard} key={item.category}>
                <div className={styles.categoryHeader}>
                  <h3>{item.category}</h3>
                  <strong>{item.score}/100</strong>
                </div>

                <div className={styles.scoreTrack}>
                  <div
                    className={styles.scoreFill}
                    style={{
                      width: `${Math.min(100, Math.max(0, item.score))}%`,
                    }}
                  />
                </div>

                <p>{item.feedback}</p>
              </article>
            ))}
          </div>
        </section>

        <div className={styles.feedbackColumns}>
          <section className={styles.feedbackSection}>
            <h2>Strengths</h2>
            <ul>
              {feedback.strengths.map((item, index) => (
                <li key={index}>{item}</li>
              ))}
            </ul>
          </section>

          <section className={styles.feedbackSection}>
            <h2>Areas to improve</h2>
            <ul>
              {feedback.improvements.map((item, index) => (
                <li key={index}>{item}</li>
              ))}
            </ul>
          </section>
        </div>

        <section className={styles.nextStepsCard}>
          <h2>Your next steps</h2>
          <ul>
            {feedback.nextSteps.map((item, index) => (
              <li key={index}>{item}</li>
            ))}
          </ul>
        </section>

        <div className={styles.feedbackActions}>
          <button
            type="button"
            className={styles.secondaryButton}
            onClick={() => router.push("/dashboard/interview")}
          >
            Back to scenarios
          </button>

          <button
            type="button"
            className={styles.primaryButton}
            onClick={() => router.push("/dashboard/interview/arena?scenario=3")}
          >
            Practice again
          </button>
        </div>
      </div>
    </main>
  );
}
