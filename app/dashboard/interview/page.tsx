"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import styles from "./interview.module.css";
import { useRouter } from "next/navigation";

type InterviewType =
  | "Product Sense"
  | "Product Execution"
  | "Product Strategy"
  | "Estimation & Analytics"
  | "Prioritization & Trade-offs"
  | "Behavioral & Leadership";

type Challenge = {
  id: number;
  title: string;
  description: string;
  type: InterviewType;
  difficulty: "Beginner" | "Intermediate" | "Advanced";
  duration: string;
  icon: string;
  company: string;
  situation: string;
  signals: string[];
  question: string;
  evaluates: string[];
};

const interviewTypes: {
  name: InterviewType;
  description: string;
  icon: string;
}[] = [
  {
    name: "Product Sense",
    description:
      "Design and improve products by deeply understanding users and their needs.",
    icon: "◇",
  },
  {
    name: "Product Execution",
    description:
      "Investigate problems, analyze metrics, and make structured decisions.",
    icon: "◎",
  },
  {
    name: "Product Strategy",
    description:
      "Think about growth, competition, markets, and long-term direction.",
    icon: "◈",
  },
  {
    name: "Estimation & Analytics",
    description:
      "Practice market sizing, analytical thinking, and data-driven reasoning.",
    icon: "◌",
  },
  {
    name: "Prioritization & Trade-offs",
    description:
      "Make difficult decisions when time, resources, and priorities compete.",
    icon: "↔",
  },
  {
    name: "Behavioral & Leadership",
    description:
      "Navigate stakeholders, conflict, ownership, and real-world decisions.",
    icon: "◉",
  },
];

