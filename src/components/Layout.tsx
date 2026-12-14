import React, { useEffect, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  Activity,
  BookOpen,
  Compass,
  FolderGit2,
  Home,
  Layers,
  LayoutGrid,
  Lock,
  LogIn,
  MessageCircle,
  MessageSquare,
  Search,
  User,
  X,
} from "lucide-react";
import { ArclumeMark } from "./ArclumeMark";
import { AuthModal } from "./AuthModal";
import { CommandSpotlight } from "./CommandSpotlight";
import { NowExploringPill } from "./NowExploringPill";
import { SocialLinks } from "./SocialLinks";
import { ThemeToggle } from "./ThemeToggle";
import { useAuth } from "../context/AuthContext";
import { PROFILE } from "../data/profile";

const PRIMARY_DOCK = [
  { to: "/", label: "Home", icon: Home },
  { to: "/footprint", label: "GitHub", icon: Activity },
  { to: "/projects", label: "Projects", icon: FolderGit2 },
  { to: "/messages", label: "Chat", icon: MessageCircle },
] as const;

const ALL_APPS = [
  { to: "/", label: "Home", icon: Home },
  { to: "/about", label: "About", icon: User },
  { to: "/footprint", label: "Footprint", icon: Activity },
  { to: "/projects", label: "Projects", icon: FolderGit2 },
  { to: "/interests", label: "Interests", icon: Layers },
  { to: "/journey", label: "Journey", icon: Compass },
  { to: "/writing", label: "Writing", icon: BookOpen },
  { to: "/messages", label: "Direct Chat", icon: MessageCircle },
  { to: "/contact", label: "Contact", icon: MessageSquare },
] as const;

