
"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import styles from "./prep.module.css";

type PrepTopic = {
  name: string;
  description: string;
  framework: string[];
  prompt: string;
};

type PracticeQuestion = {
  id: number;
  category: string;
  prompt: string;
};

type ChatMessage = {
  role: "interviewer" | "candidate";
  content: string;
};

type SuggestedQuestion = {
  question: string;
  reply: string;
};

type Conversation = {
  opening: string;
  suggestions: SuggestedQuestion[];
  exampleAnswer: string;
  feedback: string;
};

const topics: PrepTopic[] = [
  {
    name: "Product Sense",
    description:
      "Understand users, identify needs, and shape useful product ideas.",
    framework: [
      "Clarify the goal and constraints",
      "Identify and segment users",
      "Choose a target user and explain why",
      "Explore pain points and prioritize one",
      "Propose a solution and define success metrics",
    ],
    prompt: "How would you improve the experience of using a food delivery app?",
  },
  {
    name: "Product Execution",
    description:
      "Use metrics and structured analysis to diagnose product problems.",
    framework: [
      "Clarify the metric and its definition",
      "Check whether the change is real",
      "Break the metric into drivers",
      "Investigate likely causes",
      "Recommend actions and monitor results",
    ],
    prompt: "A product’s daily active users dropped by 15%. How would you investigate?",
  },
  {
    name: "Product Strategy",
    description:
      "Make long-term choices about users, markets, and differentiation.",
    framework: [
      "Define the company goal",
      "Understand users and market dynamics",
      "Assess opportunities and competitors",
      "Choose a strategic direction",
      "Explain trade-offs and measures of success",
    ],
    prompt: "Should a music streaming app expand into podcasts?",
  },
  {
    name: "Prioritization",
    description:
      "Compare opportunities and make clear, evidence-based trade-offs.",
    framework: [
      "Align on the objective",
      "List user and business impact",
      "Estimate confidence and effort",
      "Compare options against consistent criteria",
      "Explain the decision and what could change it",
    ],
    prompt:
      "You have one quarter to improve retention, acquire users, or build an enterprise feature. What do you prioritize?",
  },
  {
    name: "Estimation & Analytics",
    description:
      "Break broad questions into assumptions you can reason through.",
    framework: [
      "Clarify the question and scope",
      "Choose a logical breakdown",
      "State assumptions",
      "Calculate step by step",
      "Sanity-check and communicate uncertainty",
    ],
    prompt: "Estimate the number of daily food delivery orders in Hyderabad.",
  },
];

const quickPrompts: PracticeQuestion[] = [
  {
    id: 1,
    category: "Product Sense",
    prompt: "Design a product to help people build a daily reading habit.",
  },
  {
    id: 2,
    category: "Product Execution",
    prompt: "Checkout conversion has fallen. What would you investigate first?",
  },
  {
    id: 3,
    category: "Product Strategy",
    prompt: "How should a local grocery app compete with a large marketplace?",
  },
  {
    id: 4,
    category: "Prioritization",
    prompt:
      "Choose between improving onboarding, adding features, and fixing reliability.",
  },
  {
    id: 5,
    category: "Estimation & Analytics",
    prompt: "Estimate how many elevators are needed in a large office building.",
  },
];

