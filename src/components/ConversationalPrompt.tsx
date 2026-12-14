import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  ArrowUp,
  ExternalLink,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import { PROFILE } from "../data/profile";
import { useGitHub } from "../context/GitHubContext";
import { ArclumeMark } from "./ArclumeMark";

interface ConversationTurn {
  id: string;
  question: string;
  answer: string;
  bullets?: string[];
  actions?: {
    label: string;
    to?: string;
    href?: string;
  }[];
}

const SUGGESTED_PROMPTS = [
  "Explore my projects.",
  "What am I learning?",
  "Visit my GitHub.",
  "See my contributions.",
  "Let's connect.",
] as const;

export function ConversationalPrompt() {
  const [query, setQuery] = useState("");
  const [turns, setTurns] = useState<ConversationTurn[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();
  const shouldReduceMotion = useReducedMotion();
  const { data } = useGitHub();

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.key === "/" &&
        document.activeElement?.tagName !== "INPUT" &&
        document.activeElement?.tagName !== "TEXTAREA"
      ) {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const buildResponse = (rawInput: string): ConversationTurn => {
    const text = rawInput.trim();
    const lower = text.toLowerCase();
    const repoCount = data?.repos?.length ?? 0;
    const totalContribs = data?.calendar?.lastYearTotal;

    if (lower.includes("project") || lower.includes("build") || lower.includes("repo")) {
      const topRepoNames = (data?.repos ?? [])
        .slice(0, 4)
        .map((r) => `${r.name}${r.language ? ` (${r.language})` : ""}`);

      return {
        id: `${Date.now()}`,
        question: text,
        answer:
          "My public work is documented in open repositories on GitHub — a mix of ongoing learning logs and early web experiments rather than polished commercial claims.",
        bullets:
          topRepoNames.length > 0
            ? topRepoNames
            : [
                "100-days-of-python — ongoing Python learning journey",
                "UNMUTE & RAWFORM — TypeScript explorations",
                "eco-ai-app — early JavaScript web experiment",
              ],
        actions: [
          { label: "Explore Projects", to: "/projects" },
          { label: "Digital Footprint", to: "/footprint" },
        ],
      };
    }

    if (
      lower.includes("learn") ||
      lower.includes("stack") ||
      lower.includes("skill") ||
      lower.includes("study") ||
      lower.includes("tech") ||
      lower.includes("cloud") ||
      lower.includes("devops") ||
      lower.includes("cyber") ||
      lower.includes("security")
    ) {
      return {
        id: `${Date.now()}`,
        question: text,
        answer:
          "I'm studying Computer Science Engineering (B.Tech) while exploring how code connects to systems beneath the surface — especially Cloud Engineering, DevOps, and Cybersecurity.",
        bullets: [
          "Core CS: Data Structures & Algorithms, DBMS, Operating Systems, Computer Networks, Discrete Math",
          "Programming & Data: Python, Java, SQL, PostgreSQL, React, Node.js",
          "Systems & Infrastructure: Linux, Git & GitHub, AWS (EC2, S3, IAM, RDS), Docker, Nginx, TCP/IP & DNS",
        ],
        actions: [
          { label: "Technical Interests", to: "/interests" },
          { label: "Learning Journey", to: "/journey" },
          { label: "About Me", to: "/about" },
        ],
      };
    }

    if (lower.includes("visit my github") || lower === "github") {
      return {
        id: `${Date.now()}`,
        question: text,
        answer: `My GitHub profile lives at github.com/${PROFILE.githubUsername}. It holds my public code experiments, active Python practice, and contribution history.`,
        bullets: data?.profile
          ? [
              `Public repositories: ${data.profile.public_repos}`,
              `Followers: ${data.profile.followers} · Following: ${data.profile.following}`,
              ...(typeof totalContribs === "number"
                ? [`Last 12 months: ${totalContribs} contributions`]
                : []),
            ]
          : undefined,
        actions: [
          { label: "Open github.com/thearclume", href: PROFILE.socials.github },
          { label: "View Inside Portfolio", to: "/footprint" },
        ],
      };
    }

    if (lower.includes("contribution") || lower.includes("activity") || lower.includes("footprint")) {
      return {
        id: `${Date.now()}`,
        question: text,
        answer:
          typeof totalContribs === "number"
            ? `Over the last 12 months, @${PROFILE.githubUsername} has recorded ${totalContribs} public GitHub contributions${
                repoCount > 0 ? ` across ${repoCount} showcased repositories` : ""
              }.`
            : "You can inspect the live GitHub contribution calendar, language breakdown, and recent activity feed in The Digital Footprint section.",
        actions: [
          { label: "See Digital Footprint", to: "/footprint" },
          { label: "Open GitHub", href: PROFILE.socials.github },
        ],
      };
    }

    if (
      lower.includes("connect") ||
      lower.includes("contact") ||
      lower.includes("email") ||
      lower.includes("linkedin") ||
      lower.includes("reach") ||
      lower.includes("text") ||
      lower.includes("chat") ||
      lower.includes("message")
    ) {
      return {
        id: `${Date.now()}`,
        question: text,
        answer:
          "Always glad to exchange ideas, talk about systems, cloud, security, or collaborate. You can sign in with your name & email to text me directly inside ARCLUME, or use the contact page.",
        bullets: [
          "In-web Direct Chat: Sign in with your Name & Email",
          `Email: ${PROFILE.email}`,
          "GitHub: @thearclume · LinkedIn: Nareddy Manutej Reddy",
        ],
        actions: [
          { label: "Text Me Inside ARCLUME", to: "/messages" },
          { label: "Contact Form", to: "/contact" },
          { label: "LinkedIn Profile", href: PROFILE.socials.linkedin },
        ],
      };
    }

    if (lower.includes("arclume") || lower.includes("who") || lower.includes("about")) {
      return {
        id: `${Date.now()}`,
        question: text,
        answer:
          "I'm Manutej Reddy — ARCLUME is my personal digital space to document curiosity, experimentation, and learning in public across software, Linux, cloud, and security.",
        actions: [
          { label: "Read About Me", to: "/about" },
          { label: "View Learning Journey", to: "/journey" },
        ],
      };
    }

    return {
      id: `${Date.now()}`,
      question: text,
      answer:
        "I'm Manutej (ARCLUME), a Computer Science student exploring software development, Linux, Cloud Engineering, DevOps, and Cybersecurity. Ask about my projects, learning journey, GitHub activity, or how to connect.",
      actions: [
        { label: "About Me", to: "/about" },
        { label: "Digital Footprint", to: "/footprint" },
        { label: "Projects", to: "/projects" },
      ],
    };
  };

  const submitPrompt = (promptText: string) => {
    const trimmed = promptText.trim();
    if (!trimmed) return;
    const turn = buildResponse(trimmed);
    setTurns((prev) => [...prev.slice(-2), turn]);
    setQuery("");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submitPrompt(query);
  };

  return (
    <div className="w-full">
      {/* ChatGPT-inspired input box */}
      <form onSubmit={handleSubmit} className="relative">
        <div className="group flex items-center gap-3 rounded-2xl border border-white/[0.1] bg-[#181818] px-4 py-3 shadow-[0_8px_32px_rgba(0,0,0,0.35)] transition-colors focus-within:border-[#1DB954]/50 focus-within:bg-[#1B1B1B]">
          <Sparkles className="h-4 w-4 shrink-0 text-[#1DB954]" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Ask me anything about my work..."
            aria-label="Ask me anything about my work"
            className="w-full bg-transparent text-sm text-white placeholder-[#7C7C7C] focus:outline-none sm:text-[15px]"
          />
          <div className="flex items-center gap-2">
            <span className="hidden rounded-md border border-white/[0.07] bg-[#121212] px-1.5 py-0.5 font-mono text-[10px] text-[#6E6E6E] sm:inline-block">
              /
            </span>
            <button
              type="submit"
              disabled={!query.trim()}
              aria-label="Send prompt"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white text-[#121212] transition-all hover:bg-[#1DB954] hover:text-black disabled:bg-white/10 disabled:text-[#6E6E6E]"
            >
              <ArrowUp className="h-4 w-4" />
            </button>
          </div>
        </div>
      </form>

      {/* Suggested interactions */}
      <div className="mt-3.5 flex flex-wrap items-center gap-2">
        {SUGGESTED_PROMPTS.map((suggestion) => (
          <button
            key={suggestion}
            type="button"
            onClick={() => {
              if (suggestion === "Visit my GitHub.") {
                submitPrompt(suggestion);
              } else {
                submitPrompt(suggestion);
              }
            }}
            className="rounded-full border border-white/[0.08] bg-[#161616] px-3.5 py-1.5 text-xs text-[#A7A7A7] transition-all hover:border-[#1DB954]/35 hover:bg-[#1E1E1E] hover:text-white"
          >
            {suggestion}
          </button>
        ))}
      </div>

      {/* Conversational Response Stream */}
      <AnimatePresence>
        {turns.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: shouldReduceMotion ? 0 : -4 }}
            transition={{ duration: shouldReduceMotion ? 0 : 0.24 }}
            className="mt-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <span className="font-mono text-[11px] uppercase tracking-wider text-[#6E6E6E]">
                ARCLUME · Dialogue
              </span>
              <button
                type="button"
                onClick={() => setTurns([])}
                className="inline-flex items-center gap-1.5 text-xs text-[#7C7C7C] transition-colors hover:text-white"
              >
                <RotateCcw className="h-3 w-3" />
                Clear
              </button>
            </div>

            {turns.map((turn) => (
              <motion.div
                key={turn.id}
                initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: shouldReduceMotion ? 0 : 0.22 }}
                className="space-y-3 rounded-2xl border border-white/[0.07] bg-[#161616] p-4 sm:p-5"
              >
                {/* User query */}
                <div className="flex justify-end">
                  <div className="max-w-[85%] rounded-2xl rounded-br-sm bg-[#242424] px-3.5 py-2 text-xs text-white sm:text-sm">
                    {turn.question}
                  </div>
                </div>

                {/* Assistant response */}
                <div className="flex items-start gap-3">
                  <ArclumeMark className="mt-0.5 h-6 w-6 shrink-0 text-white" />
                  <div className="min-w-0 flex-1 space-y-2.5">
                    <p className="text-sm leading-relaxed text-[#E5E5E5]">
                      {turn.answer}
                    </p>
                    {turn.bullets && (
                      <ul className="space-y-1.5 border-l border-[#1DB954]/30 pl-3 text-xs leading-relaxed text-[#A7A7A7]">
                        {turn.bullets.map((b) => (
                          <li key={b}>{b}</li>
                        ))}
                      </ul>
                    )}
                    {turn.actions && turn.actions.length > 0 && (
                      <div className="flex flex-wrap gap-2 pt-1">
                        {turn.actions.map((act) =>
                          act.to ? (
                            <button
                              key={act.label}
                              type="button"
                              onClick={() => navigate(act.to!)}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.08] bg-[#1E1E1E] px-3 py-1.5 text-xs font-medium text-white transition-colors hover:border-[#1DB954]/40 hover:bg-[#252525]"
                            >
                              {act.label}
                              <ArrowRight className="h-3 w-3 text-[#1DB954]" />
                            </button>
                          ) : (
                            <a
                              key={act.label}
                              href={act.href}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.08] bg-[#1E1E1E] px-3 py-1.5 text-xs font-medium text-white transition-colors hover:border-[#1DB954]/40 hover:bg-[#252525]"
                            >
                              {act.label}
                              <ExternalLink className="h-3 w-3 text-[#A7A7A7]" />
                            </a>
                          )
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
