"use client";

import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  ArrowUpIcon,
  MicrophoneIcon,
  SparklesIcon,
  TrashIcon,
  XMarkIcon,
} from "@heroicons/react/24/outline";
import { FormEvent, useCallback, useEffect, useRef, useState } from "react";
import TypingIndicator from "@/components/typing-indicator";

type Message = {
  id: number;
  sender: "user" | "ai";
  text: string;
  time: Date;
  isTyping?: boolean;
};

type RecognitionAlternative = { transcript: string };
type RecognitionResult = ArrayLike<RecognitionAlternative> & { isFinal: boolean };
type RecognitionEvent = Event & {
  resultIndex: number;
  results: ArrayLike<RecognitionResult>;
};
type RecognitionErrorEvent = Event & { error: string };

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onstart: (() => void) | null;
  onend: (() => void) | null;
  onresult: ((event: RecognitionEvent) => void) | null;
  onerror: ((event: RecognitionErrorEvent) => void) | null;
  start: () => void;
  abort: () => void;
}

interface SpeechRecognitionWindow extends Window {
  SpeechRecognition?: new () => SpeechRecognitionLike;
  webkitSpeechRecognition?: new () => SpeechRecognitionLike;
}

type ChatResponse = { response?: string };
type ConversationTurn = { role: "user" | "assistant"; content: string };

const AI_ENDPOINT = process.env.NEXT_PUBLIC_FLASK_AI_ENDPOINT_CHAT || "/api/ai";
const QUICK_PROMPTS = [
  "Tell me about your projects",
  "What tools do you use?",
  "Tell me about your experience",
];

async function requestAnswer(
  question: string,
  history: ConversationTurn[],
  signal: AbortSignal,
) {
  let lastError: unknown;

  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      const response = await fetch(AI_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          AI_ENDPOINT === "/api/ai"
            ? { text: question, history }
            : { text: question },
        ),
        signal,
      });

      if (!response.ok) {
        lastError = new Error(`AI request failed with status ${response.status}`);
        if (response.status >= 400 && response.status < 500 && response.status !== 408) {
          break;
        }
        throw lastError;
      }

      const data = (await response.json()) as ChatResponse;
      if (!data.response?.trim()) throw new Error("AI response unavailable");

      return data.response.trim();
    } catch (error) {
      lastError = error;
      if (signal.aborted || attempt === 2) break;
      await new Promise((resolve) => window.setTimeout(resolve, 650 * (attempt + 1)));
    }
  }

  throw lastError ?? new Error("AI response unavailable");
}

