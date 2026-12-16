
"use client";

import { supabase } from "../../../../lib/supabase";
import {
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import styles from "./arena.module.css";

type Message = {
  id: number;
  role: "interviewer" | "user";
  content: string;
};

type InterviewStage = "understand" | "explore" | "decide" | "reflect";

type Scenario = {
  id: number;
  title: string;
  company: string;
  category: string;
  situation: string;
  signals: string[];
  question: string;
  duration: string;
  evaluates?: string[];
};

// Browser speech recognition types.
interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  0: SpeechRecognitionAlternativeLike;
  isFinal: boolean;
}

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult:
    | ((event: SpeechRecognitionEventLike) => void)
    | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

type SpeechWindow = Window & {
  SpeechRecognition?: new () => SpeechRecognitionLike;
  webkitSpeechRecognition?: new () => SpeechRecognitionLike;
};

const fallbackScenario: Scenario = {
  id: 3,
  title: "Make food delivery more reliable",
  company: "QuickBite",
  category: "Product Sense",
  duration: "30 min",
  situation:
    "QuickBite has grown quickly in major cities, but customer complaints about late deliveries are increasing. Operations teams are already working on logistics, but the product team wants to improve the customer experience.",
  signals: [
    "Late orders generate three times more support contacts.",
    "Customers often do not know why an order is delayed.",
    "Cancellation rates increase sharply after the original delivery estimate passes.",
  ],
  question:
    "What customer problem would you solve first, and how would you improve the experience when delivery delays occur?",
};

const progressSteps: {
  id: InterviewStage;
  number: string;
  title: string;
  description: string;
}[] = [
  {
    id: "understand",
    number: "01",
    title: "Understand",
    description: "Clarify the problem",
  },
  {
    id: "explore",
    number: "02",
    title: "Explore",
    description: "Identify opportunities",
  },
  {
    id: "decide",
    number: "03",
    title: "Decide",
    description: "Prioritize your approach",
  },
  {
    id: "reflect",
    number: "04",
    title: "Reflect",
    description: "Review your thinking",
  },
];

function ArenaContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const scenarioId = Number(searchParams.get("scenario")) || 3;

  const [scenario, setScenario] = useState<Scenario>(fallbackScenario);
  const [scenarioLoaded, setScenarioLoaded] = useState(false);

  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isScenarioOpen, setIsScenarioOpen] = useState(true);
  const [isThinking, setIsThinking] = useState(false);
  const [error, setError] = useState("");
  const [currentStage, setCurrentStage] =
    useState<InterviewStage>("understand");

  const [showFinishConfirmation, setShowFinishConfirmation] =
    useState(false);

  const [isInterviewFinished, setIsInterviewFinished] = useState(false);
  const [isEvaluating, setIsEvaluating] = useState(false);

  // Voice interaction state.
  const [speechRecognitionSupported, setSpeechRecognitionSupported] =
    useState(false);

  const [speechSynthesisSupported, setSpeechSynthesisSupported] =
    useState(false);

  const [isListening, setIsListening] = useState(false);
  const [isScenarioSpeaking, setIsScenarioSpeaking] = useState(false);
  const [isScenarioPaused, setIsScenarioPaused] = useState(false);

  const [voiceStatus, setVoiceStatus] = useState(
    "Voice interview is ready."
  );

  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const spokenScenarioRef = useRef<number | null>(null);

  const activeSpeechTypeRef = useRef<"scenario" | "reply" | null>(null);
  const speechRequestIdRef = useRef(0);

  // Speak scenario briefings and individual interviewer replies.
  const speakText = useCallback(
    (text: string, type: "scenario" | "reply") => {
      if (
        !text.trim() ||
        typeof window === "undefined" ||
        !window.speechSynthesis
      ) {
        return;
      }

      // Invalidate callbacks from any previous utterance.
      const requestId = ++speechRequestIdRef.current;

      window.speechSynthesis.cancel();

      activeSpeechTypeRef.current = type;

      setIsScenarioPaused(false);
      setIsScenarioSpeaking(type === "scenario");

      const utterance = new SpeechSynthesisUtterance(text);

      utterance.lang = "en-IN";
      utterance.rate = 0.95;
      utterance.pitch = 1;

      utterance.onstart = () => {
        if (requestId !== speechRequestIdRef.current) return;

        if (type === "scenario") {
          setIsScenarioSpeaking(true);
          setVoiceStatus("Scenario briefing is playing...");
        } else {
          setVoiceStatus("Interviewer is speaking...");
        }
      };

      utterance.onend = () => {
        if (requestId !== speechRequestIdRef.current) return;

        activeSpeechTypeRef.current = null;

        setIsScenarioSpeaking(false);
        setIsScenarioPaused(false);
        setVoiceStatus("Voice interview is ready.");
      };

      utterance.onerror = () => {
        if (requestId !== speechRequestIdRef.current) return;

        activeSpeechTypeRef.current = null;

        setIsScenarioSpeaking(false);
        setIsScenarioPaused(false);

        setVoiceStatus("Unable to play audio. Please try again.");
      };

      window.speechSynthesis.speak(utterance);
    },
    []
  );

  // Build the complete scenario briefing.
  const createScenarioBriefing = (selectedScenario: Scenario) => {
    const signalsText = selectedScenario.signals
      .map((signal, index) => `Signal ${index + 1}. ${signal}`)
      .join(". ");

    return `
      Welcome to ProductArena.
      Today, you will take on a ${selectedScenario.category} challenge
      at ${selectedScenario.company}.

      Your challenge is titled:
      ${selectedScenario.title}.

      You have an estimated interview time of
      ${selectedScenario.duration}.

      Let me explain the situation.

      ${selectedScenario.situation}

      Here are some important signals you should consider.

      ${signalsText}.

      Now, here is your opening question.

      ${selectedScenario.question}

      How would you approach this problem?

      Take your time, think out loud, and ask me clarifying questions
      whenever you need more information.
    `;
  };

  // Detect browser voice capabilities.
  useEffect(() => {
    if (typeof window === "undefined") return;

    const browserWindow = window as SpeechWindow;

    setSpeechRecognitionSupported(
      Boolean(
        browserWindow.SpeechRecognition ||
        browserWindow.webkitSpeechRecognition
      )
    );

    setSpeechSynthesisSupported(
      "speechSynthesis" in window &&
        "SpeechSynthesisUtterance" in window
    );
  }, []);

  // Load the scenario selected on the interview listing page.
  useEffect(() => {
    let selectedScenario = fallbackScenario;

    try {
      const savedScenario = sessionStorage.getItem(
        "productarena-selected-scenario"
      );

      if (savedScenario) {
        const parsedScenario = JSON.parse(savedScenario) as Scenario;

        if (
          parsedScenario.id === scenarioId &&
          parsedScenario.title &&
          parsedScenario.company &&
          parsedScenario.situation &&
          Array.isArray(parsedScenario.signals) &&
          parsedScenario.question
        ) {
          selectedScenario = parsedScenario;
        }
      }
    } catch {
      // Use the fallback scenario if the saved data is missing or invalid.
    }

    setScenario(selectedScenario);
    setScenarioLoaded(true);
  }, [scenarioId]);

  // Start the conversation after the selected scenario has loaded.
  useEffect(() => {
    if (!scenarioLoaded) return;

    setMessages([
      {
        id: 1,
        role: "interviewer",
        content: `Welcome to the Arena. Today, you'll take on a product challenge at ${scenario.company}. Take a moment to understand the situation. You can ask me clarifying questions at any time before or during your approach.`,
      },
      {
        id: 2,
        role: "interviewer",
        content: `${scenario.question} How would you approach this problem?`,
      },
    ]);
  }, [scenario, scenarioLoaded]);

  // Automatically read the full briefing after the scenario loads.
  useEffect(() => {
    if (!scenarioLoaded) return;

    // Prevent the same briefing from playing twice.
    if (spokenScenarioRef.current === scenario.id) return;

    spokenScenarioRef.current = scenario.id;

    const briefing = createScenarioBriefing(scenario);

    if (speechSynthesisSupported) {
      speakText(briefing, "scenario");
    } else {
      setVoiceStatus(
        "Audio playback is not supported in this browser."
      );
    }
  }, [
    scenario,
    scenarioLoaded,
    speechSynthesisSupported,
    speakText,
  ]);

  // Stop audio and microphone when leaving the Arena.
  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.abort();
        recognitionRef.current = null;
      }

      if (
        typeof window !== "undefined" &&
        window.speechSynthesis
      ) {
        speechRequestIdRef.current++;
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const handleStopListening = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }

    setIsListening(false);
    setVoiceStatus("Microphone stopped.");
  };

  // Start microphone and convert speech into text.
  const handleStartListening = () => {
    if (isThinking) return;

    const browserWindow = window as SpeechWindow;

    const Recognition =
      browserWindow.SpeechRecognition ||
      browserWindow.webkitSpeechRecognition;

    if (!Recognition) {
      setVoiceStatus(
        "Speech recognition is not supported. Please use Chrome or Edge."
      );
      return;
    }

    // Stop any currently playing audio before recording.
    if (window.speechSynthesis) {
      speechRequestIdRef.current++;
      window.speechSynthesis.cancel();

      activeSpeechTypeRef.current = null;

      setIsScenarioSpeaking(false);
      setIsScenarioPaused(false);
    }

    if (recognitionRef.current) {
      recognitionRef.current.abort();
      recognitionRef.current = null;
    }

    const recognition = new Recognition();

    recognition.lang = "en-IN";
    recognition.continuous = false;
    recognition.interimResults = true;

    recognition.onresult = (event) => {
      let transcript = "";

      for (let i = 0; i < event.results.length; i++) {
        transcript += event.results[i][0].transcript;
      }

      setInput(transcript.trim());
      setVoiceStatus("Speech converted to text. Review your answer.");
    };

    recognition.onerror = (event) => {
      setIsListening(false);

      if (event.error === "not-allowed") {
        setVoiceStatus(
          "Microphone permission was denied. Please allow microphone access."
        );
      } else if (event.error === "no-speech") {
        setVoiceStatus(
          "No speech detected. Please try speaking again."
        );
      } else {
        setVoiceStatus(
          `Microphone error: ${event.error}. You can still type your answer.`
        );
      }

      recognitionRef.current = null;
    };

    recognition.onend = () => {
      setIsListening(false);

      if (recognitionRef.current === recognition) {
        recognitionRef.current = null;
      }
    };

    recognitionRef.current = recognition;

    try {
      recognition.start();
      setIsListening(true);
      setVoiceStatus("Listening... Start speaking.");
    } catch {
      recognitionRef.current = null;
      setIsListening(false);
      setVoiceStatus(
        "Could not start the microphone. Please try again."
      );
    }
  };

  // Replay the scenario briefing from the beginning.
  const handleReplayBriefing = () => {
    if (!speechSynthesisSupported) {
      setVoiceStatus("Audio playback is not supported in this browser.");
      return;
    }

    const briefing = createScenarioBriefing(scenario);

    speakText(briefing, "scenario");
  };

  // Pause or resume the scenario briefing.
  const handleToggleScenarioPlayback = () => {
    if (!window.speechSynthesis) return;

    if (activeSpeechTypeRef.current !== "scenario") return;

    if (window.speechSynthesis.paused) {
      window.speechSynthesis.resume();

      setIsScenarioPaused(false);
      setIsScenarioSpeaking(true);
      setVoiceStatus("Scenario briefing resumed.");

      return;
    }

    if (window.speechSynthesis.speaking) {
      window.speechSynthesis.pause();

      setIsScenarioPaused(true);
      setIsScenarioSpeaking(false);
      setVoiceStatus("Scenario briefing paused.");
    }
  };

  const handleSendMessage = async () => {
    const trimmedMessage = input.trim();

    if (!trimmedMessage || isThinking) return;

    // Stop microphone before sending the answer.
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      recognitionRef.current = null;
      setIsListening(false);
    }

    const userMessage: Message = {
      id: Date.now(),
      role: "user",
      content: trimmedMessage,
    };

    const updatedMessages = [...messages, userMessage];

    setMessages(updatedMessages);
    setInput("");
    setError("");
    setIsThinking(true);

    try {
      const response = await fetch("/api/interview", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messages: updatedMessages.map((message) => ({
            role: message.role,
            content: message.content,
          })),
          scenario,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error ||
            "Something went wrong while contacting the interviewer."
        );
      }

      if (!data.reply) {
        throw new Error(
          "The interviewer did not return a response. Please try again."
        );
      }

      if (
        data.stage === "understand" ||
        data.stage === "explore" ||
        data.stage === "decide" ||
        data.stage === "reflect"
      ) {
        setCurrentStage(data.stage);
      }

      const interviewerMessage: Message = {
        id: Date.now() + 1,
        role: "interviewer",
        content: data.reply,
      };

      setMessages((currentMessages) => [
        ...currentMessages,
        interviewerMessage,
      ]);

      // Automatically speak the latest interviewer response.
      speakText(data.reply, "reply");
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again.";

      setError(message);
    } finally {
      setIsThinking(false);
    }
  };


  const handleFinishInterview = async () => {
    if (isEvaluating || isInterviewFinished) return;
  
    setIsEvaluating(true);
    setError("");
  
    try {
      const response = await fetch("/api/interview/feedback", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messages: messages.map((message) => ({
            role: message.role,
            content: message.content,
          })),
          scenario,
        }),
      });
  
      const data = await response.json();
  
      if (!response.ok) {
        throw new Error(
          data.error || "Unable to generate interview feedback."
        );
      }
  
      if (!data.feedback) {
        throw new Error("The evaluator returned no feedback.");
      }
  
      // The API has already saved the result to Supabase.
      // Keep the feedback available for the feedback page.
      sessionStorage.setItem(
        "productarena-feedback",
        JSON.stringify(data.feedback)
      );
  
      sessionStorage.setItem(
        "productarena-scenario",
        JSON.stringify({
          id: scenario.id,
          title: scenario.title,
        })
      );
  
      setIsInterviewFinished(true);
      setShowFinishConfirmation(false);
  
      router.push("/dashboard/interview/feedback");
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Unable to generate or save feedback. Please try again."
      );
    } finally {
      setIsEvaluating(false);
    }
  };
  

  const handleKeyDown = (
    event: React.KeyboardEvent<HTMLTextAreaElement>
  ) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className={styles.arenaPage}>
      <header className={styles.arenaHeader}>
        <button
          type="button"
          className={styles.backButton}
          onClick={() => router.push("/dashboard/interview")}
        >
          ← <span>Back to scenarios</span>
        </button>

        <div className={styles.arenaStatus}>
          <span className={styles.liveDot} />
          LIVE INTERVIEW
        </div>

        <button
          type="button"
          className={styles.finishButton}
          onClick={() => setShowFinishConfirmation(true)}
        >
          Finish Interview
        </button>

        <div className={styles.headerSpacer} />
      </header>

      <main className={styles.arenaMain}>
        <section className={styles.interviewColumn}>
          <div className={styles.interviewIntro}>
            <div>
              <span className={styles.eyebrow}>{scenario.category}</span>

              <h1>{scenario.title}</h1>

              <p>
                Think out loud. Ask questions. Explore the problem before
                jumping to a solution.
              </p>
            </div>

            <div className={styles.interviewTimer}>
              <span>ESTIMATED TIME</span>
              <strong>{scenario.duration}</strong>
            </div>
          </div>

          <div className={styles.scenarioCard}>
            <button
              type="button"
              className={styles.scenarioToggle}
              onClick={() => setIsScenarioOpen((current) => !current)}
            >
              <div>
                <span className={styles.scenarioLabel}>
                  SCENARIO CONTEXT
                </span>
                <strong>{scenario.company}</strong>
              </div>

              <span className={styles.toggleIcon}>
                {isScenarioOpen ? "−" : "+"}
              </span>
            </button>

            <AnimatePresence initial={false}>
              {isScenarioOpen && (
                <motion.div
                  className={styles.scenarioContent}
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.25 }}
                >
                  <p>{scenario.situation}</p>

                  <div className={styles.signalList}>
                    {scenario.signals.map((signal) => (
                      <div className={styles.signalItem} key={signal}>
                        <span />
                        {signal}
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Scenario-only audio controls */}
            <div className={styles.voiceToolbar}>
              <span className={styles.voiceToolbarLabel}>
                Listen to scenario
              </span>

              <div className={styles.voiceToolbarActions}>
                <button
                  type="button"
                  className={styles.voiceToolbarButton}
                  onClick={handleReplayBriefing}
                  disabled={!speechSynthesisSupported}
                >
                  ↻ Replay
                </button>

                <button
                  type="button"
                  className={styles.voiceToolbarButton}
                  onClick={handleToggleScenarioPlayback}
                  disabled={
                    !speechSynthesisSupported ||
                    (!isScenarioSpeaking && !isScenarioPaused)
                  }
                >
                  {isScenarioPaused ? "▶ Resume" : "■ Stop"}
                </button>
              </div>
            </div>
          </div>

          <div className={styles.conversationSection}>
            <div className={styles.conversationHeader}>
              <span>CONVERSATION</span>
              <p>Ask clarifying questions or share your approach.</p>
            </div>

            <div className={styles.messages}>
              <AnimatePresence initial={false}>
                {messages.map((message) => (
                  <motion.div
                    key={message.id}
                    className={`${styles.messageRow} ${
                      message.role === "user"
                        ? styles.userRow
                        : styles.interviewerRow
                    }`}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.25 }}
                  >
                    {message.role === "interviewer" && (
                      <div className={styles.avatar}>AI</div>
                    )}

                    <div
                      className={`${styles.messageBubble} ${
                        message.role === "user"
                          ? styles.userBubble
                          : styles.interviewerBubble
                      }`}
                    >
                      {message.content}

                      {message.role === "interviewer" && (
                        <button
                          type="button"
                          className={styles.messageAudioButton}
                          onClick={() =>
                            speakText(message.content, "reply")
                          }
                          disabled={!speechSynthesisSupported}
                          aria-label="Listen to this interviewer response"
                          title="Listen to this response"
                        >
                          <span aria-hidden="true">🔊</span>
                          <span>Listen</span>
                        </button>
                      )}
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>

              {isThinking && (
                <motion.div
                  className={styles.thinking}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                >
                  <div className={styles.avatar}>AI</div>

                  <div className={styles.thinkingBubble}>
                    <span />
                    <span />
                    <span />
                  </div>
                </motion.div>
              )}
            </div>
          </div>

          {error && (
            <div
              style={{
                marginTop: "16px",
                fontSize: "13px",
              }}
            >
              {error}
            </div>
          )}

          <div className={styles.inputArea}>
            <textarea
              value={input}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask a clarifying question or share your approach..."
              rows={3}
              disabled={isThinking}
            />

            {/* Voice input controls */}
            <div className={styles.voiceControls}>
              <button
                type="button"
                className={`${styles.voiceButton} ${
                  isListening ? styles.voiceButtonListening : ""
                }`}
                onClick={
                  isListening
                    ? handleStopListening
                    : handleStartListening
                }
                disabled={!speechRecognitionSupported || isThinking}
              >
                <span className={styles.voiceButtonIcon}>
                  {isListening ? "■" : "🎙"}
                </span>
                {isListening ? "Stop recording" : "Speak answer"}
              </button>
            </div>

            <div
              className={`${styles.voiceStatus} ${
                isListening ? styles.voiceStatusListening : ""
              }`}
              aria-live="polite"
            >
              <span className={styles.voiceStatusDot} />
              {voiceStatus}
            </div>

            <div className={styles.inputFooter}>
              <span>
                Press Enter to send · Shift + Enter for a new line
              </span>

              <button
                type="button"
                onClick={handleSendMessage}
                disabled={!input.trim() || isThinking}
              >
                {isThinking ? "Thinking..." : "Send"} <span>↑</span>
              </button>
            </div>
          </div>
        </section>

        <aside className={styles.progressColumn}>
          <div className={styles.progressCard}>
            <span className={styles.progressLabel}>
              INTERVIEW PROGRESS
            </span>

            <div className={styles.progressSteps}>
              {progressSteps.map((step) => {
                const isActive = currentStage === step.id;

                return (
                  <motion.div
                    key={step.id}
                    className={
                      isActive
                        ? styles.progressStepActive
                        : styles.progressStep
                    }
                    animate={{
                      opacity: isActive ? 1 : 0.65,
                      x: isActive ? 3 : 0,
                    }}
                    transition={{ duration: 0.25 }}
                  >
                    <span>{step.number}</span>

                    <div>
                      <strong>{step.title}</strong>
                      <p>{step.description}</p>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>

          <div className={styles.tipCard}>
            <span>ARENA TIP</span>
            <p>
              Strong Product Managers ask questions before making
              assumptions. Use the interviewer to understand the
              situation.
            </p>
          </div>
        </aside>
      </main>

      
{showFinishConfirmation && !isEvaluating && (
  <div className={styles.finishModalOverlay}>
    <div
      className={styles.finishModal}
      role="dialog"
      aria-modal="true"
      aria-labelledby="finishModalTitle"
    >
      <div className={styles.finishModalIcon}>✓</div>

      <h2 id="finishModalTitle">Finish your interview?</h2>

      <p>
        Are you sure you want to finish this interview?
        You won't be able to continue answering questions
        after completing it.
      </p>

      {error && (
        <p
          role="alert"
          style={{ color: "#dc2626", marginTop: "12px" }}
        >
          {error}
        </p>
      )}

      <div className={styles.finishModalActions}>
        <button
          type="button"
          className={styles.cancelFinishButton}
          onClick={() => setShowFinishConfirmation(false)}
        >
          Continue Interview
        </button>

        <button
          type="button"
          className={styles.confirmFinishButton}
          onClick={handleFinishInterview}
        >
          Finish Interview
        </button>
      </div>
    </div>
  </div>
)}

{isEvaluating && (
  <div
    className={styles.evaluationOverlay}
    role="status"
    aria-live="polite"
    aria-label="Generating interview feedback"
  >
    <div className={styles.evaluationContent}>
      <div className={styles.evaluationSpinner} />

      <h2>Generating your feedback</h2>

      <p>
        Our AI interviewer is reviewing your performance.
      </p>

      <span>
        Evaluating your answers, insights and decisions...
      </span>

      <div className={styles.evaluationProgress}>
        <div />
      </div>

      <small>Please don't close or refresh this page.</small>
    </div>
  </div>
)}

    </div>
  );
}

export default function ArenaPage() {
  return (
    <Suspense
      fallback={
        <div className={styles.arenaPage}>
          <div
            style={{
              minHeight: "70vh",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            Loading your interview...
          </div>
        </div>
      }
    >
      <ArenaContent />
    </Suspense>
  );
}