export function Layout({ children }: { children: React.ReactNode }) {
  const [appsOpen, setAppsOpen] = useState(false);
  const [spotlightOpen, setSpotlightOpen] = useState(false);
  const location = useLocation();
  const shouldReduceMotion = useReducedMotion();
  const { user, openAuthModal, signOut } = useAuth();

  useEffect(() => {
    setAppsOpen(false);
    window.scrollTo({ top: 0, behavior: shouldReduceMotion ? "auto" : "smooth" });
  }, [location.pathname, shouldReduceMotion]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSpotlightOpen((s) => !s);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const isSecondaryRoute =
    !PRIMARY_DOCK.some((item) => item.to === location.pathname);

  return (
    <div className="relative min-h-screen bg-[#121212] text-white">
      {/* Subtle Ambient Editorial Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 h-[440px] bg-[radial-gradient(ellipse_60%_50%_at_50%_-10%,rgba(29,185,84,0.07),transparent)]"
      />

      {/* Minimal Edge-to-Edge Top Bar (Desktop & Mobile) */}
      <header className="sticky top-0 z-30 mx-auto flex w-full max-w-5xl items-center justify-between px-5 py-4 backdrop-blur-md sm:px-8">
        <NavLink
          to="/"
          className="flex items-center gap-2.5 rounded-full pr-2 transition-opacity hover:opacity-90"
          aria-label="ARCLUME Home"
        >
          <ArclumeMark className="h-7 w-7 min-[360px]:h-8 min-[360px]:w-8" />
          <span className="text-xs font-semibold tracking-[0.2em] text-white">
            {PROFILE.identity}
          </span>
        </NavLink>

        {/* Unique Spotify-inspired Live Focus Pill */}
        <div className="hidden md:block">
          <NowExploringPill />
        </div>

        <div className="flex shrink-0 items-center gap-1 min-[360px]:gap-2">
          <button
            type="button"
            onClick={() => setSpotlightOpen(true)}
            aria-label="Open Spotlight Search"
            className="inline-flex items-center gap-2 rounded-full border border-white/[0.08] bg-[#161616]/80 px-3 py-1.5 text-xs text-[#A7A7A7] backdrop-blur-xl transition-colors hover:border-white/20 hover:text-white"
          >
            <Search className="h-3.5 w-3.5 text-[#1DB954]" />
            <span className="hidden sm:inline">Search</span>
            <span className="hidden rounded bg-white/[0.06] px-1.5 py-0.5 font-mono text-[10px] text-[#7C7C7C] sm:inline">
              ⌘K
            </span>
          </button>

          {user ? (
            <NavLink
              to="/messages"
              title={`Signed in as ${user.name}`}
              className="flex h-8 w-8 items-center justify-center rounded-full border border-[#1DB954]/40 bg-[#1DB954]/15 text-[11px] font-semibold text-[#1DB954] transition-transform hover:scale-105"
            >
              {user.name.slice(0, 2).toUpperCase()}
            </NavLink>
          ) : (
            <button
              type="button"
              onClick={openAuthModal}
              title="Sign in to text Manutej"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.08] bg-[#161616]/80 px-3 py-1.5 text-xs font-medium text-white backdrop-blur-xl transition-colors hover:border-[#1DB954]/40"
            >
              <LogIn className="h-3.5 w-3.5 text-[#1DB954]" />
              <span className="hidden sm:inline">Text Me</span>
            </button>
          )}

          <ThemeToggle />

          <NavLink
            to="/admin"
            title="ARCLUME Studio"
            aria-label="Open ARCLUME Studio"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-white/[0.08] bg-[#161616]/80 text-[#7C7C7C] backdrop-blur-xl transition-colors hover:border-[#1DB954]/40 hover:text-[#1DB954]"
          >
            <Lock className="h-3.5 w-3.5" />
          </NavLink>
        </div>
      </header>

      {/* Spacious Centered Main Canvas (No Sidebars!) */}
      <main className="relative mx-auto w-full max-w-4xl px-5 pt-4 pb-32 sm:px-8 sm:pt-8 sm:pb-36">
        {children}

        <footer className="mt-20 border-t border-white/[0.06] pt-7">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex items-center gap-2.5 text-xs text-[#7C7C7C]">
              <ArclumeMark className="h-6 w-6" />
              <span>
                <span className="font-medium tracking-wider text-[#A7A7A7]">
                  {PROFILE.identity}
                </span>{" "}
                · {PROFILE.name}
              </span>
            </div>
            <SocialLinks compact />
          </div>
        </footer>
      </main>

      {/* Expandable Blurry Mac-Curved App Drawer (Above Bottom Dock) */}
      <AnimatePresence>
        {appsOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setAppsOpen(false)}
              className="fixed inset-0 z-40 bg-black/55 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 20, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: shouldReduceMotion ? 0 : 16, scale: 0.96 }}
              transition={{
                duration: shouldReduceMotion ? 0 : 0.2,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="fixed inset-x-4 bottom-[86px] z-50 mx-auto max-w-md rounded-[30px] border border-white/[0.12] bg-[#141414]/84 p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.09),0_24px_64px_rgba(0,0,0,0.8)] backdrop-blur-2xl backdrop-saturate-150"
            >
              <div className="mb-3 flex items-center justify-between px-1.5">
                <div className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#1DB954]" />
                  <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#A7A7A7]">
                    Explore ARCLUME
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setAppsOpen(false)}
                  aria-label="Close app menu"
                  className="rounded-full bg-white/[0.06] p-1 text-[#A7A7A7] hover:text-white"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="grid grid-cols-3 gap-2">
                {ALL_APPS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      end={item.to === "/"}
                      className={({ isActive }) =>
                        `flex flex-col items-center justify-center gap-1.5 rounded-[20px] border p-3 text-center transition-all ${
                          isActive
                            ? "border-[#1DB954]/45 bg-[#1DB954]/15 text-white"
                            : "border-white/[0.06] bg-white/[0.03] text-[#A7A7A7] hover:border-white/[0.14] hover:text-white"
                        }`
                      }
                    >
                      {({ isActive }) => (
                        <>
                          <Icon
                            className={`h-4 w-4 ${
                              isActive ? "text-[#1DB954]" : "text-[#D4D4D4]"
                            }`}
                          />
                          <span className="text-[11px] font-medium">
                            {item.label}
                          </span>
                        </>
                      )}
                    </NavLink>
                  );
                })}
              </div>

              <div className="mt-3 flex items-center justify-between border-t border-white/[0.07] pt-3 px-1">
                {user ? (
                  <button
                    type="button"
                    onClick={signOut}
                    className="text-xs text-[#A7A7A7] hover:text-white"
                  >
                    {user.name} · Sign out
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setAppsOpen(false);
                      openAuthModal();
                    }}
                    className="text-xs font-medium text-[#1DB954] hover:underline"
                  >
                    Sign in to text me
                  </button>
                )}

                <NavLink
                  to="/admin"
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.1] bg-white/[0.06] px-3 py-1 text-[11px] font-medium text-white hover:border-[#1DB954]/40"
                >
                  <Lock className="h-3 w-3 text-[#1DB954]" />
                  Studio OS
                </NavLink>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* INSTAGRAM-STYLE CURVY FLOATING BOTTOM DOCK (Desktop & Mobile) */}
      <div className="pointer-events-none fixed inset-x-0 bottom-4 z-50 flex justify-center px-4">
        <nav
          aria-label="Primary navigation dock"
          className="pointer-events-auto flex items-center gap-1 rounded-[32px] border border-white/[0.13] bg-[#141414]/80 px-2.5 py-2 shadow-[inset_0_1px_0_rgba(255,255,255,0.1),0_18px_48px_rgba(0,0,0,0.75)] backdrop-blur-2xl backdrop-saturate-150 sm:gap-2 sm:px-3.5"
        >
          {PRIMARY_DOCK.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === "/"}
                aria-label={item.label}
                className="group relative flex h-11 w-12 flex-col items-center justify-center rounded-[22px] transition-transform active:scale-90 sm:w-14"
              >
                {({ isActive }) => (
                  <>
                    {isActive && (
                      <motion.span
                        layoutId="ig-curvy-dock-pill"
                        transition={{
                          type: "spring",
                          stiffness: 420,
                          damping: 32,
                        }}
                        className="absolute inset-0 rounded-[22px] bg-white/[0.1]"
                      />
                    )}
                    <Icon
                      className={`relative z-10 h-[19px] w-[19px] transition-all duration-200 group-hover:-translate-y-0.5 group-hover:scale-110 ${
                        isActive
                          ? "text-white"
                          : "text-[#8E8E8E] group-hover:text-white"
                      }`}
                    />
                    <span
                      className={`relative z-10 mt-1 h-1 w-1 rounded-full transition-all ${
                        isActive ? "bg-[#1DB954] scale-100" : "scale-0 bg-transparent"
                      }`}
                    />
                    {/* Desktop Floating Label Tooltip */}
                    <span className="pointer-events-none absolute -top-9 hidden whitespace-nowrap rounded-full border border-white/[0.1] bg-[#181818]/95 px-2.5 py-0.5 text-[10px] font-medium text-white opacity-0 shadow-lg backdrop-blur-xl transition-opacity group-hover:opacity-100 sm:block">
                      {item.label}
                    </span>
                  </>
                )}
              </NavLink>
            );
          })}

          <div className="mx-0.5 h-6 w-px bg-white/[0.09]" />

          {/* Instagram-style App Grid Orb */}
          <button
            type="button"
            onClick={() => setAppsOpen((o) => !o)}
            aria-expanded={appsOpen}
            aria-label="Open all pages"
            className="group relative flex h-11 w-12 flex-col items-center justify-center rounded-[22px] transition-transform active:scale-90 sm:w-14"
          >
            {(appsOpen || isSecondaryRoute) && (
              <span className="absolute inset-0 rounded-[22px] bg-[#1DB954]/15" />
            )}
            <LayoutGrid
              className={`relative z-10 h-[19px] w-[19px] transition-all duration-200 group-hover:scale-110 ${
                appsOpen || isSecondaryRoute
                  ? "text-[#1DB954]"
                  : "text-[#8E8E8E] group-hover:text-white"
              }`}
            />
            <span
              className={`relative z-10 mt-1 h-1 w-1 rounded-full transition-all ${
                appsOpen || isSecondaryRoute
                  ? "scale-100 bg-[#1DB954]"
                  : "scale-0 bg-transparent"
              }`}
            />
            <span className="pointer-events-none absolute -top-9 hidden whitespace-nowrap rounded-full border border-white/[0.1] bg-[#181818]/95 px-2.5 py-0.5 text-[10px] font-medium text-white opacity-0 shadow-lg backdrop-blur-xl transition-opacity group-hover:opacity-100 sm:block">
              More
            </span>
          </button>
        </nav>
      </div>

      <AuthModal />
      <CommandSpotlight
        open={spotlightOpen}
        onClose={() => setSpotlightOpen(false)}
      />
    </div>
  );
}