export function AIChatbox() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);
  const [listening, setListening] = useState(false);
  const [voiceError, setVoiceError] = useState("");

  const messageId = useRef(0);
  const transcriptRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const requestRef = useRef<AbortController | null>(null);
  const mountedRef = useRef(false);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      requestRef.current?.abort();
    };
  }, []);

  useEffect(() => {
    const SpeechRecognition = (window as SpeechRecognitionWindow).SpeechRecognition
      ?? (window as SpeechRecognitionWindow).webkitSpeechRecognition;
    if (!SpeechRecognition) return;

    const recognition = new SpeechRecognition();
    recognition.lang = "en-US";
    recognition.interimResults = true;
    recognition.continuous = false;
    recognition.onstart = () => {
      setListening(true);
      setVoiceError("");
    };
    recognition.onend = () => setListening(false);
    recognition.onerror = (event) => {
      setListening(false);
      setVoiceError(
        event.error === "not-allowed"
          ? "Allow microphone access to use voice input."
          : "Voice input stopped. You can type your message instead.",
      );
    };
    recognition.onresult = (event) => {
      let transcript = "";
      for (let index = event.resultIndex; index < event.results.length; index += 1) {
        transcript += event.results[index]?.[0]?.transcript ?? "";
      }
      setInput(transcript);

      if (event.results[event.results.length - 1]?.isFinal) {
        window.setTimeout(() => formRef.current?.requestSubmit(), 120);
      }
    };

    recognitionRef.current = recognition;
    return () => {
      recognition.onresult = null;
      recognition.abort();
      recognitionRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (open) {
      const frame = window.requestAnimationFrame(() => inputRef.current?.focus());
      return () => window.cancelAnimationFrame(frame);
    }
    return undefined;
  }, [open]);

  const closeChat = useCallback(() => {
    recognitionRef.current?.abort();
    setListening(false);
    setOpen(false);
    toggleRef.current?.focus();
  }, []);

  useEffect(() => {
    if (!open) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        closeChat();
      }
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [open, closeChat]);

  useEffect(() => {
    const viewport = transcriptRef.current;
    if (!open || !viewport) return;
    viewport.scrollTo({ top: viewport.scrollHeight, behavior: "smooth" });
  }, [messages, open]);

  const sendMessage = async (question: string) => {
    const trimmedQuestion = question.trim();
    if (!trimmedQuestion || loading) return;

    const userMessageId = ++messageId.current;
    const assistantMessageId = ++messageId.current;
    const history = messages
      .filter((message) => !message.isTyping && message.text.trim())
      .slice(-8)
      .map((message) => ({
        role: message.sender === "ai" ? "assistant" as const : "user" as const,
        content: message.text,
      }));
    const now = new Date();
    setMessages((current) => [
      ...current,
      { id: userMessageId, sender: "user", text: trimmedQuestion, time: now },
      {
        id: assistantMessageId,
        sender: "ai",
        text: "",
        time: new Date(),
        isTyping: true,
      },
    ]);
    setInput("");
    setVoiceError("");
    setLoading(true);

    const controller = new AbortController();
    requestRef.current?.abort();
    requestRef.current = controller;

    try {
      const answer = await requestAnswer(trimmedQuestion, history, controller.signal);
      if (!mountedRef.current) return;
      setMessages((current) =>
        current.map((message) =>
          message.id === assistantMessageId
            ? { ...message, text: answer, time: new Date(), isTyping: false }
            : message,
        ),
      );
    } catch {
      if (!mountedRef.current || controller.signal.aborted) return;
      setMessages((current) =>
        current.map((message) =>
          message.id === assistantMessageId
            ? {
                ...message,
                text: "I couldn’t connect just now. Please try again in a moment.",
                time: new Date(),
                isTyping: false,
              }
            : message,
        ),
      );
    } finally {
      if (mountedRef.current) setLoading(false);
      if (requestRef.current === controller) requestRef.current = null;
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void sendMessage(input);
  };

  const startListening = () => {
    if (listening || loading) return;
    if (!recognitionRef.current) {
      setVoiceError("Voice input is not available in this browser. Please type your message.");
      return;
    }
    try {
      recognitionRef.current.start();
    } catch {
      setVoiceError("Voice input could not start. Please type your message.");
    }
  };

  const formatTime = (time: Date) =>
    time.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.4, delay: 0.05 }}
    >
      <button
        ref={toggleRef}
        type="button"
        onClick={() => (open ? closeChat() : setOpen(true))}
        aria-expanded={open}
        aria-controls={open ? "ai-jem-chat" : undefined}
        className="ml-auto flex max-w-full items-center gap-3 rounded-full border border-gray-200 bg-surface/90 py-2 pl-2 pr-4 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-gray-400 hover:shadow-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-900"
      >
        <span className="relative shrink-0">
          <Image
            width={1024}
            height={1024}
            alt=""
            src="/image/ai-bot.webp"
            className="h-10 w-10 rounded-full object-cover ring-1 ring-gray-200"
            priority
          />
          <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-surface bg-gray-700" />
        </span>
        <span className="min-w-0">
          <span className="block text-[12px] font-bold leading-none text-gray-950">AI JEM</span>
          <span className="mt-1 block text-[10px] font-medium text-gray-500">
            Ask about my work
          </span>
        </span>
        <span className="ml-2 inline-flex items-center gap-1.5 rounded-full bg-gray-100 px-3 py-1.5 text-[11px] font-bold text-gray-900">
          {open ? "Close" : "Chat"}
          <span aria-hidden="true">{open ? "−" : "+"}</span>
        </span>
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.section
            id="ai-jem-chat"
            role="region"
            aria-label="Chat with AI JEM"
            initial={{ opacity: 0, y: -8, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.99 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="mx-auto mt-4 w-full max-w-2xl overflow-hidden rounded-[1.75rem] border border-gray-200 bg-surface shadow-2xl shadow-gray-900/10"
          >
            <header className="flex items-center justify-between gap-3 border-b border-gray-200 px-4 py-3 md:px-5">
              <div className="flex min-w-0 items-center gap-3">
                <Image
                  src="/image/ai-bot.webp"
                  alt=""
                  width={40}
                  height={40}
                  className="h-10 w-10 shrink-0 rounded-xl object-cover ring-1 ring-gray-200"
                />
                <div className="min-w-0">
                  <p className="text-sm font-bold tracking-tight text-gray-950">AI JEM</p>
                  <p className="mt-0.5 text-[11px] text-gray-500">
                    Portfolio assistant · {loading ? "Thinking…" : "Ready to help"}
                  </p>
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-1">
                <button
                  type="button"
                  onClick={() => setMessages([])}
                  disabled={messages.length === 0 || loading}
                  aria-label="Clear conversation"
                  title="Clear conversation"
                  className="grid h-9 w-9 place-items-center rounded-full text-gray-500 transition hover:bg-gray-100 hover:text-gray-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-gray-500 disabled:cursor-not-allowed disabled:opacity-35"
                >
                  <TrashIcon className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={closeChat}
                  aria-label="Close chat"
                  className="grid h-9 w-9 place-items-center rounded-full text-gray-500 transition hover:bg-gray-100 hover:text-gray-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-gray-500"
                >
                  <XMarkIcon className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>
            </header>

            <div
              ref={transcriptRef}
              role="log"
              aria-live="polite"
              aria-relevant="additions text"
              aria-label="Conversation"
              className="flex min-h-56 max-h-80 flex-col gap-3 overflow-y-auto bg-paper-soft px-4 py-5 md:px-5"
            >
              {messages.length === 0 ? (
                <div className="my-auto flex flex-col items-center py-2 text-center">
                  <span className="mb-3 grid h-11 w-11 place-items-center rounded-2xl border border-gray-200 bg-surface text-gray-900 shadow-sm">
                    <SparklesIcon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <p className="text-sm font-bold text-gray-950">What would you like to know?</p>
                  <p className="mt-1 max-w-sm text-xs leading-5 text-gray-500">
                    Ask about my projects, technology stack, or experience.
                  </p>
                  <div className="mt-4 flex flex-wrap justify-center gap-2">
                    {QUICK_PROMPTS.map((prompt) => (
                      <button
                        key={prompt}
                        type="button"
                        onClick={() => {
                          setInput(prompt);
                          inputRef.current?.focus();
                        }}
                        className="rounded-full border border-gray-200 bg-surface px-3 py-2 text-[11px] font-semibold text-gray-700 transition hover:border-gray-400 hover:text-gray-950 focus-visible:outline focus-visible:outline-2 focus-visible:outline-gray-500"
                      >
                        {prompt}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                messages.map((message) => (
                  <motion.div
                    key={message.id}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.18, ease: "easeOut" }}
                    className={`flex items-end gap-2 ${message.sender === "user" ? "justify-end" : "justify-start"}`}
                  >
                    {message.sender === "ai" && (
                      <Image
                        src="/image/ai-bot.webp"
                        alt=""
                        width={28}
                        height={28}
                        className="mb-4 h-7 w-7 shrink-0 rounded-lg object-cover ring-1 ring-gray-200"
                      />
                    )}
                    <div className={`flex max-w-[88%] flex-col ${message.sender === "user" ? "items-end" : "items-start"}`}>
                      <div
                        className={`rounded-2xl border px-3.5 py-2.5 text-[13px] leading-6 ${
                          message.sender === "user"
                            ? "rounded-br-md border-gray-900 bg-gray-950 text-white"
                            : "rounded-bl-md border-gray-200 bg-surface text-gray-700"
                        }`}
                      >
                        {message.isTyping ? (
                          <span aria-label="AI JEM is typing"><TypingIndicator /></span>
                        ) : (
                          <div className="break-words [&_a]:font-semibold [&_a]:text-gray-900 [&_a]:underline [&_a]:underline-offset-2 [&_h1]:my-2 [&_h1]:text-sm [&_h1]:font-bold [&_h2]:my-2 [&_h2]:text-sm [&_h2]:font-bold [&_h3]:my-1 [&_h3]:font-semibold [&_li]:my-0.5 [&_ol]:my-2 [&_ol]:list-decimal [&_ol]:pl-5 [&_p]:my-1 [&_strong]:font-bold [&_table]:my-2 [&_table]:w-full [&_td]:break-words [&_td]:border [&_td]:border-gray-200 [&_td]:p-1.5 [&_th]:border [&_th]:border-gray-200 [&_th]:bg-gray-100 [&_th]:p-1.5 [&_th]:text-left [&_ul]:my-2 [&_ul]:list-disc [&_ul]:pl-5">
                            <ReactMarkdown remarkPlugins={[remarkGfm]}>
                              {message.text}
                            </ReactMarkdown>
                          </div>
                        )}
                      </div>
                      <span className="mt-1 px-1 text-[10px] text-gray-400">
                        {formatTime(message.time)}
                      </span>
                    </div>
                    {message.sender === "user" && (
                      <span aria-hidden="true" className="mb-4 grid h-7 w-7 shrink-0 place-items-center rounded-lg border border-gray-200 bg-surface text-[10px] font-bold text-gray-600">
                        You
                      </span>
                    )}
                  </motion.div>
                ))
              )}
            </div>

            <div className="border-t border-gray-200 bg-surface p-3 md:p-4">
              <form
                ref={formRef}
                onSubmit={handleSubmit}
                className="flex items-center gap-2 rounded-2xl border border-gray-200 bg-gray-50 p-1.5 pl-3 transition focus-within:border-gray-400 focus-within:ring-2 focus-within:ring-gray-200"
              >
                <input
                  ref={inputRef}
                  type="text"
                  aria-label="Ask AI JEM a question"
                  placeholder="Ask about a project, skill, or experience…"
                  value={input}
                  maxLength={2000}
                  onChange={(event) => setInput(event.target.value)}
                  disabled={loading}
                  autoComplete="off"
                  className="min-w-0 flex-1 bg-transparent py-2 text-sm text-gray-900 outline-none placeholder:text-gray-400 disabled:opacity-60"
                />
                <button
                  type="button"
                  onClick={startListening}
                  disabled={loading || listening}
                  aria-label={listening ? "Listening" : "Use voice input"}
                  title={listening ? "Listening" : "Use voice input"}
                  className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-gray-500 disabled:cursor-not-allowed disabled:opacity-40 ${listening ? "bg-gray-200 text-gray-950" : "text-gray-500 hover:bg-gray-200 hover:text-gray-950"}`}
                >
                  <MicrophoneIcon className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="submit"
                  disabled={loading || !input.trim()}
                  aria-label={loading ? "Waiting for AI response" : "Send message"}
                  className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-gray-950 text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-gray-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-900 disabled:translate-y-0 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ArrowUpIcon className="h-4 w-4" aria-hidden="true" />
                </button>
              </form>
              <div className="mt-2 flex min-h-4 items-center justify-between gap-2 px-1">
                <p aria-live="polite" className="text-[10px] text-gray-400">
                  {voiceError || (listening ? "Listening… speak your question" : "AI JEM can answer questions about this portfolio")}
                </p>
                <span className="shrink-0 text-[10px] text-gray-400">
                  {input.length > 1500 ? `${input.length}/2000` : "Esc to close"}
                </span>
              </div>
            </div>
          </motion.section>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

export default AIChatbox;
