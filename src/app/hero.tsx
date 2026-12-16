"use client";

import Image from "next/image";
import {
  MapPinIcon,
  BriefcaseIcon,
  AcademicCapIcon,
  FolderIcon,
} from "@heroicons/react/24/solid";
import { useEffect, useState, useRef } from "react";

import TypingIndicator from "@/components/typing-indicator";
import { motion } from "framer-motion";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeRaw from "rehype-raw";

interface Message {
  sender: "user" | "ai";
  text: string;
  isTyping?: boolean;
  time?: Date;
}

declare global {
  interface Window {
    SpeechRecognition: any;
    webkitSpeechRecognition: any;
  }
  interface MySpeechRecognitionEvent extends Event {
    readonly resultIndex: number;
    readonly results: MySpeechRecognitionResultList;
  }
  interface MySpeechRecognitionResultList {
    readonly length: number;
    item(index: number): SpeechRecognitionResult;
    [index: number]: SpeechRecognitionResult;
  }
  interface SpeechRecognitionResult {
    readonly isFinal: boolean;
    readonly length: number;
    item(index: number): SpeechRecognitionAlternative;
    [index: number]: SpeechRecognitionAlternative;
  }
  interface SpeechRecognitionAlternative {
    readonly confidence: number;
    readonly transcript: string;
  }
  interface MySpeechRecognitionErrorEvent extends Event {
    readonly error: string;
    readonly message: string;
  }
}

type SpeechRecognition = any;