const conversations: Record<number, Conversation> = {
  1: {
    opening:
      "Welcome! Let's work through this product design problem together. Design a product that helps people build a daily reading habit. Before jumping into solutions, what would you like to understand?",
    suggestions: [
      {
        question: "What is the main goal of this product?",
        reply:
          "Our goal is to help people develop a consistent reading habit. We care more about sustained engagement over several months than downloads or one-time usage.",
      },
      {
        question: "Who are the target users?",
        reply:
          "We have not chosen a specific segment yet. You could consider students, working professionals, casual readers, or people who want to read but struggle to find time.",
      },
      {
        question: "Are there any constraints I should consider?",
        reply:
          "Assume this is a mobile-first product for a broad audience. We have a small initial team, so focus on a practical first version rather than a large platform.",
      },
    ],
    exampleAnswer:
      "I would first define the goal as helping users read consistently, rather than simply increasing app usage. I would segment users into students, busy professionals, and casual readers. I would initially focus on busy professionals who want to read but struggle to make time. Their key pain points may be lack of routine, choosing what to read, and losing motivation. I would build a simple daily reading plan with short sessions, reminders, and progress tracking. I would measure weekly reading consistency and the percentage of users who continue reading after four weeks.",
    feedback:
      "Good structure. You clarified the goal, selected a user segment, identified pain points, proposed a focused solution, and connected it to measurable outcomes. In a real interview, explain why you chose that segment and validate your assumptions.",
  },
  2: {
    opening:
      "Let's investigate a product problem. Checkout conversion has fallen. Imagine you are the product manager responsible for checkout. What would you want to clarify first?",
    suggestions: [
      {
        question: "How much has conversion fallen, and when did it start?",
        reply:
          "Conversion dropped from 60% to 48% over the last seven days. The decline started suddenly on Monday. We need to determine whether this is a real change or a measurement issue.",
      },
      {
        question: "Is the decline happening across all platforms?",
        reply:
          "The decline is mostly on the mobile app. Desktop conversion is almost unchanged. This suggests we should investigate the mobile checkout experience first.",
      },
      {
        question: "Have there been any recent product changes?",
        reply:
          "A new payment flow was released to 100% of mobile users shortly before the decline began. That makes the release an important area to investigate.",
      },
    ],
    exampleAnswer:
      "I would first validate the metric and confirm that tracking has not changed. Then I would segment conversion by platform, device, geography, and payment method. Since the decline is concentrated on mobile and began after a payment-flow release, I would compare the new and old flows, inspect payment failures, and review error logs. If the release is responsible, I would consider rolling it back while investigating. I would monitor checkout conversion, payment success rate, and error rate after the fix.",
    feedback:
      "Good diagnosis. You started by validating the metric, narrowed down the affected segment, and used the timing of the release to form a hypothesis. Remember to separate correlation from causation and quantify the impact before recommending a rollback.",
  },
  3: {
    opening:
      "Here's a strategy challenge. A local grocery delivery app is competing with a large marketplace. How should it compete? Before recommending a strategy, what would you like to understand?",
    suggestions: [
      {
        question: "What is the main business objective?",
        reply:
          "The company wants to grow sustainably while improving customer retention. It does not have the budget to compete with large marketplaces on discounts everywhere.",
      },
      {
        question: "Who are the main customers?",
        reply:
          "Most customers are families and working professionals in a few urban neighborhoods. They value convenience, reliable delivery, and fresh products.",
      },
      {
        question: "What advantages does the local app have?",
        reply:
          "It has stronger relationships with nearby stores, better knowledge of local preferences, and the ability to offer more personalized service in selected neighborhoods.",
      },
    ],
    exampleAnswer:
      "I would avoid competing directly on price because the larger marketplace has more scale. I would focus on a specific customer segment and build differentiation around local assortment, fresh products, reliable delivery, and neighborhood-level convenience. I would start with a few high-density neighborhoods, partner with trusted local stores, and improve repeat ordering. I would measure repeat purchase rate, order frequency, contribution margin, and on-time delivery.",
    feedback:
      "That's a focused strategy. You identified where the company cannot win and where it has an advantage. Strengthen the answer by explaining how you would test the strategy in one market before expanding.",
  },
  4: {
    opening:
      "You have one quarter and three competing initiatives: improve onboarding, add new features, or fix reliability. You cannot do everything. How would you decide what to prioritize?",
    suggestions: [
      {
        question: "What is the company's biggest goal this quarter?",
        reply:
          "The company wants to improve customer retention. Leadership is concerned that users try the product but do not continue using it.",
      },
      {
        question: "Do we have any data about these initiatives?",
        reply:
          "Early data shows that many new users abandon onboarding. Existing users also report occasional reliability issues. The proposed new features have positive feedback, but their impact on retention is not yet clear.",
      },
      {
        question: "How much engineering capacity is available?",
        reply:
          "The team can complete one major initiative this quarter, with a small amount of capacity left for urgent fixes. Each option has a different level of effort and uncertainty.",
      },
    ],
    exampleAnswer:
      "I would align the decision with the retention goal. I would compare the three initiatives based on expected user impact, confidence in the evidence, effort, and time to value. Onboarding appears to be a strong candidate because new users are dropping off early. However, I would check whether reliability issues are also causing existing users to leave. I would prioritize the initiative with the strongest expected retention impact and reserve some capacity for critical reliability fixes. I would track activation, cohort retention, and customer complaints.",
    feedback:
      "Good prioritization approach. You connected the decision to the company goal and considered impact, evidence, and effort. Make your final choice explicit, explain the trade-off, and state what new evidence could change your decision.",
  },
  5: {
    opening:
      "Let's solve an estimation problem. Estimate how many elevators are needed in a large office building. There may not be one exact answer. How would you start?",
    suggestions: [
      {
        question: "Can I make assumptions about the building?",
        reply:
          "Yes. Assume a 20-floor office building with approximately 100 employees on each floor. You can make reasonable assumptions about peak-hour traffic.",
      },
      {
        question: "Should I estimate the number of people using elevators at peak time?",
        reply:
          "Exactly. Think about how many employees arrive during the morning peak, how many need to travel between floors, and how many people an elevator can carry per trip.",
      },
      {
        question: "Can I simplify the calculation?",
        reply:
          "Yes. State your assumptions clearly, break the problem into smaller parts, and explain how those assumptions affect your estimate. We are evaluating your reasoning, not just the final number.",
      },
    ],
    exampleAnswer:
      "I will assume 2,000 employees across 20 floors. If 70% arrive within a 30-minute morning peak, that is 1,400 people. If an elevator carries around 15 people per trip and completes an average round trip in three minutes, it can make about 10 trips in 30 minutes, or carry roughly 150 people during that period. Dividing 1,400 by 150 gives approximately 10 elevators. I would add a practical buffer for uneven demand, service interruptions, and floor distribution, then validate the estimate with a traffic simulation.",
    feedback:
      "You broke the problem into manageable assumptions and showed your calculation. In a real interview, check whether your elevator trip assumptions are realistic and account for uneven demand between floors. The reasoning matters more than pretending the estimate is exact.",
  },
};

