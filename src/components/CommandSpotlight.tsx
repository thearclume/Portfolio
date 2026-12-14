import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  Activity,
  ArrowUpRight,
  BookOpen,
  Compass,
  FolderGit2,
  Home,
  Layers,
  Lock,
  MessageCircle,
  MessageSquare,
  Moon,
  Receipt,
  Search,
  Sun,
  User,
} from "lucide-react";
import { useGitHub } from "../context/GitHubContext";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { PROFILE } from "../data/profile";

interface CommandSpotlightProps {
  open: boolean;
  onClose: () => void;
}

const ROUTES = [
  { label: "Home", sub: "ARCLUME overview & prompt", to: "/", icon: Home },
  { label: "About Me", sub: "Manutej Reddy · B.Tech CSE", to: "/about", icon: User },
  {
    label: "Digital Footprint",
    sub: "Live GitHub calendar & stats",
    to: "/footprint",
    icon: Activity,
  },
  {
    label: "Projects",
    sub: "Public repositories & experiments",
    to: "/projects",
    icon: FolderGit2,
  },
  {
    label: "Technical Interests",
    sub: "Cloud · DevOps · Cybersecurity",
    to: "/interests",
    icon: Layers,
  },
  {
    label: "Learning Journey",
    sub: "Interactive timeline",
    to: "/journey",
    icon: Compass,
  },
  {
    label: "Writing",
    sub: "Notes & blog posts",
    to: "/writing",
    icon: BookOpen,
  },
  {
    label: "Direct Chat",
    sub: "Sign in with Name & Email to text",
    to: "/messages",
    icon: MessageCircle,
  },
  { label: "Contact", sub: "Get in touch", to: "/contact", icon: MessageSquare },
  { label: "ARCLUME Studio", sub: "Admin OS · DAYZERO / THREAD / LIFELEDGER", to: "/admin", icon: Lock },
  { label: "LIFELEDGER", sub: "Quick add bills, renewals & warranties", to: "/admin?tab=lifeledger", icon: Receipt },
] as const;

export function CommandSpotlight({ open, onClose }: CommandSpotlightProps) {
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();
  const { data } = useGitHub();
  const { user, openAuthModal } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    if (open) {
      setQuery("");
      setTimeout(() => inputRef.current?.focus(), 40);
    }
  }, [open]);

  const filteredRoutes = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return ROUTES;
    return ROUTES.filter(
      (r) =>
        r.label.toLowerCase().includes(q) || r.sub.toLowerCase().includes(q)
    );
  }, [query]);

  const matchedRepos = useMemo(() => {
    const q = query.trim().toLowerCase();
    const repos = data?.repos ?? [];
    if (!q) return repos.slice(0, 3);
    return repos
      .filter(
        (r) =>
          r.name.toLowerCase().includes(q) ||
          (r.language && r.language.toLowerCase().includes(q)) ||
          (r.description && r.description.toLowerCase().includes(q))
      )
      .slice(0, 4);
  }, [data?.repos, query]);

  const go = (to: string) => {
    onClose();
    navigate(to);
  };

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-50 bg-black/65 backdrop-blur-md"
          />
          <motion.div
            initial={{ opacity: 0, scale: shouldReduceMotion ? 1 : 0.96, y: -8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: shouldReduceMotion ? 1 : 0.97, y: -6 }}
            transition={{ duration: shouldReduceMotion ? 0 : 0.18 }}
            role="dialog"
            aria-modal="true"
            aria-label="ARCLUME Quick Spotlight"
            className="fixed inset-x-4 top-[14%] z-50 mx-auto max-w-lg overflow-hidden rounded-[28px] border border-white/[0.12] bg-[#141414]/88 shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_28px_70px_rgba(0,0,0,0.75)] backdrop-blur-2xl backdrop-saturate-150"
          >
            <div className="flex items-center gap-3 border-b border-white/[0.08] px-5 py-3.5">
              <Search className="h-4 w-4 text-[#1DB954]" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Escape") onClose();
                  if (e.key === "Enter" && filteredRoutes.length > 0) {
                    go(filteredRoutes[0].to);
                  }
                }}
                placeholder="Jump to page, repo, or Studio..."
                className="w-full bg-transparent text-sm text-white placeholder-[#6E6E6E] focus:outline-none"
              />
              <span className="rounded-md border border-white/[0.08] bg-white/[0.04] px-1.5 py-0.5 font-mono text-[10px] text-[#7C7C7C]">
                ESC
              </span>
            </div>

            <div className="max-h-[56vh] overflow-y-auto p-2.5">
              {filteredRoutes.length > 0 && (
                <div className="space-y-0.5">
                  <p className="px-3 py-1 font-mono text-[10px] uppercase tracking-[0.18em] text-[#6E6E6E]">
                    Pages
                  </p>
                  {filteredRoutes.map((item) => {
                    const Icon = item.icon;
                    return (
                      <button
                        key={item.to}
                        type="button"
                        onClick={() => go(item.to)}
                        className="flex w-full items-center justify-between rounded-2xl px-3 py-2.5 text-left transition-colors hover:bg-white/[0.07]"
                      >
                        <div className="flex items-center gap-3">
                          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/[0.05] text-[#1DB954]">
                            <Icon className="h-4 w-4" />
                          </span>
                          <div>
                            <p className="text-xs font-medium text-white">
                              {item.label}
                            </p>
                            <p className="text-[11px] text-[#7C7C7C]">
                              {item.sub}
                            </p>
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}

              {matchedRepos.length > 0 && (
                <div className="mt-2 space-y-0.5 border-t border-white/[0.06] pt-2">
                  <p className="px-3 py-1 font-mono text-[10px] uppercase tracking-[0.18em] text-[#6E6E6E]">
                    GitHub Repositories (@{PROFILE.githubUsername})
                  </p>
                  {matchedRepos.map((repo) => (
                    <a
                      key={repo.id}
                      href={repo.html_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={onClose}
                      className="flex items-center justify-between rounded-2xl px-3 py-2 text-left transition-colors hover:bg-white/[0.07]"
                    >
                      <div className="min-w-0 pr-3">
                        <p className="truncate text-xs font-medium text-white">
                          {repo.name}
                        </p>
                        <p className="truncate text-[11px] text-[#7C7C7C]">
                          {repo.language || "Repository"}
                        </p>
                      </div>
                      <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-[#7C7C7C]" />
                    </a>
                  ))}
                </div>
              )}

              <div className="mt-2 space-y-1.5 border-t border-white/[0.06] pt-2">
                <button
                  type="button"
                  onClick={() => {
                    toggleTheme();
                    onClose();
                  }}
                  className="flex w-full items-center justify-between rounded-2xl px-3.5 py-2 text-left text-xs font-medium text-[#D4D4D4] hover:bg-white/[0.07]"
                >
                  <span>
                    Switch to {theme === "dark" ? "Light" : "Dark"} Theme
                  </span>
                  {theme === "dark" ? (
                    <Sun className="h-3.5 w-3.5 text-[#1DB954]" />
                  ) : (
                    <Moon className="h-3.5 w-3.5 text-[#1DB954]" />
                  )}
                </button>

                {!user && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      openAuthModal();
                    }}
                    className="flex w-full items-center justify-between rounded-2xl bg-[#1DB954]/10 px-3.5 py-2.5 text-left text-xs font-medium text-[#1DB954] hover:bg-[#1DB954]/20"
                  >
                    <span>Sign in with Name &amp; Email to text Manutej</span>
                    <MessageCircle className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