function Hero() {
  const ai_endpoint = process.env.NEXT_PUBLIC_FLASK_AI_ENDPOINT_CHAT as string;

  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const [isListening, setIsListening] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const recognitionRef = useRef<SpeechRecognition | null>(null);

  useEffect(() => {
    const SpeechRecognition =
      window.SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.lang = "en-US";
      recognition.interimResults = true;
      recognition.continuous = false;
      recognition.onstart = () => {
        setIsListening(true);
      };
      recognition.onend = () => {
        setIsListening(false);
      };
      recognition.onresult = (event: MySpeechRecognitionEvent) => {
        let transcript = "";
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          transcript += event.results[i][0].transcript;
        }
        setInput(transcript);
        if (event.results[event.results.length - 1].isFinal) {
          setTimeout(() => {
            document.getElementById("hidden-submit-btn")?.click();
          }, 300);
        }
      };
      recognition.onerror = (event: MySpeechRecognitionErrorEvent) => {
        console.error("Speech recognition error:", event.error);
        setIsListening(false);
      };
      recognitionRef.current = recognition;
    }
  }, []);

  useEffect(() => {
    const container = chatEndRef.current?.parentElement;
    if (!container) return;

    const isNearBottom =
      container.scrollHeight - container.scrollTop - container.clientHeight <
      100;

    if (isNearBottom) {
      container.scrollTo({
        top: container.scrollHeight,
        behavior: "smooth",
      });
    }
  }, [messages]);

  const startListening = () => {
    if (recognitionRef.current && !isListening) recognitionRef.current.start();
  };

  const [isMuted, setIsMuted] = useState(true);
  const [showSidePortrait, setShowSidePortrait] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const portraitInterval = window.setInterval(() => {
      setShowSidePortrait((showingSidePortrait) => !showingSidePortrait);
    }, 5000);

    return () => window.clearInterval(portraitInterval);
  }, []);

  const typeText = (fullText: string, callback: (text: string) => void) => {
    let index = 0;
    const speed = 20;

    if (!isMuted) {
      try {
        speak(fullText);
      } catch (error) {
        console.warn("Speech synthesis failed:", error);
      }
    }

    const type = () => {
      if (index <= fullText.length) {
        callback(fullText.slice(0, index));
        index++;
        setTimeout(type, speed);
      }
    };

    type();
  };

  const speak = (text: string) => {
    const synth = window.speechSynthesis;
    const speakWithVoice = () => {
      const voices = synth.getVoices();
      const maleVoice = voices.find(
        (v) => v.name.toLowerCase() === "google uk english male",
      );
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = "en-GB";
      if (maleVoice) utterance.voice = maleVoice;
      utterance.pitch = 0.7;
      utterance.rate = 1.09;
      synth.speak(utterance);
    };
    if (synth.getVoices().length === 0) {
      synth.onvoiceschanged = () => {
        synth.onvoiceschanged = null;
        speakWithVoice();
      };
    } else speakWithVoice();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    const now = new Date();
    const userMessage: Message = { sender: "user", text: input, time: now };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setLoading(true);

    let waitTimeout: ReturnType<typeof setTimeout> | null = null;

    try {
      const sleep = (ms: number): Promise<void> =>
        new Promise((resolve) => setTimeout(resolve, ms));

      const fetchAI = async (
        retries: number = 2,
      ): Promise<{ response: string }> => {
        try {
          const res = await fetch(ai_endpoint, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              text: userMessage.text,
            }),
          });

          if (!res.ok) {
            throw new Error(`HTTP ${res.status}`);
          }

          const data: { response?: string } = await res.json();

          if (!data.response) {
            throw new Error("Empty AI response");
          }

          return {
            response: data.response,
          };
        } catch (err) {
          if (retries > 0) {
            console.log(`Retrying AI request... (${retries} retries left)`);

            await sleep(1000);

            return fetchAI(retries - 1);
          }

          throw err;
        }
      };

      waitTimeout = setTimeout(() => {
        setMessages((prev) => [
          ...prev,
          {
            sender: "ai",
            text: "⏳ Please wait patiently while I'm processing your request...",
            time: new Date(),
          },
        ]);
      }, 3000);

      let fullAIResponse: string;

      try {
        const data = await fetchAI(2);
        fullAIResponse = data.response;
      } catch (err) {
        console.error("AI request failed:", err);

        fullAIResponse =
          "⚠️ Sorry, I couldn't get a response from the AI. Please try again in a moment.";
      }

      if (waitTimeout) {
        clearTimeout(waitTimeout);
        waitTimeout = null;
      }

      setMessages((prev) => [
        ...prev,
        { sender: "ai", text: "", isTyping: true, time: new Date() },
      ]);
      await new Promise((resolve) => setTimeout(resolve, 1500));
      typeText(fullAIResponse, (typedText) => {
        setMessages((prev) => {
          const updated = [...prev];
          const last = updated[updated.length - 1];
          if (last && last.sender === "ai")
            updated[updated.length - 1] = {
              ...last,
              text: typedText,
              isTyping: false,
            };
          return updated;
        });
      });
    } catch {
      if (waitTimeout) clearTimeout(waitTimeout);
      setMessages((prev) => [
        ...prev,
        {
          sender: "ai",
          text: "⚠️ Error fetching AI response.",
          time: new Date(),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const fullText = "SOFTWARE DEVELOPER";
  const [displayedText, setDisplayedText] = useState("");

  useEffect(() => {
    let index = 0;
    const interval = setInterval(() => {
      setDisplayedText(fullText.slice(0, index + 1));
      index++;
      if (index >= fullText.length) clearInterval(interval);
    }, 100);
    return () => clearInterval(interval);
  }, []);

  return (
    <header className="bg-paper">
      {/* ── AI Chat Panel ── */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.5, delay: 0.05 }}
      >
        <section className="mx-auto max-w-6xl px-5 pt-4 md:px-8 md:pt-5">
          {/* Chat header */}
          <button
            type="button"
            onClick={() => setChatOpen((open) => !open)}
            aria-expanded={chatOpen}
            aria-controls="ai-jem-chat"
            className="ml-auto flex max-w-full items-center gap-3 rounded-full border border-gray-200/80 bg-surface/80 py-2 pl-2 pr-4 text-left shadow-sm transition hover:border-gray-300 hover:bg-surface focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-900"
          >
            <div className="relative shrink-0">
              <Image
                width={1024}
                height={1024}
                alt="AI JEM"
                src="/image/ai-bot.webp"
                className="h-9 w-9 rounded-full object-cover ring-1 ring-gray-200"
                priority
              />

              {/* Online status dot */}
              <span className="absolute -bottom-0.5 -right-0.5 flex h-3 w-3 items-center justify-center">
                {/* pulse ring */}
                <span className="absolute inline-flex h-full w-full rounded-full bg-gray-400 opacity-75 animate-ping" />

                {/* solid dot */}
                <span className="relative inline-flex h-3 w-3 rounded-full bg-gray-700 border-2 border-surface" />
              </span>
            </div>

            <div>
              <p className="text-[12px] font-bold leading-none text-gray-900">
                AI JEM
              </p>
              <p className="mt-1 text-[10px] font-medium text-gray-500">
                Ask about my work
              </p>
            </div>
            <span className="ml-2 inline-flex items-center gap-1.5 text-xs font-bold text-gray-900">
              {chatOpen ? "Close" : "Chat"}
              <span aria-hidden="true">{chatOpen ? "−" : "+"}</span>
            </span>
          </button>

          {/* Messages */}
          {chatOpen && <div id="ai-jem-chat" className="mx-auto mt-3 max-w-2xl rounded-3xl border border-gray-200 bg-surface p-4 shadow-xl shadow-gray-900/5 md:p-5">
          <div
            className="relative bg-gray-50 border border-gray-200 rounded-2xl p-4 min-h-[72px] max-h-64 overflow-y-auto overflow-x-hidden"
            style={{
              backgroundImage:
                "radial-gradient(circle, #d1d5db 1px, transparent 1px)",
              backgroundSize: "16px 16px",
            }}
          >
            {" "}
            {messages.length === 0 && (
              <div className="flex items-center justify-center min-h-[40px]">
                <p className="text-center text-gray-500 text-[12px] md:text-[13px]">
                  Ask me about myself, work and experiences...
                </p>
              </div>
            )}
            {messages.map((msg, idx) => (
              <motion.div
                key={idx}
                initial={{
                  opacity: 0,
                  x: msg.sender === "user" ? 20 : -20,
                  y: 4,
                }}
                animate={{
                  opacity: 1,
                  x: 0,
                  y: 0,
                }}
                transition={{
                  duration: 0.25,
                  ease: "easeOut",
                }}
                className={`mb-4 flex items-start ${
                  msg.sender === "user" ? "justify-end" : "justify-start"
                }`}
              >
                {/* AI Avatar */}
                {msg.sender !== "user" && (
                  <Image
                    src="/image/ai-bot.webp"
                    alt="AI"
                    width={28}
                    height={28}
                    className="mr-2 mt-0.5 rounded-full border border-gray-200 flex-shrink-0"
                  />
                )}

                <div
                  className={`flex flex-col ${
                    msg.sender === "user"
                      ? "items-end max-w-[75%]"
                      : "items-start max-w-[80%]"
                  }`}
                >
                  {/* Chat Bubble */}
                  <div
                    className={`px-3.5 py-2.5 text-[12px] md:text-[13px] leading-relaxed border ${
                      msg.sender === "user"
                        ? "border-gray-300 bg-black text-white rounded-2xl rounded-br-md"
                        : "border-gray-200 bg-surface text-gray-700 rounded-2xl rounded-bl-md"
                    }`}
                  >
                    {msg.isTyping ? (
                      <TypingIndicator />
                    ) : (
                      <div
                        className="
                prose prose-sm max-w-none
                text-[12px] md:text-[13px] leading-relaxed

                [&_table]:w-full
                [&_table]:border-collapse
                [&_table]:text-[12px]
                [&_table]:my-2
                [&_table]:table-fixed
                [&_table]:max-w-full

                [&_th]:border
                [&_th]:border-gray-200
                [&_th]:bg-gray-50
                [&_th]:px-2
                [&_th]:py-1
                [&_th]:text-left

                [&_td]:border
                [&_td]:border-gray-200
                [&_td]:px-2
                [&_td]:py-1
                [&_td]:align-top
                [&_td]:break-words

                [&_th]:break-words

                [&_ul]:list-disc
                [&_ul]:pl-4
                [&_ul]:my-1

                [&_ol]:list-decimal
                [&_ol]:pl-4
                [&_ol]:my-1

                [&_p]:my-1
                [&_p]:break-words

                [&_li]:break-words

                [&_strong]:font-semibold

                [&_h1]:text-sm
                [&_h1]:font-bold
                [&_h1]:mt-2

                [&_h2]:text-sm
                [&_h2]:font-bold
                [&_h2]:mt-2

                [&_h3]:text-[12px] md:[&_h3]:text-[13px]
                [&_h3]:font-semibold
                [&_h3]:mt-1.5

                [&_a]:break-all
                [&_a]:text-gray-700
                [&_a]:underline
              "
                      >
                        <ReactMarkdown
                          remarkPlugins={[remarkGfm]}
                          rehypePlugins={[rehypeRaw]}
                        >
                          {msg.text}
                        </ReactMarkdown>
                      </div>
                    )}
                  </div>

                  {/* Timestamp */}
                  <div
                    className={`mt-1 flex items-center gap-1 text-[10px] text-gray-400 ${
                      msg.sender === "user" ? "mr-1" : "ml-1"
                    }`}
                  >
                    <span>
                      {msg.time instanceof Date
                        ? msg.time.toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                            hour12: true,
                          })
                        : ""}
                    </span>

                    {msg.sender === "user" && (
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="w-3 h-3 text-gray-400"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={2.5}
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M5 13l4 4L19 7"
                        />
                      </svg>
                    )}
                  </div>
                </div>

                {/* User Avatar */}
                {msg.sender === "user" && (
                  <div className="ml-2 mt-0.5 w-7 h-7 rounded-full border border-gray-200 bg-surface flex items-center justify-center flex-shrink-0">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="w-4 h-4 text-gray-500"
                      viewBox="0 0 24 24"
                      fill="currentColor"
                    >
                      <path
                        fillRule="evenodd"
                        d="M7.5 6a4.5 4.5 0 1 1 9 0A4.5 4.5 0 0 1 7.5 6ZM3.751 20.105a8.25 8.25 0 0 1 16.498 0 .75.75 0 0 1-.437.695A18.683 18.683 0 0 1 12 22.5c-2.786 0-5.433-.608-7.812-1.7a.75.75 0 0 1-.437-.695Z"
                        clipRule="evenodd"
                      />
                    </svg>
                  </div>
                )}
              </motion.div>
            ))}
            <div ref={chatEndRef} />
          </div>

          {/* Listening indicator */}
          {isListening && (
            <div className="flex items-center gap-2 mt-2 text-gray-700 text-[12px] font-medium px-1">
              <span className="w-1.5 h-1.5 bg-gray-500 rounded-full animate-pulse" />
              Listening...
            </div>
          )}

          {/* Input bar */}
          <form
            onSubmit={handleSubmit}
            className="mt-3 flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-xl px-3 py-2"
          >
            <input
              type="text"
              placeholder="Type something..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={loading}
              className="flex-1 bg-transparent text-[12px] md:text-[13px] text-gray-800 placeholder-gray-400 outline-none min-w-0"
            />
            {/* Mic */}
            <button
              type="button"
              onClick={startListening}
              disabled={isListening}
              className={`p-1.5 rounded-lg transition-colors disabled:opacity-40 ${isListening ? "text-gray-700" : "text-gray-400 hover:text-gray-700 hover:bg-gray-200"}`}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth="1.5"
                stroke="currentColor"
                className="w-4 h-4"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 18.75a6 6 0 0 0 6-6v-1.5m-6 7.5a6 6 0 0 1-6-6v-1.5m6 7.5v3.75m-3.75 0h7.5M12 15.75a3 3 0 0 1-3-3V4.5a3 3 0 1 1 6 0v8.25a3 3 0 0 1-3 3Z"
                />
              </svg>
            </button>
            {/* Send */}
            <button
              type="submit"
              disabled={loading}
              className="bg-gray-900 hover:bg-gray-700 disabled:opacity-40 text-white p-1.5 rounded-lg transition-colors"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={1.5}
                stroke="currentColor"
                className="w-4 h-4"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M6 12 3.269 3.125A59.769 59.769 0 0 1 21.485 12 59.768 59.768 0 0 1 3.27 20.875L5.999 12Zm0 0h7.5"
                />
              </svg>
            </button>
            <button
              id="hidden-submit-btn"
              type="submit"
              style={{ display: "none" }}
            >
              Auto Submit
            </button>
          </form>
          </div>}
        </section>
      </motion.div>

      {/* ── Thin divider ── */}
      <div className="max-w-5xl mx-auto px-6">
        <div className="h-px bg-gray-100 my-2" />
      </div>

      {/* ── Profile Section ── */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.5, delay: 0.5 }}
      >
        <div className="container mx-auto grid min-h-[72vh] w-full max-w-6xl grid-cols-1 items-center gap-10 px-5 py-12 md:px-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-8 lg:py-16">
          {/* Left — Info */}
          <div className="order-2 flex flex-col items-center text-center lg:order-1 lg:items-start lg:text-left">
            <hr className="mb-6 border-gray-100 w-full lg:hidden" />

            {/* Name block */}
            <p className="mb-3 inline-flex items-center gap-2 rounded-full border border-gray-300 bg-surface/70 px-3.5 py-1.5 text-[10px] font-bold uppercase tracking-[0.13em] text-gray-950">
              <span className="h-1.5 w-1.5 rounded-full bg-gray-900" />
              Software developer · Southern Leyte, PH
            </p>
            <h1 className="mb-2 text-5xl font-extrabold leading-[0.95] tracking-[-0.06em] text-gray-950 sm:text-6xl md:text-7xl xl:text-[5.5rem]">
              Jemuel
              <span className="block text-gray-900">Cadayona</span>
            </h1>
            <p className="mb-5 font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-gray-500">
              {displayedText}
              <span className="animate-pulse text-gray-800">|</span>
            </p>

            <p className="mb-6 max-w-xl text-[15px] leading-7 text-gray-600 md:text-base">
              I design and build useful digital products—from polished web
              experiences to the systems that help teams get important work
              done.
            </p>

            {/* Role cards */}
            <div className="mb-6 grid w-full max-w-xl gap-2 sm:grid-cols-2">
              <div className="flex items-center gap-3 rounded-2xl border border-gray-200/80 bg-surface/75 px-4 py-3 text-left">
                <MapPinIcon className="h-4 w-4 shrink-0 text-gray-900" />
                <div>
                  <p className="mb-0.5 text-[9px] font-bold uppercase tracking-[0.12em] text-gray-400">
                    OFFICE
                  </p>
                  <p className="text-xs font-bold leading-5 text-gray-800">
                    Provincial Systems Administrators Office
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3 rounded-2xl border border-gray-200/80 bg-surface/75 px-4 py-3 text-left">
                <BriefcaseIcon className="h-4 w-4 shrink-0 text-gray-900" />
                <div>
                  <p className="mb-0.5 text-[9px] font-bold uppercase tracking-[0.12em] text-gray-400">
                    DESIGNATION
                  </p>
                  <p className="text-xs leading-5 text-gray-800">
                    Software Developer · Consultant
                  </p>
                </div>
              </div>
            </div>

            <div className="mb-5 h-px w-full max-w-xl bg-gray-200/80" />

            {/* Details */}
            <div className="mb-7 flex flex-col items-start gap-2.5">
              <div className="flex items-center gap-3">
                <MapPinIcon className="h-3.5 w-3.5 shrink-0 text-gray-900" />
                <span className="text-[13px] text-gray-500">
                  Capitol Site, Southern Leyte PH
                </span>
              </div>
              <div className="flex items-center gap-3">
                <AcademicCapIcon className="h-3.5 w-3.5 shrink-0 text-gray-900" />
                <span className="text-[13px] text-gray-500">
                  Graduated, Cum Laude (BSIT)
                </span>
              </div>
              <div className="flex items-center gap-3">
                <FolderIcon className="h-3.5 w-3.5 shrink-0 text-gray-900" />
                <a
                  href="/resume/CADAYONA RESUME - Aug 25, 2026.pdf"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[13px] text-gray-800 font-medium underline underline-offset-4 hover:text-gray-500 transition-colors"
                >
                  My Resume
                </a>
              </div>
            </div>

            <div className="flex flex-wrap justify-center gap-3 lg:justify-start">
              <a
                href="/work#projects"
                className="inline-flex items-center gap-2 rounded-full bg-gray-950 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-gray-900/10 transition hover:-translate-y-0.5 hover:bg-gray-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-900"
              >
                View selected work
                <span aria-hidden="true">↗</span>
              </a>
              <a
                href="/work#contact"
                className="inline-flex items-center rounded-full border border-gray-300 bg-surface/70 px-5 py-3 text-sm font-bold text-gray-800 transition hover:-translate-y-0.5 hover:border-gray-400 hover:bg-surface focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-900"
              >
                Let&apos;s talk
              </a>
            </div>
          </div>

          {/* Right — Photo, transparent bg, no frame */}
          <div className="flex flex-col items-center order-1 lg:order-2">
            <div className="relative isolate">
              {/* Ambient blob */}
              <div className="absolute inset-0 -z-10 scale-90 translate-y-4 rounded-full bg-gray-100 blur-2xl opacity-80" />

              {/* Large solid circle ring */}
              <div className="absolute inset-0 -z-10 m-auto w-[280px] h-[280px] lg:w-[380px] lg:h-[380px] rounded-full border-2 border-gray-100 lg:border-gray-200 hidden lg:block" />

              {/* Dashed outer ring */}
              <div className="absolute inset-0 -z-10 m-auto w-[310px] h-[310px] lg:w-[420px] lg:h-[420px] rounded-full border border-dashed border-gray-200 lg:border-gray-300 opacity-80 hidden lg:block" />

              {/* Floating accent circles */}
              <div className="absolute top-8 -right-4 -z-10 w-16 h-16 rounded-full bg-gray-100 opacity-90" />
              <div className="absolute bottom-12 -left-4 -z-10 w-10 h-10 rounded-full bg-gray-200 opacity-90" />

              {/* Dot grid top-right */}
              <div
                className="absolute top-0 right-0 w-24 h-24 z-0 opacity-55"
                style={{
                  backgroundImage:
                    "radial-gradient(circle, #9ca3af 1px, transparent 1px)",
                  backgroundSize: "10px 10px",
                }}
              />

              {/* Dot grid bottom-left */}
              <div
                className="absolute bottom-0 left-0 w-20 h-20 z-0 opacity-40"
                style={{
                  backgroundImage:
                    "radial-gradient(circle, #9ca3af 1px, transparent 1px)",
                  backgroundSize: "10px 10px",
                }}
              />

              {/* Image (always above background layers) */}
              <div
                className="relative"
                onMouseEnter={() => setShowSidePortrait(true)}
              >
                <div className="absolute inset-0 -z-10 scale-90 translate-y-4 rounded-full bg-gray-100 blur-2xl opacity-80" />
                <div className="absolute inset-0 -z-10 m-auto w-[280px] h-[280px] lg:w-[380px] lg:h-[380px] rounded-full border-2 border-gray-100 lg:border-gray-200 hidden lg:block" />
                <div className="absolute inset-0 -z-10 m-auto w-[310px] h-[310px] lg:w-[420px] lg:h-[420px] rounded-full border border-dashed border-gray-200 lg:border-gray-300 opacity-80 hidden lg:block" />
                <div className="absolute top-8 -right-4 -z-10 w-16 h-16 rounded-full bg-gray-100 opacity-90" />
                <div className="absolute bottom-12 -left-4 -z-10 w-10 h-10 rounded-full bg-gray-200 opacity-90" />

                <div
                  className="absolute top-0 right-0 w-24 h-24 -z-10 opacity-25"
                  style={{
                    backgroundImage:
                      "radial-gradient(circle, #9ca3af 1px, transparent 1px)",
                    backgroundSize: "10px 10px",
                  }}
                />
                <div
                  className="absolute bottom-0 left-0 w-20 h-20 -z-10 opacity-20"
                  style={{
                    backgroundImage:
                      "radial-gradient(circle, #9ca3af 1px, transparent 1px)",
                    backgroundSize: "10px 10px",
                  }}
                />

                <Image
                  width={1024}
                  height={1024}
                  alt="Jemuel Cadayona, front-facing portrait"
                  src="/image/me-2.png"
                  className={`h-[18rem] sm:h-[22rem] lg:h-[30rem] w-auto mx-auto object-contain drop-shadow-xl relative
               transition-opacity duration-500 ease-in-out ${
                 showSidePortrait ? "opacity-0" : "opacity-100"
               }`}
                  priority
                />
                <Image
                  width={1024}
                  height={1024}
                  alt="Jemuel Cadayona, upward-gazing portrait"
                  src="/image/me.png"
                  className="h-[18rem] sm:h-[22rem] lg:h-[30rem] w-auto mx-auto object-contain drop-shadow-xl
               absolute inset-0 m-auto
               transition-opacity duration-500 ease-in-out"
                  style={{ opacity: showSidePortrait ? 1 : 0 }}
                />
              </div>
            </div>

          </div>
        </div>
      </motion.div>
    </header>
  );
}

export default Hero;