const challenges: Challenge[] = [
  // PRODUCT SENSE
  {
    id: 1,
    title: "Improve music discovery",
    description: "Help listeners discover music they will genuinely enjoy.",
    type: "Product Sense",
    difficulty: "Intermediate",
    duration: "25 min",
    icon: "♫",
    company: "SoundWave",
    situation:
      "You are a Product Manager at SoundWave, a global music streaming platform. The company has millions of songs, but many users repeatedly listen to the same artists and rarely discover new music.",
    signals: [
      "68% of listening time comes from previously known artists.",
      "Users who discover new artists have higher long-term retention.",
      "The current recommendation experience receives mixed feedback.",
    ],
    question:
      "How would you improve music discovery? Start by understanding the users and their problems, then propose and prioritize a solution.",
    evaluates: [
      "User empathy",
      "Problem framing",
      "Product design",
      "Prioritization",
    ],
  },
  {
    id: 2,
    title: "Redesign the first-day experience",
    description: "Improve onboarding for new users joining a productivity app.",
    type: "Product Sense",
    difficulty: "Beginner",
    duration: "20 min",
    icon: "✦",
    company: "FlowDesk",
    situation:
      "FlowDesk has strong sign-up growth, but many new users leave without completing a meaningful action during their first day. The team believes the onboarding experience may be overwhelming.",
    signals: [
      "42% of new users leave before creating their first project.",
      "Users see seven onboarding steps before reaching the main product.",
      "Retention is significantly higher for users who complete one task on day one.",
    ],
    question:
      "How would you redesign the first-day experience to help new users understand and experience the product's value?",
    evaluates: [
      "User empathy",
      "Journey mapping",
      "Product thinking",
      "Success metrics",
    ],
  },
  {
    id: 3,
    title: "Make food delivery more reliable",
    description: "Improve the experience when food arrives later than expected.",
    type: "Product Sense",
    difficulty: "Intermediate",
    duration: "30 min",
    icon: "◷",
    company: "QuickBite",
    situation:
      "QuickBite has grown quickly in major cities, but customer complaints about late deliveries are increasing. Operations teams are already working on logistics, but the product team wants to improve the customer experience.",
    signals: [
      "Late orders generate three times more support contacts.",
      "Customers often do not know why an order is delayed.",
      "Cancellation rates increase sharply after the original delivery estimate passes.",
    ],
    question:
      "What customer problem would you solve first, and how would you improve the experience when delivery delays occur?",
    evaluates: [
      "Problem framing",
      "User empathy",
      "Solution design",
      "Trade-offs",
    ],
  },
  {
    id: 4,
    title: "Improve online learning engagement",
    description: "Help students stay engaged and complete more courses.",
    type: "Product Sense",
    difficulty: "Intermediate",
    duration: "30 min",
    icon: "▣",
    company: "LearnLoop",
    situation:
      "LearnLoop offers professional courses, but most learners start with enthusiasm and gradually stop returning. The company wants to improve meaningful learning engagement without simply adding more notifications.",
    signals: [
      "Only 31% of learners complete the first course they start.",
      "Engagement drops significantly after the first week.",
      "Users who set a learning goal are more likely to finish courses.",
    ],
    question:
      "How would you identify the biggest user problem and design a better learning experience?",
    evaluates: [
      "User research",
      "Problem framing",
      "Product design",
      "Metrics thinking",
    ],
  },
  {
    id: 5,
    title: "Build a better travel planning experience",
    description: "Help travelers organize complex trips more easily.",
    type: "Product Sense",
    difficulty: "Advanced",
    duration: "35 min",
    icon: "✈",
    company: "TripPath",
    situation:
      "TripPath helps users book flights and hotels. Customers increasingly ask for help organizing the rest of their trip, including activities, reservations, and changing travel plans.",
    signals: [
      "Many users manage their itinerary using separate apps.",
      "Customer interviews show high anxiety around coordinating multiple bookings.",
      "Users make an average of four separate planning decisions for each trip.",
    ],
    question:
      "What problem should TripPath solve, for whom, and what product would you build first?",
    evaluates: [
      "User segmentation",
      "Problem framing",
      "Product vision",
      "Prioritization",
    ],
  },

  // PRODUCT EXECUTION
  {
    id: 6,
    title: "Investigate a drop in weekly engagement",
    description: "A major product metric has suddenly declined.",
    type: "Product Execution",
    difficulty: "Intermediate",
    duration: "30 min",
    icon: "↓",
    company: "ViewTube",
    situation:
      "You are a Product Manager at ViewTube, a large video platform. Over the last two days, daily video views have decreased by 23%. Leadership wants an initial assessment today, but the cause is still unknown.",
    signals: [
      "The decline is larger among mobile users.",
      "New user sign-ups have remained stable.",
      "No major product release was planned during this period.",
      "The drop began at approximately the same time across several regions.",
    ],
    question:
      "How would you investigate this problem? What would you look at first, how would you break down the metric, and how would you identify the most likely cause?",
    evaluates: [
      "Problem framing",
      "Metrics thinking",
      "Prioritization",
      "Structured reasoning",
    ],
  },
  {
    id: 7,
    title: "Reduce checkout failures",
    description: "More customers are abandoning purchases before payment.",
    type: "Product Execution",
    difficulty: "Intermediate",
    duration: "30 min",
    icon: "!",
    company: "Cartly",
    situation:
      "Cartly has noticed a 14% increase in checkout abandonment over the past week. Revenue is being affected, and the team needs to understand whether the issue is caused by the product, payments, or user behavior.",
    signals: [
      "The increase is highest on Android devices.",
      "Product browsing and add-to-cart rates remain stable.",
      "Some payment providers show higher failure rates than usual.",
    ],
    question:
      "How would you diagnose the issue and decide where the team should investigate first?",
    evaluates: [
      "Funnel analysis",
      "Metrics",
      "Root-cause thinking",
      "Decision quality",
    ],
  },
  {
    id: 8,
    title: "A key metric suddenly spikes",
    description: "A large increase could be good news—or a serious problem.",
    type: "Product Execution",
    difficulty: "Advanced",
    duration: "35 min",
    icon: "↗",
    company: "Connect",
    situation:
      "The daily number of messages sent on Connect has increased by 45% overnight. At first, the growth looks positive, but customer support has also received an unusual number of complaints.",
    signals: [
      "The increase is concentrated among a small group of users.",
      "Average session duration has also increased.",
      "Reports of unwanted messages have risen during the same period.",
    ],
    question:
      "How would you investigate the spike and determine whether it represents healthy product growth or an underlying problem?",
    evaluates: [
      "Metric interpretation",
      "Risk assessment",
      "Problem diagnosis",
      "Structured thinking",
    ],
  },
  {
    id: 9,
    title: "Improve notification effectiveness",
    description: "Users are increasingly ignoring product notifications.",
    type: "Product Execution",
    difficulty: "Beginner",
    duration: "25 min",
    icon: "◉",
    company: "Daily",
    situation:
      "Daily sends push notifications to help users return to the app. Notification volume has increased, but click-through rates have steadily declined.",
    signals: [
      "Users receive an average of five notifications per week.",
      "Some user segments rarely open notifications.",
      "Users who disable notifications have lower long-term engagement.",
    ],
    question:
      "How would you investigate the problem and measure whether a new notification strategy is successful?",
    evaluates: [
      "Metrics thinking",
      "Segmentation",
      "Experiment design",
      "Prioritization",
    ],
  },
  {
    id: 10,
    title: "Diagnose declining conversion",
    description: "A successful product is converting fewer visitors.",
    type: "Product Execution",
    difficulty: "Advanced",
    duration: "35 min",
    icon: "⌁",
    company: "Marketly",
    situation:
      "Marketly's website traffic has remained stable, but the percentage of visitors who complete a purchase has declined for three consecutive weeks.",
    signals: [
      "The largest decline appears among returning customers.",
      "The product catalog and prices have not changed significantly.",
      "One part of the purchase funnel shows a larger drop than others.",
    ],
    question:
      "How would you break down the conversion funnel and identify the highest-priority area for investigation?",
    evaluates: [
      "Funnel analysis",
      "Problem decomposition",
      "Prioritization",
      "Decision quality",
    ],
  },

  // PRODUCT STRATEGY
  {
    id: 11,
    title: "Launch in a new market",
    description: "Decide whether and how to expand internationally.",
    type: "Product Strategy",
    difficulty: "Advanced",
    duration: "35 min",
    icon: "◎",
    company: "LocalCart",
    situation:
      "LocalCart is a successful marketplace in its home country and is considering expansion into a new international market where a well-funded competitor already has a strong presence.",
    signals: [
      "The new market is three times larger than the current market.",
      "Customer behavior differs significantly from the home market.",
      "The company has limited resources for international expansion.",
    ],
    question:
      "How would you decide whether to enter this market and develop an initial expansion strategy?",
    evaluates: [
      "Market analysis",
      "Strategic thinking",
      "Competitive analysis",
      "Decision quality",
    ],
  },
  {
    id: 12,
    title: "Respond to a new competitor",
    description: "A fast-growing competitor is winning customer attention.",
    type: "Product Strategy",
    difficulty: "Intermediate",
    duration: "30 min",
    icon: "⚑",
    company: "PayFlow",
    situation:
      "A new competitor has launched a simpler version of PayFlow's product at a lower price. Some customers are asking whether PayFlow will respond.",
    signals: [
      "The competitor is growing quickly among smaller businesses.",
      "PayFlow still has stronger enterprise adoption.",
      "Reducing prices would significantly affect revenue.",
    ],
    question:
      "How would you evaluate the competitive threat and decide how the company should respond?",
    evaluates: [
      "Competitive strategy",
      "Customer segmentation",
      "Trade-offs",
      "Business thinking",
    ],
  },
  {
    id: 13,
    title: "Choose the next growth opportunity",
    description: "Multiple opportunities compete for the same investment.",
    type: "Product Strategy",
    difficulty: "Advanced",
    duration: "35 min",
    icon: "↗",
    company: "StreamSpace",
    situation:
      "StreamSpace has identified three potential growth opportunities: expanding internationally, launching a premium tier, or building products for creators.",
    signals: [
      "Each opportunity could increase revenue.",
      "The company can only make one major investment this year.",
      "Different leadership teams strongly support different options.",
    ],
    question:
      "How would you evaluate these opportunities and recommend where the company should invest?",
    evaluates: [
      "Strategic frameworks",
      "Prioritization",
      "Business judgment",
      "Communication",
    ],
  },
  {
    id: 14,
    title: "Should we build or partner?",
    description: "Choose between internal development and a partnership.",
    type: "Product Strategy",
    difficulty: "Advanced",
    duration: "35 min",
    icon: "↔",
    company: "HealthTrack",
    situation:
      "HealthTrack wants to add a new capability that users have requested, but building it internally could take a year. Several established companies already offer the capability through APIs.",
    signals: [
      "A partnership could launch within three months.",
      "Building internally could provide greater long-term control.",
      "The feature is becoming important in the competitive market.",
    ],
    question:
      "How would you decide whether to build, buy, or partner?",
    evaluates: [
      "Strategic trade-offs",
      "Long-term thinking",
      "Risk assessment",
      "Decision quality",
    ],
  },
  {
    id: 15,
    title: "Expand beyond the core product",
    description: "Decide whether a successful product should enter a new category.",
    type: "Product Strategy",
    difficulty: "Intermediate",
    duration: "30 min",
    icon: "◇",
    company: "Fitly",
    situation:
      "Fitly has built a successful fitness tracking app. Leadership is considering expanding into nutrition, mental wellness, or healthcare partnerships.",
    signals: [
      "Users have requested more holistic health tools.",
      "Each category requires different expertise and investment.",
      "The core product still has significant room for growth.",
    ],
    question:
      "How would you decide if and when Fitly should expand beyond its core product?",
    evaluates: [
      "Product vision",
      "Strategic thinking",
      "Market analysis",
      "Focus",
    ],
  },

  // ESTIMATION & ANALYTICS
  {
    id: 16,
    title: "Estimate daily food deliveries",
    description: "Estimate the size of a city's food delivery market.",
    type: "Estimation & Analytics",
    difficulty: "Beginner",
    duration: "20 min",
    icon: "#",
    company: "QuickBite",
    situation:
      "QuickBite is considering expanding delivery operations into a large city. Before investing, leadership wants a rough estimate of the potential number of food delivery orders per day.",
    signals: [
      "You do not have access to exact market data.",
      "You should clearly state reasonable assumptions.",
      "The goal is to demonstrate structured estimation, not find an exact number.",
    ],
    question:
      "How would you estimate the number of food delivery orders placed in this city on an average day?",
    evaluates: [
      "Structured estimation",
      "Assumptions",
      "Logical reasoning",
      "Communication",
    ],
  },
  {
    id: 17,
    title: "Size the market for a new product",
    description: "Estimate the potential market before a product launch.",
    type: "Estimation & Analytics",
    difficulty: "Intermediate",
    duration: "25 min",
    icon: "◌",
    company: "Workly",
    situation:
      "Workly is considering launching a collaboration tool for small businesses. Leadership wants an initial estimate of the potential market opportunity.",
    signals: [
      "The target market includes businesses of different sizes.",
      "Not every business will be a potential customer.",
      "You should explain your assumptions and approach.",
    ],
    question:
      "How would you estimate the potential market size and determine whether the opportunity is attractive?",
    evaluates: [
      "Market sizing",
      "Assumptions",
      "Analytical reasoning",
      "Business thinking",
    ],
  },
  {
    id: 18,
    title: "Find the story behind the numbers",
    description: "Use product metrics to explain what changed.",
    type: "Estimation & Analytics",
    difficulty: "Intermediate",
    duration: "30 min",
    icon: "⌁",
    company: "SocialSpace",
    situation:
      "SocialSpace's leadership dashboard shows stable overall engagement, but customer satisfaction has declined. The team needs to understand why the high-level metrics are not telling the full story.",
    signals: [
      "Overall daily active users remain stable.",
      "New users are growing while returning users are declining.",
      "Customer complaints have increased in one major user segment.",
    ],
    question:
      "How would you analyze the available metrics and identify the most important story behind the numbers?",
    evaluates: [
      "Data analysis",
      "Segmentation",
      "Problem framing",
      "Insight generation",
    ],
  },
  {
    id: 19,
    title: "Estimate infrastructure needs",
    description: "Estimate scale requirements for a growing product.",
    type: "Estimation & Analytics",
    difficulty: "Advanced",
    duration: "35 min",
    icon: "▦",
    company: "LiveNow",
    situation:
      "LiveNow expects a major event to attract significantly more users than usual. The product team needs a high-level estimate of expected usage to help engineering prepare.",
    signals: [
      "Traffic could be several times higher than normal.",
      "Usage will peak during a limited time window.",
      "You need to identify the assumptions that matter most.",
    ],
    question:
      "How would you estimate expected demand and communicate the key assumptions and risks?",
    evaluates: [
      "Estimation",
      "Structured reasoning",
      "Risk awareness",
      "Communication",
    ],
  },
  {
    id: 20,
    title: "Measure feature success",
    description: "Define how a newly launched feature should be evaluated.",
    type: "Estimation & Analytics",
    difficulty: "Intermediate",
    duration: "25 min",
    icon: "✓",
    company: "NoteSpace",
    situation:
      "NoteSpace has launched an AI-assisted feature that helps users summarize their notes. The leadership team wants to know whether the feature is successful.",
    signals: [
      "Feature usage is increasing.",
      "Some users report that summaries are inaccurate.",
      "The team wants to understand both short-term and long-term value.",
    ],
    question:
      "What metrics would you use to evaluate success, and how would you avoid relying on a single metric?",
    evaluates: [
      "Metrics design",
      "User value",
      "Analytical thinking",
      "Trade-offs",
    ],
  },

  // PRIORITIZATION & TRADE-OFFS
  {
    id: 21,
    title: "Choose what to build next",
    description: "Prioritize competing customer and business requests.",
    type: "Prioritization & Trade-offs",
    difficulty: "Beginner",
    duration: "25 min",
    icon: "↔",
    company: "TaskFlow",
    situation:
      "TaskFlow has limited engineering capacity next quarter. Sales wants an enterprise feature, customers want usability improvements, and the growth team wants a new acquisition experiment.",
    signals: [
      "All three initiatives have potential value.",
      "The team cannot complete everything.",
      "Different stakeholders disagree about what matters most.",
    ],
    question:
      "How would you prioritize these initiatives and explain your decision to stakeholders?",
    evaluates: [
      "Prioritization",
      "Stakeholder thinking",
      "Trade-offs",
      "Communication",
    ],
  },
  {
    id: 22,
    title: "Balance growth and reliability",
    description: "Choose between new growth work and product stability.",
    type: "Prioritization & Trade-offs",
    difficulty: "Intermediate",
    duration: "30 min",
    icon: "⚖",
    company: "ShopNow",
    situation:
      "ShopNow is planning a major growth campaign, but the engineering team reports that recent reliability issues are affecting existing customers.",
    signals: [
      "The campaign could significantly increase new users.",
      "Product outages are causing customer frustration.",
      "Delaying either initiative has meaningful costs.",
    ],
    question:
      "How would you balance growth investment against reliability improvements?",
    evaluates: [
      "Trade-offs",
      "Customer impact",
      "Risk assessment",
      "Decision quality",
    ],
  },
  {
    id: 23,
    title: "Handle an urgent executive request",
    description: "An executive request conflicts with the planned roadmap.",
    type: "Prioritization & Trade-offs",
    difficulty: "Advanced",
    duration: "30 min",
    icon: "!",
    company: "CloudDesk",
    situation:
      "Halfway through a quarter, a senior executive requests a new feature for an important customer. The feature would require moving engineers away from a committed roadmap initiative.",
    signals: [
      "The customer represents significant revenue.",
      "The roadmap initiative is important for a broader customer base.",
      "Engineering capacity is already fully allocated.",
    ],
    question:
      "How would you evaluate the request and decide what to do?",
    evaluates: [
      "Prioritization",
      "Stakeholder management",
      "Trade-offs",
      "Business judgment",
    ],
  },
  {
    id: 24,
    title: "Make a difficult product trade-off",
    description: "Choose between improving today and investing in tomorrow.",
    type: "Prioritization & Trade-offs",
    difficulty: "Intermediate",
    duration: "30 min",
    icon: "◇",
    company: "Watchly",
    situation:
      "Watchly can either invest in fixing a frustrating experience used by millions of current customers or build a new feature that could attract an entirely new audience.",
    signals: [
      "The existing problem affects customer satisfaction.",
      "The new opportunity has uncertain but potentially high upside.",
      "The team can only make one major investment this quarter.",
    ],
    question:
      "How would you compare these opportunities and make a recommendation?",
    evaluates: [
      "Opportunity evaluation",
      "Trade-offs",
      "Customer impact",
      "Strategic thinking",
    ],
  },
  {
    id: 25,
    title: "Plan with half the resources",
    description: "Rebuild a roadmap after losing team capacity.",
    type: "Prioritization & Trade-offs",
    difficulty: "Advanced",
    duration: "35 min",
    icon: "◐",
    company: "BuildSpace",
    situation:
      "BuildSpace unexpectedly loses 40% of its engineering capacity. The existing roadmap includes customer commitments, technical improvements, and a major new product launch.",
    signals: [
      "Not all commitments can be delivered.",
      "Some work can be delayed with limited impact.",
      "Stakeholders expect a revised plan quickly.",
    ],
    question:
      "How would you rebuild the roadmap and communicate the difficult decisions?",
    evaluates: [
      "Prioritization",
      "Planning",
      "Stakeholder management",
      "Decision quality",
    ],
  },

  // BEHAVIORAL & LEADERSHIP
  {
    id: 26,
    title: "Resolve a disagreement with engineering",
    description: "Find a path forward when product and engineering disagree.",
    type: "Behavioral & Leadership",
    difficulty: "Intermediate",
    duration: "25 min",
    icon: "◇",
    company: "Product team scenario",
    situation:
      "You believe a new feature should launch this quarter, but the engineering lead believes the proposed solution creates significant technical risk and recommends delaying the launch.",
    signals: [
      "Both teams agree the customer problem is important.",
      "The disagreement is about the solution and timeline.",
      "The relationship between the teams is becoming strained.",
    ],
    question:
      "How would you handle this disagreement and work toward a decision?",
    evaluates: [
      "Collaboration",
      "Conflict resolution",
      "Leadership",
      "Decision-making",
    ],
  },
  {
    id: 27,
    title: "Influence without authority",
    description: "Build alignment when you do not manage the stakeholders.",
    type: "Behavioral & Leadership",
    difficulty: "Intermediate",
    duration: "25 min",
    icon: "◎",
    company: "Cross-functional team",
    situation:
      "You need support from engineering, design, and marketing for an important initiative, but each team has different priorities and none of them report directly to you.",
    signals: [
      "The initiative requires collaboration across all teams.",
      "Each team has legitimate competing priorities.",
      "You need alignment without relying on formal authority.",
    ],
    question:
      "How would you build support and move the initiative forward?",
    evaluates: [
      "Influence",
      "Communication",
      "Stakeholder management",
      "Leadership",
    ],
  },
  {
    id: 28,
    title: "Recover from a product mistake",
    description: "Respond when a product decision creates an unexpected outcome.",
    type: "Behavioral & Leadership",
    difficulty: "Advanced",
    duration: "30 min",
    icon: "↻",
    company: "Product team scenario",
    situation:
      "A product decision you supported has led to an unexpected negative outcome for customers. The team needs to respond quickly, and leadership wants to understand what happened.",
    signals: [
      "The decision was made using the information available at the time.",
      "Customers have experienced a negative impact.",
      "The team needs both an immediate response and long-term learning.",
    ],
    question:
      "How would you take ownership, respond to the situation, and prevent similar problems in the future?",
    evaluates: [
      "Ownership",
      "Leadership",
      "Learning mindset",
      "Communication",
    ],
  },
  {
    id: 29,
    title: "Handle conflicting stakeholder priorities",
    description: "Create alignment when stakeholders want different outcomes.",
    type: "Behavioral & Leadership",
    difficulty: "Advanced",
    duration: "30 min",
    icon: "↔",
    company: "Cross-functional team",
    situation:
      "Sales wants customization for a major customer, engineering wants to reduce technical debt, and leadership wants faster growth. All three groups are asking for your product team's attention.",
    signals: [
      "Each request has legitimate business value.",
      "Resources are limited.",
      "The stakeholders have not agreed on shared priorities.",
    ],
    question:
      "How would you bring these stakeholders toward a shared product decision?",
    evaluates: [
      "Stakeholder management",
      "Alignment",
      "Prioritization",
      "Leadership",
    ],
  },
  {
    id: 30,
    title: "Lead through ambiguity",
    description: "Create clarity when the problem and path forward are unclear.",
    type: "Behavioral & Leadership",
    difficulty: "Advanced",
    duration: "35 min",
    icon: "◉",
    company: "New product initiative",
    situation:
      "Your leadership team asks you to explore a new opportunity, but the customer problem, market size, and potential solution are all unclear. The team is waiting for direction.",
    signals: [
      "There is no existing roadmap for the opportunity.",
      "Different team members have different assumptions.",
      "Leadership wants progress without wasting significant resources.",
    ],
    question:
      "How would you create clarity, structure the exploration, and lead the team through uncertainty?",
    evaluates: [
      "Leadership",
      "Structured thinking",
      "Ambiguity management",
      "Product judgment",
    ],
  },
];