export default function PrepPage() {
  const [expandedTopic, setExpandedTopic] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [filterTopic, setFilterTopic] = useState("All topics");
  const [activeQuestion, setActiveQuestion] = useState<PracticeQuestion | null>(
    null
  );
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [showedExample, setShowedExample] = useState(false);

  const filteredPrompts = useMemo(() => {
    const query = search.trim().toLowerCase();

    return quickPrompts.filter(
      (item) =>
        (!query ||
          item.prompt.toLowerCase().includes(query) ||
          item.category.toLowerCase().includes(query)) &&
        (filterTopic === "All topics" || item.category === filterTopic)
    );
  }, [search, filterTopic]);

  const activeConversation = activeQuestion
    ? conversations[activeQuestion.id]
    : null;

  function toggleTopic(topicName: string) {
    setExpandedTopic((current) =>
      current === topicName ? null : topicName
    );
  }

  function openConversation(question: PracticeQuestion) {
    setActiveQuestion(question);
    setMessages([
      {
        role: "interviewer",
        content: conversations[question.id].opening,
      },
    ]);
    setShowedExample(false);
  }

  function askSuggestedQuestion(item: SuggestedQuestion) {
    setMessages((current) => [
      ...current,
      { role: "candidate", content: item.question },
      { role: "interviewer", content: item.reply },
    ]);
  }

  function showExampleAnswer() {
    if (!activeConversation || showedExample) return;

    setMessages((current) => [
      ...current,
      {
        role: "candidate",
        content: activeConversation.exampleAnswer,
      },
      {
        role: "interviewer",
        content: activeConversation.feedback,
      },
    ]);
    setShowedExample(true);
  }

  function closeConversation() {
    setActiveQuestion(null);
    setMessages([]);
    setShowedExample(false);
  }

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <span className={styles.eyebrow}>
          PRODUCTARENA · LEARN & PRACTICE
        </span>
        <h1>Interview Prep</h1>
        <p>
          Learn how to approach product management problems, ask the right
          questions, and structure your answers with confidence.
        </p>
        <Link href="/dashboard/interview" className={styles.primaryButton}>
          Explore AI interview scenarios <span aria-hidden="true">↗</span>
        </Link>
      </header>

      
<section className={styles.topicSection}>
  <div className={styles.sectionHeading}>
    <div>
      <span className={styles.sectionEyebrow}>LEARN THE FRAMEWORKS</span>
      <h2>Choose an interview type</h2>
    </div>
    <span className={styles.sectionCount}>{topics.length} guides</span>
  </div>

  <div className={styles.topicGrid}>
    {topics.map((topic) => {
      const isOpen = expandedTopic === topic.name;

      return (
        <div className={styles.topicItem} key={topic.name}>
          <button
            type="button"
            className={`${styles.topicCard} ${
              isOpen ? styles.topicCardActive : ""
            }`}
            onClick={() => toggleTopic(topic.name)}
            aria-expanded={isOpen}
          >
            <span className={styles.topicMark} aria-hidden="true">
              {topic.name === "Product Sense"
                ? "◇"
                : topic.name === "Product Execution"
                  ? "⌁"
                  : topic.name === "Product Strategy"
                    ? "◎"
                    : topic.name === "Prioritization"
                      ? "⇅"
                      : "∑"}
            </span>

            <strong>{topic.name}</strong>
            <span className={styles.topicDescription}>
              {topic.description}
            </span>

            <span className={styles.topicLink}>
              {isOpen ? "Hide framework" : "View framework"}
              <span aria-hidden="true">{isOpen ? "↑" : "→"}</span>
            </span>
          </button>

          {isOpen && (
            <article className={styles.frameworkCard} key={topic.name}>
              <div className={styles.frameworkContent}>
                <div className={styles.frameworkHeading}>
                  <div>
                    <span className={styles.sectionEyebrow}>
                      A STRUCTURED APPROACH
                    </span>
                    <h2>{topic.name}</h2>
                  </div>

                  <button
                    type="button"
                    className={styles.closeFramework}
                    onClick={() => setExpandedTopic(null)}
                    aria-label="Close framework"
                  >
                    ×
                  </button>
                </div>

                <p className={styles.frameworkDescription}>
                  {topic.description}
                </p>

                <ol className={styles.frameworkSteps}>
                  {topic.framework.map((step, index) => (
                    <li key={step}>
                      <span>{String(index + 1).padStart(2, "0")}</span>
                      <p>{step}</p>
                    </li>
                  ))}
                </ol>

                <div className={styles.examplePrompt}>
                  <span>EXAMPLE INTERVIEW QUESTION</span>
                  <p>{topic.prompt}</p>
                </div>
              </div>
            </article>
          )}
        </div>
      );
    })}
  </div>
</section>


      <section className={styles.questionSection}>
        <div className={styles.sectionHeading}>
          <div>
            <span className={styles.sectionEyebrow}>PUT IT INTO PRACTICE</span>
            <h2>Practice question bank</h2>
            <p className={styles.sectionSubheading}>
              Explore a guided conversation to understand how to approach
              each type of PM interview question.
            </p>
          </div>
          <span className={styles.sectionCount}>
            {filteredPrompts.length} questions
          </span>
        </div>

        <div className={styles.questionControls}>
          <label className={styles.searchBox}>
            <span aria-hidden="true">⌕</span>
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search questions or interview types"
              aria-label="Search practice questions"
            />
          </label>

          <select
            className={styles.topicSelect}
            value={filterTopic}
            onChange={(event) => setFilterTopic(event.target.value)}
            aria-label="Filter questions by interview type"
          >
            <option value="All topics">All topics</option>
            {topics.map((topic) => (
              <option key={topic.name} value={topic.name}>
                {topic.name}
              </option>
            ))}
          </select>
        </div>

        
{filteredPrompts.length > 0 ? (
  <div className={styles.questionList}>
    {filteredPrompts.map((item) => {
      const isActive = activeQuestion?.id === item.id;

      return (
        <div className={styles.questionItem} key={item.id}>
          <article className={styles.questionCard}>
            <div className={styles.questionNumber}>
              {String(item.id).padStart(2, "0")}
            </div>

            <div className={styles.questionContent}>
              <span>{item.category}</span>
              <h3>{item.prompt}</h3>
            </div>

            <button
              type="button"
              className={styles.questionAction}
              onClick={() => {
                if (isActive) {
                  closeConversation();
                } else {
                  openConversation(item);
                }
              }}
              aria-label={
                isActive
                  ? "Close guided conversation"
                  : `Open guided conversation: ${item.prompt}`
              }
              aria-expanded={isActive}
              title={isActive ? "Close conversation" : "Start guided conversation"}
            >
              {isActive ? "×" : "→"}
            </button>
          </article>

          {isActive && activeConversation && (
            <section className={styles.chatSection} aria-live="polite">
              <div className={styles.chatHeader}>
                <div>
                  <span className={styles.sectionEyebrow}>
                    GUIDED PRACTICE · {activeQuestion.category.toUpperCase()}
                  </span>
                  <h2>Practice conversation</h2>
                  <p>{activeQuestion.prompt}</p>
                </div>

                <button
                  type="button"
                  className={styles.closeChat}
                  onClick={closeConversation}
                  aria-label="Close conversation"
                >
                  ×
                </button>
              </div>

              <div className={styles.chatBody}>
                <div className={styles.chatMessages}>
                  {messages.map((message, index) => (
                    <div
                      key={`${index}-${message.role}`}
                      className={`${styles.messageRow} ${
                        message.role === "candidate"
                          ? styles.candidateRow
                          : styles.interviewerRow
                      }`}
                    >
                      <div
                        className={`${styles.messageAvatar} ${
                          message.role === "candidate"
                            ? styles.candidateAvatar
                            : ""
                        }`}
                      >
                        {message.role === "candidate" ? "Y" : "I"}
                      </div>

                      <div
                        className={`${styles.messageBubble} ${
                          message.role === "candidate"
                            ? styles.candidateBubble
                            : styles.interviewerBubble
                        }`}
                      >
                        <span className={styles.messageRole}>
                          {message.role === "candidate" ? "YOU" : "INTERVIEWER"}
                        </span>
                        <p>{message.content}</p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className={styles.suggestionsArea}>
                  <span className={styles.suggestionsLabel}>
                    QUESTIONS YOU CAN ASK
                  </span>
                  <p>
                    Select a question to see how the interviewer might respond.
                  </p>

                  <div className={styles.suggestionList}>
                    {activeConversation.suggestions.map((suggestion, index) => (
                      <button
                        type="button"
                        key={suggestion.question}
                        className={styles.suggestionButton}
                        onClick={() => askSuggestedQuestion(suggestion)}
                      >
                        <span>{String(index + 1).padStart(2, "0")}</span>
                        {suggestion.question}
                        <span aria-hidden="true">↗</span>
                      </button>
                    ))}
                  </div>

                  <div className={styles.exampleAnswerArea}>
                    <div>
                      <strong>Want to see a sample answer?</strong>
                      <p>
                        See how a candidate could structure and communicate a
                        complete response.
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={showExampleAnswer}
                      disabled={showedExample}
                    >
                      {showedExample
                        ? "Example answer shown"
                        : "Show example answer"}
                    </button>
                  </div>
                </div>
              </div>

              <div className={styles.chatFooter}>
                <span>
                  <span className={styles.staticDot} />
                  Guided conversation · Predefined practice
                </span>

                <button type="button" onClick={closeConversation}>
                  Close conversation
                </button>
              </div>
            </section>
          )}
        </div>
      );
    })}
  </div>
) : (
  <div className={styles.emptyState}>
    <h3>No matching questions</h3>
    <p>Try another search or select a different interview type.</p>
    <button
      type="button"
      onClick={() => {
        setSearch("");
        setFilterTopic("All topics");
      }}
    >
      Clear filters
    </button>
  </div>
)}

      </section>

      {activeQuestion && activeConversation && (
        <section className={styles.chatSection} aria-live="polite">
          <div className={styles.chatHeader}>
            <div>
              <span className={styles.sectionEyebrow}>
                GUIDED PRACTICE · {activeQuestion.category.toUpperCase()}
              </span>
              <h2>Practice conversation</h2>
              <p>{activeQuestion.prompt}</p>
            </div>
            <button
              type="button"
              className={styles.closeChat}
              onClick={closeConversation}
              aria-label="Close conversation"
            >
              ×
            </button>
          </div>

          <div className={styles.chatBody}>
            <div className={styles.chatMessages}>
              {messages.map((message, index) => (
                <div
                  key={`${index}-${message.role}`}
                  className={`${styles.messageRow} ${
                    message.role === "candidate"
                      ? styles.candidateRow
                      : styles.interviewerRow
                  }`}
                >
                  <div
                    className={`${styles.messageAvatar} ${
                      message.role === "candidate"
                        ? styles.candidateAvatar
                        : ""
                    }`}
                  >
                    {message.role === "candidate" ? "Y" : "I"}
                  </div>
                  <div
                    className={`${styles.messageBubble} ${
                      message.role === "candidate"
                        ? styles.candidateBubble
                        : styles.interviewerBubble
                    }`}
                  >
                    <span className={styles.messageRole}>
                      {message.role === "candidate"
                        ? "YOU"
                        : "INTERVIEWER"}
                    </span>
                    <p>{message.content}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className={styles.suggestionsArea}>
              <span className={styles.suggestionsLabel}>
                QUESTIONS YOU CAN ASK
              </span>
              <p>
                Select a question to see how the interviewer might respond.
              </p>
              <div className={styles.suggestionList}>
                {activeConversation.suggestions.map((item, index) => (
                  <button
                    type="button"
                    key={item.question}
                    className={styles.suggestionButton}
                    onClick={() => askSuggestedQuestion(item)}
                  >
                    <span>{String(index + 1).padStart(2, "0")}</span>
                    {item.question}
                    <span aria-hidden="true">↗</span>
                  </button>
                ))}
              </div>

              <div className={styles.exampleAnswerArea}>
                <div>
                  <strong>Want to see a sample answer?</strong>
                  <p>
                    See how a candidate could structure and communicate a
                    complete response.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={showExampleAnswer}
                  disabled={showedExample}
                >
                  {showedExample ? "Example answer shown" : "Show example answer"}
                </button>
              </div>
            </div>
          </div>

          <div className={styles.chatFooter}>
            <span>
              <span className={styles.staticDot} />
              Guided conversation · Predefined practice
            </span>
            <button type="button" onClick={closeConversation}>
              Back to question bank
            </button>
          </div>
        </section>
      )}

      <section className={styles.bottomCallout}>
        <div>
          <span className={styles.sectionEyebrow}>READY FOR THE NEXT STEP?</span>
          <h2>Turn preparation into practice.</h2>
          <p>
            Once you understand the approach, challenge yourself with AI-powered
            interview scenarios and get feedback on your performance.
          </p>
        </div>
        <Link href="/dashboard/interview" className={styles.primaryButton}>
          Go to Interview Arena <span aria-hidden="true">↗</span>
        </Link>
      </section>
    </main>
  );
}
