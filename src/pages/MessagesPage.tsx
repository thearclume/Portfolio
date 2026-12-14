import React, { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowUp,
  Check,
  Copy,
  LogOut,
  Mail,
  Trash2,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { AuthFormCard } from "../components/AuthFormCard";
import { ArclumeMark } from "../components/ArclumeMark";
import { PageTransition } from "../components/PageTransition";
import { PROFILE } from "../data/profile";

const QUICK_STARTERS = [
  "Hey Manutej, wanted to say hi!",
  "Saw your GitHub — let's talk about your projects.",
  "Interested in Cloud / DevOps / Cybersecurity.",
] as const;

function formatTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function getInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export function MessagesPage() {
  const { user, messages, signIn, signOut, sendMessage, clearMessages } =
    useAuth();
  const [draft, setDraft] = useState("");
  const [copied, setCopied] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const shouldReduceMotion = useReducedMotion();

  const visitorMessages = useMemo(
    () => messages.filter((m) => m.sender === "visitor"),
    [messages]
  );

  useEffect(() => {
    bottomRef.current?.scrollIntoView({
      behavior: shouldReduceMotion ? "auto" : "smooth",
    });
  }, [messages.length, shouldReduceMotion]);

  const handleSend = () => {
    const trimmed = draft.trim();
    if (!trimmed) return;
    sendMessage(trimmed);
    setDraft("");
    inputRef.current?.focus();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const buildTranscript = () => {
    if (!user) return "";
    const lines = visitorMessages.map(
      (m) => `[${formatTime(m.createdAt)}] ${user.name}: ${m.text}`
    );
    return `From: ${user.name} (${user.email})\n\n${lines.join("\n")}`;
  };

  const handleCopyTranscript = async () => {
    if (!visitorMessages.length) return;
    try {
      await navigator.clipboard.writeText(buildTranscript());
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard errors
    }
  };

  const mailtoTranscriptHref = useMemo(() => {
    if (!user || visitorMessages.length === 0) {
      return `mailto:${PROFILE.email}`;
    }
    const body = buildTranscript();
    return `mailto:${PROFILE.email}?subject=${encodeURIComponent(
      `ARCLUME Direct Chat from ${user.name}`
    )}&body=${encodeURIComponent(body)}`;
  }, [user, visitorMessages]);

  return (
    <PageTransition>
      <div className="space-y-8">
        <header className="space-y-3">
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#1DB954]">
            Direct Chat · In-Web Messaging
          </p>
          <h1 className="text-3xl font-semibold tracking-[-0.025em] text-white sm:text-4xl">
            Text Manutej directly.
          </h1>
          <p className="max-w-2xl text-sm text-[#A7A7A7] sm:text-base">
            {user
              ? "You're signed in inside ARCLUME. Send messages right here in your thread or forward the conversation to my inbox anytime."
              : "Enter your name and email to enter your personal messaging room inside ARCLUME."}
          </p>
        </header>

        <AnimatePresence mode="wait">
          {!user ? (
            <motion.div
              key="auth-gate"
              initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: shouldReduceMotion ? 0 : -8 }}
              transition={{ duration: shouldReduceMotion ? 0 : 0.25 }}
              className="mx-auto max-w-lg pt-2"
            >
              <AuthFormCard onAuthenticate={signIn} />
            </motion.div>
          ) : (
            <motion.div
              key="chat-room"
              initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: shouldReduceMotion ? 0 : 0.25 }}
              className="flex flex-col overflow-hidden rounded-2xl border border-white/[0.08] bg-[#161616] shadow-[0_12px_40px_rgba(0,0,0,0.4)]"
            >
              {/* Chat Room Header */}
              <div className="flex flex-col gap-3 border-b border-white/[0.07] bg-[#121212]/90 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                <div className="flex items-center gap-3">
                  <ArclumeMark className="h-8 w-8 shrink-0 text-white" />
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-white">
                        {PROFILE.name}
                      </span>
                      <span className="rounded bg-white/[0.06] px-1.5 py-0.5 font-mono text-[10px] tracking-wider text-[#A7A7A7]">
                        {PROFILE.identity}
                      </span>
                    </div>
                    <p className="flex items-center gap-1.5 text-[11px] text-[#7C7C7C]">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#1DB954]" />
                      Signed in as{" "}
                      <span className="text-[#D4D4D4]">{user.name}</span> (
                      {user.email})
                    </p>
                  </div>
                </div>

                {/* Controls */}
                <div className="flex flex-wrap items-center gap-2">
                  {visitorMessages.length > 0 && (
                    <>
                      <a
                        href={mailtoTranscriptHref}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-[#121212] transition-colors hover:bg-[#1DB954] hover:text-black"
                      >
                        <Mail className="h-3.5 w-3.5" />
                        Send Thread to Inbox
                      </a>

                      <button
                        type="button"
                        onClick={() => void handleCopyTranscript()}
                        title="Copy chat transcript"
                        className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.08] bg-[#181818] px-2.5 py-1.5 text-xs text-[#A7A7A7] transition-colors hover:text-white"
                      >
                        {copied ? (
                          <Check className="h-3.5 w-3.5 text-[#1DB954]" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" />
                        )}
                        <span className="hidden sm:inline">
                          {copied ? "Copied" : "Copy"}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={clearMessages}
                        title="Clear thread"
                        aria-label="Clear message thread"
                        className="rounded-lg border border-white/[0.08] bg-[#181818] p-1.5 text-[#7C7C7C] transition-colors hover:text-white"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </>
                  )}

                  <button
                    type="button"
                    onClick={signOut}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.08] bg-[#181818] px-2.5 py-1.5 text-xs text-[#A7A7A7] transition-colors hover:border-red-400/40 hover:text-white"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    Sign out
                  </button>
                </div>
              </div>

              {/* Message Feed */}
              <div className="h-[380px] overflow-y-auto px-4 py-5 sm:px-6 space-y-4">
                {messages.map((msg) => {
                  const isVisitor = msg.sender === "visitor";
                  const isAdminMsg = msg.sender === "admin";
                  return (
                    <motion.div
                      key={msg.id}
                      initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: shouldReduceMotion ? 0 : 0.18 }}
                      className={`flex items-end gap-2.5 ${
                        isVisitor ? "justify-end" : "justify-start"
                      }`}
                    >
                      {!isVisitor && (
                        <ArclumeMark className="mb-1 h-6 w-6 shrink-0 text-white" />
                      )}

                      <div
                        className={`max-w-[82%] space-y-1 sm:max-w-[70%] ${
                          isVisitor ? "items-end text-right" : "items-start"
                        }`}
                      >
                        <div
                          className={`rounded-2xl px-4 py-2.5 text-sm leading-relaxed whitespace-pre-wrap ${
                            isVisitor
                              ? "rounded-br-sm bg-[#1DB954] font-medium text-[#090909]"
                              : isAdminMsg
                              ? "rounded-bl-sm border border-[#1DB954]/35 bg-[#1B241E] text-white"
                              : "rounded-bl-sm border border-white/[0.07] bg-[#1F1F1F] text-[#E5E5E5]"
                          }`}
                        >
                          {msg.text}
                        </div>
                        <p className="px-1 font-mono text-[10px] text-[#6E6E6E]">
                          {isVisitor
                            ? `${user.name} · `
                            : isAdminMsg
                            ? "Manutej (ARCLUME) · "
                            : "ARCLUME · "}
                          {formatTime(msg.createdAt)}
                        </p>
                      </div>

                      {isVisitor && (
                        <div className="mb-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-white/10 bg-[#262626] text-[10px] font-semibold text-white">
                          {getInitials(user.name)}
                        </div>
                      )}
                    </motion.div>
                  );
                })}
                <div ref={bottomRef} />
              </div>

              {/* Quick Starters + Composer */}
              <div className="border-t border-white/[0.07] bg-[#121212] p-4 sm:px-6">
                {visitorMessages.length === 0 && (
                  <div className="mb-3 flex flex-wrap gap-1.5">
                    {QUICK_STARTERS.map((starter) => (
                      <button
                        key={starter}
                        type="button"
                        onClick={() => sendMessage(starter)}
                        className="rounded-full border border-white/[0.08] bg-[#181818] px-3 py-1 text-xs text-[#A7A7A7] transition-colors hover:border-[#1DB954]/40 hover:text-white"
                      >
                        {starter}
                      </button>
                    ))}
                  </div>
                )}

                <div className="flex items-end gap-2.5 rounded-2xl border border-white/[0.09] bg-[#181818] px-3.5 py-2.5 focus-within:border-[#1DB954]/50">
                  <textarea
                    ref={inputRef}
                    rows={1}
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder={`Text Manutej as ${user.name}...`}
                    aria-label="Write a text message"
                    className="max-h-32 min-h-[24px] w-full resize-none bg-transparent py-1 text-sm text-white placeholder-[#6E6E6E] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleSend}
                    disabled={!draft.trim()}
                    aria-label="Send message"
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white text-[#121212] transition-colors hover:bg-[#1DB954] hover:text-black disabled:bg-white/10 disabled:text-[#6E6E6E]"
                  >
                    <ArrowUp className="h-4 w-4" />
                  </button>
                </div>

                <p className="mt-2 text-[11px] text-[#6E6E6E]">
                  Press <span className="font-mono text-[#A7A7A7]">Enter</span>{" "}
                  to send ·{" "}
                  <span className="font-mono text-[#A7A7A7]">Shift + Enter</span>{" "}
                  for a new line
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </PageTransition>
  );
}