export default function InterviewPage() {
  const [selectedType, setSelectedType] =
    useState<InterviewType>("Product Sense");

  const [selectedChallenge, setSelectedChallenge] =
    useState<Challenge | null>(null);

  const filteredChallenges = challenges.filter(
    (challenge) => challenge.type === selectedType
  );

  const handleTypeChange = (type: InterviewType) => {
    setSelectedType(type);
    setSelectedChallenge(null);

    setTimeout(() => {
      document
        .getElementById("challenge-section")
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 100);
  };

  const handleChallengeSelect = (challenge: Challenge) => {
    setSelectedChallenge(challenge);
  };

  const router = useRouter();

  const handleSolveChallenge = () => {
    if (!selectedChallenge) return;
  
    sessionStorage.setItem(
      "productarena-selected-scenario",
      JSON.stringify(selectedChallenge)
    );
  
    router.push(
      `/dashboard/interview/arena?scenario=${selectedChallenge.id}`
    );
  };

  return (
    <div className={styles.interviewPage}>
      <motion.section
        className={styles.hero}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div>
          <span className={styles.eyebrow}>INTERVIEW ARENA</span>

          <h1>
            Practice how real product
            <span> interviews think.</span>
          </h1>

          <p>
            Choose an interview focus, explore a realistic product case, and
            solve the challenge like a Product Manager.
          </p>
        </div>

        <div className={styles.heroBadge}>
          <span className={styles.badgeDot} />
          AI-guided practice
        </div>
      </motion.section>

      {/* Interview categories */}
      <motion.section
        className={styles.section}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
      >
        <div className={styles.sectionHeader}>
          <div>
            <span className={styles.sectionLabel}>CHOOSE YOUR FOCUS</span>
            <h2>What would you like to practice?</h2>
          </div>

          <span className={styles.categoryCount}>
            6 interview categories
          </span>
        </div>

        <div className={styles.typeGrid}>
          {interviewTypes.map((type, index) => (
            <motion.button
              type="button"
              key={type.name}
              className={`${styles.typeCard} ${
                selectedType === type.name ? styles.active : ""
              }`}
              onClick={() => handleTypeChange(type.name)}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.1 + index * 0.06 }}
              whileHover={{ y: -4 }}
            >
              <span className={styles.typeIcon}>{type.icon}</span>

              <h3>{type.name}</h3>
              <p>{type.description}</p>

              <span className={styles.scenarioLabel}>5 scenarios</span>

              {selectedType === type.name && (
                <span className={styles.selectedIndicator}>Selected</span>
              )}
            </motion.button>
          ))}
        </div>
      </motion.section>

      {/* Scenarios */}
      <motion.section
        id="challenge-section"
        className={styles.section}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
      >
        <div className={styles.sectionHeader}>
          <div>
            <span className={styles.sectionLabel}>
              {selectedType.toUpperCase()}
            </span>
            <h2>Choose a real-world challenge.</h2>
          </div>

          <span className={styles.challengeCount}>
            {filteredChallenges.length} free scenarios
          </span>
        </div>

        
            <div className={styles.challengeGrid}>
            {filteredChallenges.map((challenge, index) => (
                <div
                key={challenge.id}
                className={styles.challengeWrapper}
                >
                <motion.button
                    type="button"
                    className={`${styles.challengeCard} ${
                    selectedChallenge?.id === challenge.id
                        ? styles.challengeSelected
                        : ""
                    }`}
                    onClick={() => handleChallengeSelect(challenge)}
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: index * 0.05 }}
                    whileHover={{ y: -3 }}
                >
                    <div className={styles.challengeTop}>
                    <span className={styles.challengeIcon}>{challenge.icon}</span>

                    <span className={styles.difficulty}>
                        {challenge.difficulty}
                    </span>
                    </div>

                    <h3>{challenge.title}</h3>
                    <p>{challenge.description}</p>

                    <div className={styles.challengeMeta}>
                    <span>◷ {challenge.duration}</span>
                    <span>{challenge.type}</span>
                    </div>

                    {selectedChallenge?.id === challenge.id && (
                    <div className={styles.selectedChallengeMark}>✓</div>
                    )}
                </motion.button>

                <AnimatePresence>
                    {selectedChallenge?.id === challenge.id && (
                    <motion.div
                        className={styles.inlineCasePanel}
                        initial={{ opacity: 0, height: 0, y: -10 }}
                        animate={{ opacity: 1, height: "auto", y: 0 }}
                        exit={{ opacity: 0, height: 0, y: -10 }}
                        transition={{ duration: 0.35 }}
                    >
                        <div className={styles.caseHeader}>
                        <div>
                            <span className={styles.caseLabel}>THE CASE</span>
                            <h2>{challenge.title}</h2>
                        </div>

                        <div className={styles.caseHeaderActions}>
                            <div className={styles.caseCompany}>
                            <span>YOUR COMPANY</span>
                            <strong>{challenge.company}</strong>
                            </div>

                            <button
                            type="button"
                            className={styles.closeCaseButton}
                            onClick={(event) => {
                                event.stopPropagation();
                                setSelectedChallenge(null);
                            }}
                            aria-label="Close scenario"
                            >
                            ×
                            </button>
                        </div>
                        </div>

                        <div className={styles.caseDivider} />

                        <div className={styles.caseContent}>
                        <div className={styles.caseMain}>
                            <div className={styles.caseBlock}>
                            <span className={styles.caseBlockLabel}>
                                THE SITUATION
                            </span>
                            <p>{challenge.situation}</p>
                            </div>

                            <div className={styles.caseBlock}>
                            <span className={styles.caseBlockLabel}>
                                WHAT YOU KNOW
                            </span>

                            <div className={styles.signalList}>
                                {challenge.signals.map((signal) => (
                                <div className={styles.signalItem} key={signal}>
                                    <span className={styles.signalDot} />
                                    <span>{signal}</span>
                                </div>
                                ))}
                            </div>
                            </div>

                            <div className={styles.challengeQuestion}>
                            <span>YOUR CHALLENGE</span>
                            <p>{challenge.question}</p>
                            </div>
                        </div>

                        <aside className={styles.evaluationPanel}>
                            <span className={styles.evaluationLabel}>
                            THE INTERVIEWER IS EVALUATING
                            </span>

                            <div className={styles.skillList}>
                            {challenge.evaluates.map((skill) => (
                                <span key={skill}>{skill}</span>
                            ))}
                            </div>

                            <div className={styles.caseDetails}>
                            <div>
                                <span>DIFFICULTY</span>
                                <strong>{challenge.difficulty}</strong>
                            </div>

                            <div>
                                <span>ESTIMATED TIME</span>
                                <strong>{challenge.duration}</strong>
                            </div>
                            </div>
                        </aside>
                        </div>

                        <div className={styles.caseFooter}>
                        <div>
                            <span className={styles.readyLabel}>READY TO BEGIN?</span>
                            <p>
                            Your AI interviewer will guide the conversation and
                            challenge your thinking along the way.
                            </p>
                        </div>

                        <button
                            type="button"
                            className={styles.solveButton}
                            onClick={handleSolveChallenge}
                        >
                            Solve this challenge
                            <span>→</span>
                        </button>
                        </div>
                    </motion.div>
                    )}
                </AnimatePresence>
                </div>
            ))}
            </div>


        {/* Premium preview */}
        <div className={styles.premiumCard}>
          <div>
            <span className={styles.premiumLabel}>PRODUCTARENA PREMIUM</span>
            <h3>Ready for more challenging scenarios?</h3>
            <p>
              Unlock additional cases, advanced interview practice, and deeper
              feedback as ProductArena grows.
            </p>
          </div>

          <button type="button" className={styles.premiumButton}>
            Explore Premium
            <span>↗</span>
          </button>
        </div>
      </motion.section>
    </div>
  );
}
