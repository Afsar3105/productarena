"use client";

import { useRef } from "react";
import {
  motion,
  useInView,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";

import Link from "next/link";

import NavbarAuth from "../components/NavbarAuth";
import HeroAuth from "../components/HeroAuth";
import HeroWelcome from "../components/HeroWelcome";
import ThinkingEngine from "../components/ThinkingEngine";

const navItems = ["How it works", "Practice", "Progress"];

const steps = [
  {
    number: "01",
    title: "Enter the Arena",
    description:
      "Choose a realistic product challenge based on your interview goals.",
  },
  {
    number: "02",
    title: "Think Under Pressure",
    description:
      "An adaptive AI interviewer challenges your assumptions and follows your reasoning.",
  },
  {
    number: "03",
    title: "See Your Thinking",
    description:
      "Discover your strengths, missed opportunities, and what to practice next.",
  },
];

const thinkingJourney = [
  {
    number: "01",
    title: "Understand",
    subtitle: "Start with the problem",
    description:
      "Clarify the goal, business context, and constraints before jumping into solutions.",
    questions: ["What problem are we solving?", "Why does it matter now?"],
  },
  {
    number: "02",
    title: "Explore",
    subtitle: "Ask better questions",
    description:
      "Identify users, understand their pain points, and explore the problem from different angles.",
    questions: ["Who is experiencing this?", "What is causing the problem?"],
  },
  {
    number: "03",
    title: "Prioritize",
    subtitle: "Focus on what matters",
    description:
      "Compare opportunities and trade-offs to focus on the highest-impact problem.",
    questions: ["What should we solve first?", "What are the trade-offs?"],
  },
  {
    number: "04",
    title: "Decide",
    subtitle: "Make a clear recommendation",
    description:
      "Turn your reasoning into a structured product decision that you can confidently defend.",
    questions: ["What would you recommend?", "Why this approach?"],
  },
  {
    number: "05",
    title: "Measure",
    subtitle: "Define success",
    description:
      "Choose meaningful metrics and explain how you would know whether your solution worked.",
    questions: ["How will we measure success?", "What could go wrong?"],
  },
];

function JourneyTimeline({
  children,
}: {
  children: React.ReactNode;
}) {
  const timelineRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: timelineRef,
    offset: ["start 75%", "end 45%"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 90,
    damping: 24,
    restDelta: 0.001,
  });

  const lineScale = useTransform(smoothProgress, [0, 1], [0, 1]);

  return (
    <div className="journey-timeline" ref={timelineRef}>
      {/* Static background line */}
      <div className="journey-line" />

      {/* Animated progress line */}
      <motion.div
        className="journey-progress-line"
        style={{
          scaleY: lineScale,
          transformOrigin: "top",
        }}
      />

      {children}
    </div>
  );
}

type JourneyStep = {
  number: string;
  title: string;
  subtitle: string;
  description: string;
  questions: string[];
};

function JourneyCard({
  step,
  index,
}: {
  step: JourneyStep;
  index: number;
}) {
  const cardRef = useRef<HTMLElement>(null);

  const isInView = useInView(cardRef, {
    amount: 0.7,
    margin: "-20% 0px -20% 0px",
  });

  return (
    <motion.article
      ref={cardRef}
      className={`journey-card journey-card-${index + 1}`}
      initial={{
        opacity: 0,
        x: index % 2 === 0 ? -30 : 30,
        y: 20,
      }}
      whileInView={{
        opacity: 1,
        x: 0,
        y: 0,
      }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{
        duration: 0.6,
        delay: index * 0.08,
      }}
      whileHover={{ y: -6 }}
    >
      {/* Step number and timeline indicator */}
      <div className="journey-step">
        <span className="journey-number">{step.number}</span>

        <motion.span
          className="journey-dot"
          animate={{
            scale: isInView ? 1.3 : 1,
            backgroundColor: isInView
              ? "#5aa9ff"
              : "rgba(90, 169, 255, 0.3)",
            boxShadow: isInView
              ? "0 0 10px rgba(90, 169, 255, 0.9), 0 0 28px rgba(90, 169, 255, 0.55)"
              : "0 0 0 rgba(90, 169, 255, 0)",
          }}
          transition={{
            duration: 0.35,
            ease: "easeOut",
          }}
        />
      </div>

      {/* Main content */}
      <div className="journey-content">
        <p className="journey-subtitle">{step.subtitle}</p>
        <h3>{step.title}</h3>
        <p className="journey-description">{step.description}</p>
      </div>

      {/* Questions */}
      <div className="journey-questions">
        <span className="questions-label">THINK ABOUT</span>

        {step.questions.map((question) => (
          <div className="question-chip" key={question}>
            <span>?</span>
            {question}
          </div>
        ))}
      </div>
    </motion.article>
  );
}

