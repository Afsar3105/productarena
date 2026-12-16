"use client";

import { motion } from "motion/react";
import Link from "next/link";

const quickActions = [
  {
    title: "Start an interview",
    description:
      "Practice with an adaptive AI interviewer and improve your product thinking.",
    href: "/dashboard/interview",
    icon: "◉",
  },
  {
    title: "Prepare for interviews",
    description:
      "Explore frameworks, practice questions, and structured ways to think.",
    href: "/dashboard/prep",
    icon: "◇",
  },
];

export default function DashboardHome() {
  return (
    <div className="dashboard-home">
      <motion.section
        className="dashboard-hero"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div>
          <span className="dashboard-eyebrow">YOUR WORKSPACE</span>

          <h1>
            Ready to sharpen your
            <span> product thinking?</span>
          </h1>

          <p>
            Practice realistic interviews, learn how to structure your
            thinking, and track your progress as you improve.
          </p>
        </div>

        <Link href="/dashboard/interview" className="dashboard-primary-action">
          Start practicing
          <span>→</span>
        </Link>
      </motion.section>

      <motion.section
        className="dashboard-section"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
      >
        <div className="dashboard-section-heading">
          <div>
            <span className="dashboard-eyebrow">GET STARTED</span>
            <h2>Choose your next step.</h2>
          </div>
        </div>

        <div className="quick-actions-grid">
          {quickActions.map((action, index) => (
            <motion.div
              key={action.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.5,
                delay: 0.2 + index * 0.1,
              }}
            >
              <Link href={action.href} className="quick-action-card">
                <div className="quick-action-icon">{action.icon}</div>

                <div className="quick-action-content">
                  <h3>{action.title}</h3>
                  <p>{action.description}</p>
                </div>

                <span className="quick-action-arrow">↗</span>
              </Link>
            </motion.div>
          ))}
        </div>
      </motion.section>

      <motion.section
        className="dashboard-empty-progress"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.35 }}
      >
        <div className="empty-progress-icon">◌</div>

        <div>
          <span className="dashboard-eyebrow">YOUR JOURNEY</span>
          <h2>Your progress starts with your first interview.</h2>
          <p>
            Complete a practice session to begin building your ProductArena
            thinking profile.
          </p>
        </div>

        <Link href="/dashboard/interview" className="dashboard-text-link">
          Start your first session →
        </Link>
      </motion.section>
    </div>
  );
}
