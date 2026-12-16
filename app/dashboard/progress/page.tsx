"use client";

import { useEffect, useState } from "react";
import { supabase } from "../../../lib/supabase";
import styles from "./progress.module.css";

type CategoryScore = {
  category: string;
  score: number;
  feedback: string;
};

type InterviewFeedback = {
  overallScore?: number;
  summary?: string;
  strengths?: string[];
  improvements?: string[];
  categoryScores?: CategoryScore[];
  nextSteps?: string[];
};

type InterviewResult = {
  id: string;
  scenario_id: number;
  scenario_title: string;
  overall_score: number;
  feedback: InterviewFeedback;
  created_at: string;
};

type SkillSummary = {
  category: string;
  average: number;
  count: number;
};

export default function ProgressPage() {
  const [results, setResults] = useState<InterviewResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [expandedResultId, setExpandedResultId] = useState<string | null>(null);

  useEffect(() => {
    async function loadResults() {
      setLoading(true);
      setError("");

      try {
        const {
          data: { user },
          error: userError,
        } = await supabase.auth.getUser();

        if (userError) throw userError;

        if (!user) {
          setError("Please log in to view your interview history.");
          return;
        }

        const { data, error: resultsError } = await supabase
          .from("interview_results")
          .select(
            "id, scenario_id, scenario_title, overall_score, feedback, created_at"
          )
          .eq("user_id", user.id)
          .order("created_at", { ascending: false });

        if (resultsError) throw resultsError;

        setResults((data ?? []) as InterviewResult[]);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load your interview history."
        );
      } finally {
        setLoading(false);
      }
    }

    loadResults();
  }, []);

  const averageScore =
    results.length > 0
      ? Math.round(
          results.reduce((total, result) => total + result.overall_score, 0) /
            results.length
        )
      : 0;

  // Reverse the newest-first history so the chart reads left to right.
  const trendResults = [...results].reverse();

  const skillSummaries: SkillSummary[] = (() => {
    const totals = new Map<string, { total: number; count: number }>();

    results.forEach((result) => {
      const categoryScores = result.feedback?.categoryScores;

      if (!Array.isArray(categoryScores)) return;

      categoryScores.forEach((item) => {
        if (
          !item.category ||
          typeof item.score !== "number" ||
          !Number.isFinite(item.score)
        ) {
          return;
        }

        const current = totals.get(item.category) ?? {
          total: 0,
          count: 0,
        };

        current.total += item.score;
        current.count += 1;
        totals.set(item.category, current);
      });
    });

    return Array.from(totals.entries())
      .map(([category, value]) => ({
        category,
        average: Math.round(value.total / value.count),
        count: value.count,
      }))
      .sort((a, b) => b.average - a.average);
  })();

  const strongestSkill = skillSummaries[0];
  const weakestSkill = skillSummaries[skillSummaries.length - 1];

  function toggleFeedback(resultId: string) {
    setExpandedResultId((currentId) =>
      currentId === resultId ? null : resultId
    );
  }

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <span className={styles.eyebrow}>PRODUCTARENA · YOUR GROWTH</span>
        <h1>Interview Progress</h1>
        <p>Review your completed interviews and track your performance.</p>
      </header>

      {loading ? (
        <section className={styles.stateCard}>
          <p>Loading your interview history...</p>
        </section>
      ) : error ? (
        <section className={styles.stateCard}>
          <h2>Couldn’t load your history</h2>
          <p>{error}</p>
        </section>
      ) : results.length === 0 ? (
        <section className={styles.stateCard}>
          <h2>Your progress starts here</h2>
          <p>
            Complete an interview to see your score and feedback in this
            history.
          </p>
        </section>
      ) : (
        <>
          <section className={styles.stats}>
            <article className={styles.statCard}>
              <span>Completed interviews</span>
              <strong>{results.length}</strong>
            </article>

            <article className={styles.statCard}>
              <span>Average score</span>
              <strong>
                {averageScore}
                <small>/100</small>
              </strong>
            </article>

            <article className={styles.statCard}>
              <span>Latest score</span>
              <strong>
                {results[0].overall_score}
                <small>/100</small>
              </strong>
            </article>
          </section>

          <section className={styles.trendsSection}>
            <div className={styles.sectionHeading}>
              <h2>Progress trends</h2>
              <span>Scores across your attempts</span>
            </div>

            <article className={styles.trendCard}>
              <div className={styles.trendCardHeading}>
                <div>
                  <h3>Score over time</h3>
                  <p>Your interview scores, from oldest to newest.</p>
                </div>
                <strong>{results.length} attempts</strong>
              </div>

              <div className={styles.scoreChart}>
                {trendResults.map((result, index) => {
                  const score = Math.min(
                    100,
                    Math.max(0, result.overall_score)
                  );

                  return (
                    <div className={styles.chartColumn} key={result.id}>
                      <span className={styles.chartScore}>{score}</span>
                      <div className={styles.chartTrack}>
                        <div
                          className={styles.chartBar}
                          style={{ height: `${score}%` }}
                          title={`${result.scenario_title}: ${score}/100`}
                        />
                      </div>
                      <span className={styles.chartAttempt}>
                        {index + 1}
                      </span>
                    </div>
                  );
                })}
              </div>

              <div className={styles.chartLegend}>
                <span>Attempt 1 = oldest</span>
                <span>Latest attempt = right</span>
              </div>
            </article>

            <article className={styles.trendCard}>
              <div className={styles.trendCardHeading}>
                <div>
                  <h3>Skill breakdown</h3>
                  <p>Average category scores from your saved feedback.</p>
                </div>
              </div>

              {skillSummaries.length === 0 ? (
                <p className={styles.trendEmpty}>
                  Skill scores will appear here after an interview with category
                  feedback is saved.
                </p>
              ) : (
                <>
                  <div className={styles.skillHighlights}>
                    <div>
                      <span>Strongest skill</span>
                      <strong>{strongestSkill.category}</strong>
                      <b>{strongestSkill.average}/100</b>
                    </div>

                    <div>
                      <span>Needs most focus</span>
                      <strong>{weakestSkill.category}</strong>
                      <b>{weakestSkill.average}/100</b>
                    </div>
                  </div>

                  <div className={styles.skillList}>
                    {skillSummaries.map((skill) => (
                      <div className={styles.skillItem} key={skill.category}>
                        <div className={styles.skillHeading}>
                          <strong>{skill.category}</strong>
                          <span>
                            {skill.average}/100
                            <small>
                              {" "}
                              · {skill.count}{" "}
                              {skill.count === 1 ? "score" : "scores"}
                            </small>
                          </span>
                        </div>

                        <div className={styles.skillTrack}>
                          <div
                            className={styles.skillFill}
                            style={{ width: `${skill.average}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </article>
          </section>

          <section className={styles.historySection}>
            <div className={styles.sectionHeading}>
              <h2>Interview history</h2>
              <span>{results.length} attempts</span>
            </div>

            <div className={styles.historyList}>
              {results.map((result) => {
                const isExpanded = expandedResultId === result.id;

                return (
                  <article className={styles.resultCard} key={result.id}>
                    <div className={styles.resultMain}>
                      <div>
                        <h3>{result.scenario_title}</h3>
                        <p>
                          {new Date(result.created_at).toLocaleString(
                            undefined,
                            {
                              dateStyle: "medium",
                              timeStyle: "short",
                            }
                          )}
                        </p>
                      </div>

                      <div className={styles.score}>
                        <strong>{result.overall_score}</strong>
                        <span>/ 100</span>
                      </div>
                    </div>

                    {result.feedback?.summary && (
                      <p className={styles.summary}>
                        {result.feedback.summary}
                      </p>
                    )}

                    {Array.isArray(result.feedback?.nextSteps) &&
                      result.feedback.nextSteps.length > 0 && (
                        <div className={styles.nextStep}>
                          <strong>Next step</strong>
                          <p>{result.feedback.nextSteps[0]}</p>
                        </div>
                      )}

                    <button
                      type="button"
                      className={styles.feedbackToggle}
                      aria-expanded={isExpanded}
                      onClick={() => toggleFeedback(result.id)}
                    >
                      {isExpanded ? "Hide feedback" : "View full feedback"}
                    </button>

                    {isExpanded && (
                      <div className={styles.fullFeedback}>
                        {result.feedback?.categoryScores &&
                          result.feedback.categoryScores.length > 0 && (
                            <section className={styles.detailSection}>
                              <h4>Performance breakdown</h4>

                              <div className={styles.categoryList}>
                                {result.feedback.categoryScores.map((item) => (
                                  <div
                                    className={styles.categoryItem}
                                    key={item.category}
                                  >
                                    <div className={styles.categoryHeading}>
                                      <strong>{item.category}</strong>
                                      <span>{item.score}/100</span>
                                    </div>

                                    <div className={styles.categoryTrack}>
                                      <div
                                        className={styles.categoryFill}
                                        style={{
                                          width: `${Math.min(
                                            100,
                                            Math.max(0, item.score)
                                          )}%`,
                                        }}
                                      />
                                    </div>

                                    <p>{item.feedback}</p>
                                  </div>
                                ))}
                              </div>
                            </section>
                          )}

                        <div className={styles.feedbackDetailGrid}>
                          {result.feedback?.strengths &&
                            result.feedback.strengths.length > 0 && (
                              <section className={styles.detailSection}>
                                <h4>Strengths</h4>
                                <ul>
                                  {result.feedback.strengths.map(
                                    (item, index) => (
                                      <li key={index}>{item}</li>
                                    )
                                  )}
                                </ul>
                              </section>
                            )}

                          {result.feedback?.improvements &&
                            result.feedback.improvements.length > 0 && (
                              <section className={styles.detailSection}>
                                <h4>Areas to improve</h4>
                                <ul>
                                  {result.feedback.improvements.map(
                                    (item, index) => (
                                      <li key={index}>{item}</li>
                                    )
                                  )}
                                </ul>
                              </section>
                            )}
                        </div>

                        {result.feedback?.nextSteps &&
                          result.feedback.nextSteps.length > 0 && (
                            <section className={styles.detailSection}>
                              <h4>Your next steps</h4>
                              <ul>
                                {result.feedback.nextSteps.map(
                                  (item, index) => (
                                    <li key={index}>{item}</li>
                                  )
                                )}
                              </ul>
                            </section>
                          )}
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          </section>
        </>
      )}
    </main>
  );
}