function ThinkingSignal({
  label,
  value,
  delay,
}: {
  label: string;
  value: number;
  delay: number;
}) {
  return (
    <div className="signal-item">
      <div className="signal-top">
        <span>{label}</span>
        <span>{value}%</span>
      </div>

      <div className="signal-track">
        <motion.div
          className="signal-fill"
          initial={{ width: 0 }}
          whileInView={{ width: `${value}%` }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{
            duration: 1,
            delay,
            ease: "easeOut",
          }}
        />
      </div>
    </div>
  );
}

export default function Home() {
  return (
    <main className="landing-page">
      {/* Navigation */}
      <motion.nav
        className="navbar"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <div className="logo">
          <div className="logo-mark">
            <span />
            <span />
            <span />
          </div>
          <span>ProductArena</span>
        </div>

        <div className="nav-links">
          {navItems.map((item) => (
            <a
              key={item}
              href={`#${item.toLowerCase().replaceAll(" ", "-")}`}
            >
              {item}
            </a>
          ))}
        </div>

        <NavbarAuth />
      </motion.nav>

      {/* Hero */}
      <section className="hero">
        <div className="hero-content">
          <motion.div
            className="eyebrow"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.15 }}
          >
            <span className="status-dot" />
            AI-POWERED PRODUCT INTERVIEW PRACTICE
          </motion.div>

          {/* Personalized welcome for logged-in users */}
          <HeroWelcome />

          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.25 }}
          >
            Think better.
            <span> Interview smarter.</span>
          </motion.h1>

          <motion.p
            className="hero-description"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.4 }}
          >
            Practice realistic product interviews with an AI that challenges
            your thinking, adapts to your answers, and helps you improve.
          </motion.p>

          <motion.div
            className="hero-actions"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.55 }}
          >
            <HeroAuth />

            <a href="#how-it-works" className="secondary-button">
              <span className="play-icon">▶</span>
              See how it works
            </a>
          </motion.div>

          <motion.div
            className="hero-proof"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.7, delay: 0.8 }}
          >
            <div className="avatars">
              <span>PM</span>
              <span>AP</span>
              <span>AI</span>
            </div>

            <p>
              Built for aspiring <strong>APMs & Product Managers</strong>
            </p>
          </motion.div>
        </div>

        {/* 3D Thinking Engine */}
        <motion.div
          className="hero-visual"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1, delay: 0.35 }}
        >
          <ThinkingEngine />
        </motion.div>
      </section>

      {/* Product Thinking Journey */}
      <section className="journey-section" id="how-it-works">
        <motion.div
          className="journey-heading"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.6 }}
        >
          <span className="section-label">
            THE PRODUCT THINKING JOURNEY
          </span>

          <h2>
            Great answers start with
            <span> better questions.</span>
          </h2>

          <p>
            ProductArena helps you build a structured way of thinking—not
            memorize perfect answers.
          </p>
        </motion.div>

        <JourneyTimeline>
          <div className="journey-grid">
            {thinkingJourney.map((step, index) => (
              <JourneyCard
                key={step.number}
                step={step}
                index={index}
              />
            ))}
          </div>
        </JourneyTimeline>
      </section>

      {/* Inside the Arena */}
      <section className="arena-preview-section" id="practice">
        <motion.div
          className="arena-preview-heading"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.6 }}
        >
          <span className="section-label">INSIDE THE ARENA</span>

          <h2>
            Practice your thinking.
            <span> Not just your answers.</span>
          </h2>

          <p>
            Step into a realistic interview environment where every question
            adapts to how you think.
          </p>
        </motion.div>

        <motion.div
          className="arena-interface"
          initial={{ opacity: 0, y: 50, scale: 0.98 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.7, delay: 0.1 }}
        >
          {/* Interface header */}
          <div className="arena-interface-header">
            <div className="arena-session">
              <span className="session-status-dot" />
              <span>PRODUCT INTERVIEW SESSION</span>
            </div>

            <div className="arena-live">
              <span className="live-dot" />
              LIVE PRACTICE
            </div>
          </div>

          {/* Challenge */}
          <motion.div
            className="challenge-panel"
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{
              duration: 0.5,
              delay: 0.15,
              ease: "easeOut",
            }}
          >
            <span className="panel-label">PRODUCT CHALLENGE</span>

            <h3>
              How would you improve music discovery for a streaming platform?
            </h3>

            <div className="challenge-meta">
              <span>Product Sense</span>
              <span>25 min</span>
            </div>
          </motion.div>

          {/* Thinking signals */}
          <motion.div
            className="thinking-signals"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.6, delay: 0.1 }}
          >
            <div className="thinking-signals-intro">
              <span className="panel-label">THINKING SIGNALS</span>

              <h3>See how your thinking takes shape.</h3>

              <p>
                ProductArena looks beyond the final answer to understand the
                reasoning behind your decisions.
              </p>
            </div>

            <div className="signals-grid">
              <ThinkingSignal
                label="Problem framing"
                value={92}
                delay={0.15}
              />

              <ThinkingSignal
                label="User empathy"
                value={78}
                delay={0.25}
              />

              <ThinkingSignal
                label="Prioritization"
                value={86}
                delay={0.35}
              />

              <ThinkingSignal
                label="Decision quality"
                value={82}
                delay={0.45}
              />
            </div>
          </motion.div>

          {/* AI interviewer */}
          <motion.div
            className="interviewer-panel"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{
              duration: 0.55,
              delay: 0.45,
              ease: "easeOut",
            }}
          >
            <div className="interviewer-header">
              <motion.div
                className="ai-avatar"
                initial={{ scale: 0.85, opacity: 0 }}
                whileInView={{ scale: 1, opacity: 1 }}
                viewport={{ once: true }}
                transition={{
                  duration: 0.35,
                  delay: 0.6,
                  ease: "easeOut",
                }}
              >
                <span>AI</span>
              </motion.div>

              <div>
                <span className="panel-label">AI INTERVIEWER</span>
                <p>Following your reasoning</p>
              </div>
            </div>

            <motion.p
              className="interviewer-question"
              initial={{ opacity: 0, y: 8 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{
                duration: 0.45,
                delay: 0.7,
                ease: "easeOut",
              }}
            >
              “Interesting. Which user group would you focus on first, and
              why?”
            </motion.p>
          </motion.div>

          {/* Response area */}
          <motion.div
            className="response-area"
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{
              duration: 0.5,
              delay: 0.9,
              ease: "easeOut",
            }}
          >
            <span>Start sharing your thinking...</span>

            <div className="response-actions">
              <span className="response-hint">
                Your response is private
              </span>

              <motion.button
                className="mic-button"
                type="button"
                aria-label="Start voice response"
                initial={{ scale: 0.8, opacity: 0 }}
                whileInView={{ scale: 1, opacity: 1 }}
                viewport={{ once: true }}
                transition={{
                  duration: 0.3,
                  delay: 1.05,
                  ease: "easeOut",
                }}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.96 }}
              >
                <span>⌁</span>
              </motion.button>
            </div>
          </motion.div>
        </motion.div>
      </section>
    </main>
  );
}
