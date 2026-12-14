import React, { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowLeft,
  ArrowUp,
  ArrowUpRight,
  Brain,
  Download,
  Edit3,
  Eye,
  EyeOff,
  FileText,
  Lock,
  LogOut,
  Mail,
  MessageCircle,
  Plus,
  Receipt,
  RotateCcw,
  Save,
  Send,
  Sparkles,
  Sun,
  Trash2,
  Upload,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import {
  useContent,
  type BlogPost,
  type CustomProject,
} from "../context/ContentContext";
import { type JourneyMilestone } from "../data/journey";
import { ArclumeMark } from "../components/ArclumeMark";
import { MarkdownRenderer } from "../components/MarkdownRenderer";
import { ThemeToggle } from "../components/ThemeToggle";
import { DayZeroModule } from "../components/studio/DayZeroModule";
import { ThreadModule } from "../components/studio/ThreadModule";
import { LifeLedgerModule } from "../components/studio/LifeLedgerModule";
import { formatRelativeDate } from "../services/github";

type StudioSpace =
  | "overview"
  | "dayzero"
  | "thread"
  | "lifeledger"
  | "publish"
  | "inbox";

type PublishTab = "blogs" | "projects" | "journey" | "settings";

const STUDIO_SPACES: {
  id: StudioSpace;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: "overview", label: "Studio", icon: Sparkles },
  { id: "dayzero", label: "DAYZERO", icon: Sun },
  { id: "thread", label: "THREAD", icon: Brain },
  { id: "lifeledger", label: "LIFELEDGER", icon: Receipt },
  { id: "publish", label: "Publish", icon: FileText },
  { id: "inbox", label: "Inbox", icon: MessageCircle },
];

const MAC_SURFACE =
  "rounded-[28px] border border-white/[0.09] bg-[#141414]/75 backdrop-blur-2xl backdrop-saturate-150 shadow-[inset_0_1px_0_rgba(255,255,255,0.07),0_24px_60px_rgba(0,0,0,0.55)]";

const MAC_CARD =
  "rounded-[20px] border border-white/[0.07] bg-[#181818]/75 backdrop-blur-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]";

export function AdminPage() {
  const {
    isAdmin,
    adminEmail,
    adminLogin,
    adminLogout,
    allThreads,
    replyAsAdmin,
    deleteVisitorThread,
  } = useAuth();
  const {
    blogs,
    customProjects,
    milestones,
    profileContent,
    saveBlog,
    deleteBlog,
    toggleBlogStatus,
    saveCustomProject,
    deleteCustomProject,
    saveMilestone,
    deleteMilestone,
    updateProfileContent,
    exportCmsJson,
    importCmsJson,
    resetToDefaults,
  } = useContent();

  const shouldReduceMotion = useReducedMotion();

  // Login state
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  // Navigation state
  const [searchParams, setSearchParams] = useSearchParams();
  const initialSpaceParam = searchParams.get("tab") as StudioSpace | null;
  const [activeSpace, setActiveSpace] = useState<StudioSpace>(
    initialSpaceParam &&
      ["overview", "dayzero", "thread", "lifeledger", "publish", "inbox"].includes(
        initialSpaceParam
      )
      ? initialSpaceParam
      : "overview"
  );
  const [publishTab, setPublishTab] = useState<PublishTab>("blogs");
  const [commandInput, setCommandInput] = useState("");
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    const tab = searchParams.get("tab") as StudioSpace | null;
    if (
      tab &&
      ["overview", "dayzero", "thread", "lifeledger", "publish", "inbox"].includes(
        tab
      )
    ) {
      setActiveSpace(tab);
    }
  }, [searchParams]);

  const switchSpace = (space: StudioSpace) => {
    setActiveSpace(space);
    setSearchParams(space === "overview" ? {} : { tab: space }, {
      replace: true,
    });
  };

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2400);
  };

  // --- Blog state ---
  const [editingBlogId, setEditingBlogId] = useState<string | undefined>(undefined);
  const [blogTitle, setBlogTitle] = useState("");
  const [blogExcerpt, setBlogExcerpt] = useState("");
  const [blogContent, setBlogContent] = useState("");
  const [blogCategory, setBlogCategory] =
    useState<BlogPost["category"]>("Notes");
  const [blogTags, setBlogTags] = useState("ARCLUME, Systems");
  const [blogStatus, setBlogStatus] = useState<"published" | "draft">("published");
  const [blogMode, setBlogMode] = useState<"write" | "preview">("write");
  const [showBlogEditor, setShowBlogEditor] = useState(false);

  const startNewBlog = () => {
    setEditingBlogId(undefined);
    setBlogTitle("");
    setBlogExcerpt("");
    setBlogContent("");
    setBlogCategory("Notes");
    setBlogTags("ARCLUME, Systems");
    setBlogStatus("published");
    setBlogMode("write");
    setShowBlogEditor(true);
    setActiveSpace("publish");
    setPublishTab("blogs");
  };

  const loadBlogForEdit = (post: BlogPost) => {
    setEditingBlogId(post.id);
    setBlogTitle(post.title);
    setBlogExcerpt(post.excerpt);
    setBlogContent(post.content);
    setBlogCategory(post.category);
    setBlogTags(post.tags.join(", "));
    setBlogStatus(post.status);
    setBlogMode("write");
    setShowBlogEditor(true);
  };

  const handleSaveBlog = (e: React.FormEvent) => {
    e.preventDefault();
    if (!blogTitle.trim() || !blogContent.trim()) {
      notify("Title and content are required.");
      return;
    }
    saveBlog({
      id: editingBlogId,
      title: blogTitle,
      excerpt:
        blogExcerpt.trim() ||
        blogContent.replace(/[#*`>]/g, "").trim().slice(0, 140) + "...",
      content: blogContent,
      category: blogCategory,
      tags: blogTags
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
      status: blogStatus,
      featured: false,
    });
    setShowBlogEditor(false);
    notify(editingBlogId ? "Post updated." : "Post published.");
  };

  // --- Project state ---
  const [editingProjId, setEditingProjId] = useState<string | undefined>(undefined);
  const [projName, setProjName] = useState("");
  const [projStage, setProjStage] = useState("Live Experiment");
  const [projDesc, setProjDesc] = useState("");
  const [projTech, setProjTech] = useState("Python, Docker");
  const [projGithub, setProjGithub] = useState("");
  const [projLive, setProjLive] = useState("");
  const [showProjForm, setShowProjForm] = useState(false);

  const openNewProject = () => {
    setEditingProjId(undefined);
    setProjName("");
    setProjStage("Live Experiment");
    setProjDesc("");
    setProjTech("Python, Docker");
    setProjGithub("");
    setProjLive("");
    setShowProjForm(true);
    setActiveSpace("publish");
    setPublishTab("projects");
  };

  const handleSaveProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!projName.trim() || !projDesc.trim()) {
      notify("Project name and description are required.");
      return;
    }
    saveCustomProject({
      id: editingProjId,
      name: projName.trim(),
      stage: projStage.trim() || "Public Build",
      description: projDesc.trim(),
      contextNote: projDesc.trim(),
      technologies: projTech
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
      githubUrl: projGithub.trim() || undefined,
      liveUrl: projLive.trim() || undefined,
    });
    setShowProjForm(false);
    notify("Project saved.");
  };

  // --- Journey state ---
  const [editingMileId, setEditingMileId] = useState<string | undefined>(undefined);
  const [mileTitle, setMileTitle] = useState("");
  const [milePhase, setMilePhase] = useState("Exploration");
  const [mileTimeframe, setMileTimeframe] = useState("Current Focus");
  const [mileStatus, setMileStatus] =
    useState<JourneyMilestone["status"]>("Active");
  const [mileSummary, setMileSummary] = useState("");
  const [mileTopics, setMileTopics] = useState("Linux, AWS");
  const [showMileForm, setShowMileForm] = useState(false);

  const handleSaveMilestone = (e: React.FormEvent) => {
    e.preventDefault();
    if (!mileTitle.trim() || !mileSummary.trim()) {
      notify("Title and summary required.");
      return;
    }
    saveMilestone({
      id: editingMileId,
      title: mileTitle.trim(),
      phase: milePhase.trim() || "Learning",
      timeframe: mileTimeframe.trim() || "Ongoing",
      status: mileStatus,
      summary: mileSummary.trim(),
      topics: mileTopics
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
    });
    setShowMileForm(false);
    notify("Milestone saved.");
  };

  // --- Inbox state ---
  const [selectedThreadEmail, setSelectedThreadEmail] = useState<string | null>(
    null
  );
  const [adminReplyDraft, setAdminReplyDraft] = useState("");

  const activeThread = useMemo(() => {
    if (!allThreads.length) return null;
    return (
      allThreads.find((t) => t.email === selectedThreadEmail) || allThreads[0]
    );
  }, [allThreads, selectedThreadEmail]);

  const handleSendAdminReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeThread || !adminReplyDraft.trim()) return;
    replyAsAdmin(activeThread.email, adminReplyDraft);
    setAdminReplyDraft("");
    notify(`Replied to ${activeThread.name}.`);
  };

  // --- Settings / Identity state ---
  const [statusDraft, setStatusDraft] = useState(profileContent.status);
  const [heroHeadingDraft, setHeroHeadingDraft] = useState(
    profileContent.heroHeading
  );
  const [heroSupportingDraft, setHeroSupportingDraft] = useState(
    profileContent.heroSupporting
  );
  const [aboutTextDraft, setAboutTextDraft] = useState(
    profileContent.aboutParagraphs.join("\n\n")
  );
  const [importText, setImportText] = useState("");

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfileContent({
      status: statusDraft.trim(),
      heroHeading: heroHeadingDraft.trim(),
      heroSupporting: heroSupportingDraft.trim(),
      heroSecondary: profileContent.heroSecondary,
      aboutParagraphs: aboutTextDraft
        .split(/\n{2,}/)
        .map((p) => p.trim())
        .filter(Boolean),
    });
    notify("Profile updated.");
  };

  const handleDownloadBackup = () => {
    const json = exportCmsJson();
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `arclume-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    notify("Backup exported.");
  };

  const handleCommandSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = commandInput.trim().toLowerCase();
    if (!q) return;
    setCommandInput("");
    if (q.includes("day") || q.includes("task") || q.includes("note")) {
      setActiveSpace("dayzero");
    } else if (q.includes("thread") || q.includes("brain") || q.includes("idea")) {
      setActiveSpace("thread");
    } else if (q.includes("ledger") || q.includes("bill") || q.includes("sub")) {
      setActiveSpace("lifeledger");
    } else if (q.includes("blog") || q.includes("write") || q.includes("post")) {
      startNewBlog();
    } else if (q.includes("project")) {
      openNewProject();
    } else if (q.includes("inbox") || q.includes("chat") || q.includes("msg")) {
      setActiveSpace("inbox");
    } else {
      setActiveSpace("publish");
    }
  };

  const handleAdminLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const res = adminLogin(loginEmail, loginPassword);
    if (!res.ok) {
      setLoginError(res.error || "Invalid credentials.");
      return;
    }
    setLoginError(null);
    setLoginPassword("");
  };

  // --- STANDALONE LOGIN ---
  if (!isAdmin) {
    return (
      <div className="relative flex min-h-screen flex-col items-center justify-center bg-[#090909] px-4 py-10 text-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_55%_40%_at_50%_0%,rgba(29,185,84,0.09),transparent)]"
        />

        <motion.div
          initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: shouldReduceMotion ? 0 : 0.25 }}
          className={`relative w-full max-w-sm p-6 sm:p-8 ${MAC_SURFACE}`}
        >
          <div className="flex items-center justify-between">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs text-[#7C7C7C] hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Portfolio
            </Link>
            <div className="flex items-center gap-2">
              <ThemeToggle />
              <ArclumeMark className="h-9 w-9" />
            </div>
          </div>

          <div className="mt-6">
            <h1 className="text-xl font-semibold tracking-tight text-white">
              ARCLUME Studio
            </h1>
            <p className="mt-1 text-xs text-[#A7A7A7]">
              Sign in to access your personal OS &amp; publishing space.
            </p>
          </div>

          <form onSubmit={handleAdminLogin} className="mt-6 space-y-4">
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6E6E6E]" />
              <input
                type="email"
                autoComplete="email"
                value={loginEmail}
                onChange={(e) => {
                  setLoginEmail(e.target.value);
                  if (loginError) setLoginError(null);
                }}
                placeholder="Email"
                className="w-full rounded-2xl border border-white/[0.09] bg-[#0B0B0B]/80 py-2.5 pl-10 pr-3.5 text-sm text-white placeholder-[#5E5E5E] focus:border-[#1DB954]/60 focus:outline-none"
              />
            </div>

            <div className="relative">
              <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6E6E6E]" />
              <input
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                value={loginPassword}
                onChange={(e) => {
                  setLoginPassword(e.target.value);
                  if (loginError) setLoginError(null);
                }}
                placeholder="Password"
                className="w-full rounded-2xl border border-white/[0.09] bg-[#0B0B0B]/80 py-2.5 pl-10 pr-10 text-sm text-white placeholder-[#5E5E5E] focus:border-[#1DB954]/60 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6E6E6E] hover:text-white"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>

            {loginError && (
              <p className="text-xs text-red-400">{loginError}</p>
            )}

            <button
              type="submit"
              className="w-full rounded-2xl bg-white py-2.5 text-sm font-semibold text-[#121212] transition-colors hover:bg-[#1DB954] hover:text-black"
            >
              Continue
            </button>
          </form>
        </motion.div>
      </div>
    );
  }

  // --- STANDALONE MINIMAL STUDIO (No Sidebars, Curvy Bottom Dock) ---
  return (
    <div className="relative flex min-h-screen flex-col bg-[#080808] text-white">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_60%_40%_at_50%_0%,rgba(29,185,84,0.06),transparent)]"
      />

      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="fixed right-4 top-4 z-50 rounded-full border border-[#1DB954]/35 bg-[#151515]/90 px-4 py-2 text-xs font-medium text-white shadow-2xl backdrop-blur-2xl"
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Minimal Top Bar */}
      <header className="sticky top-0 z-30 mx-auto flex w-full max-w-4xl items-center justify-between px-5 py-4 backdrop-blur-md sm:px-8">
        <div className="flex items-center gap-2 sm:gap-3">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.08] bg-[#141414]/80 px-3 py-1.5 text-xs text-[#A7A7A7] backdrop-blur-xl transition-colors hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Portfolio</span>
          </Link>
          <div className="flex items-center gap-2">
            <ArclumeMark className="h-7 w-7" />
            <span className="sr-only text-xs font-semibold tracking-[0.18em] text-white sm:not-sr-only">
              STUDIO
            </span>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <span className="hidden font-mono text-[10px] text-[#7C7C7C] md:inline">
            {adminEmail}
          </span>
          <ThemeToggle />
          <button
            type="button"
            aria-label="Open LIFELEDGER"
            onClick={() => switchSpace("lifeledger")}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-medium transition-colors ${
              activeSpace === "lifeledger"
                ? "border-[#1DB954]/50 bg-[#1DB954]/15 text-[#1DB954]"
                : "border-white/[0.08] bg-[#141414]/80 text-[#D4D4D4] hover:border-[#1DB954]/40 hover:text-white"
            }`}
          >
            <Receipt className="h-3 w-3 text-[#1DB954]" />
            <span className="max-[359px]:hidden">Ledger</span>
          </button>
          <button
            type="button"
            onClick={startNewBlog}
            aria-label="Write a new post"
            className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1.5 text-[11px] font-semibold text-[#121212] transition-colors hover:bg-[#1DB954] hover:text-black"
          >
            <Plus className="h-3 w-3" />
            <span className="max-[359px]:hidden">Write</span>
          </button>
          <button
            type="button"
            onClick={adminLogout}
            aria-label="Sign out"
            title="Sign out"
            className="rounded-full border border-white/[0.08] bg-[#141414]/80 p-2 text-[#7C7C7C] backdrop-blur-xl hover:text-red-300"
          >
            <LogOut className="h-3.5 w-3.5" />
          </button>
        </div>
      </header>

      {/* Main Workspace */}
      <div className="flex min-w-0 flex-1 flex-col">
        <main className="mx-auto w-full max-w-4xl flex-1 px-4 pt-2 pb-32 sm:px-8 sm:pt-4 sm:pb-36">
          <div className={`${MAC_SURFACE} p-5 sm:p-8`}>
            {/* 1. OVERVIEW */}
            {activeSpace === "overview" && (
              <div className="mx-auto max-w-xl space-y-8 py-6">
                <div className="space-y-2 text-center">
                  <h1 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                    Hey Manutej.
                  </h1>
                  <p className="text-sm text-[#A7A7A7]">
                    One calm workspace for your day, memory, records, and publishing.
                  </p>
                </div>

                {/* ChatGPT-style Single Prompt */}
                <form onSubmit={handleCommandSubmit}>
                  <div className="flex items-center gap-2 rounded-[22px] border border-white/[0.1] bg-[#0B0B0B]/80 px-4 py-3 focus-within:border-[#1DB954]/60">
                    <Sparkles className="h-4 w-4 shrink-0 text-[#1DB954]" />
                    <input
                      type="text"
                      value={commandInput}
                      onChange={(e) => setCommandInput(e.target.value)}
                      placeholder="Open DAYZERO, search THREAD, check LIFELEDGER, or write..."
                      className="w-full bg-transparent text-sm text-white placeholder-[#5E5E5E] focus:outline-none"
                    />
                    <button
                      type="submit"
                      disabled={!commandInput.trim()}
                      aria-label="Go"
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white text-[#121212] transition-colors hover:bg-[#1DB954] hover:text-black disabled:bg-white/10 disabled:text-[#6E6E6E]"
                    >
                      <ArrowUp className="h-4 w-4" />
                    </button>
                  </div>
                </form>

                {/* Three Core Systems */}
                <div className="grid gap-3 sm:grid-cols-3">
                  <button
                    type="button"
                    onClick={() => setActiveSpace("dayzero")}
                    className={`${MAC_CARD} p-4 text-left transition-colors hover:border-[#1DB954]/45`}
                  >
                    <Sun className="h-4 w-4 text-[#1DB954]" />
                    <p className="mt-3 text-sm font-semibold text-white">DAYZERO</p>
                    <p className="mt-1 text-xs text-[#A7A7A7]">
                      Tasks, deadlines &amp; notes
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveSpace("thread")}
                    className={`${MAC_CARD} p-4 text-left transition-colors hover:border-[#1DB954]/45`}
                  >
                    <Brain className="h-4 w-4 text-[#1DB954]" />
                    <p className="mt-3 text-sm font-semibold text-white">THREAD</p>
                    <p className="mt-1 text-xs text-[#A7A7A7]">
                      External brain &amp; search
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveSpace("lifeledger")}
                    className={`${MAC_CARD} p-4 text-left transition-colors hover:border-[#1DB954]/45`}
                  >
                    <Receipt className="h-4 w-4 text-[#1DB954]" />
                    <p className="mt-3 text-sm font-semibold text-white">
                      LIFELEDGER
                    </p>
                    <p className="mt-1 text-xs text-[#A7A7A7]">
                      Renewals &amp; bills timeline
                    </p>
                  </button>
                </div>
              </div>
            )}

            {/* 2. DAYZERO */}
            {activeSpace === "dayzero" && <DayZeroModule onNotify={notify} />}

            {/* 3. THREAD */}
            {activeSpace === "thread" && <ThreadModule onNotify={notify} />}

            {/* 4. LIFELEDGER */}
            {activeSpace === "lifeledger" && <LifeLedgerModule onNotify={notify} />}

            {/* 5. PUBLISH (Blogs, Projects, Journey, Settings) */}
            {activeSpace === "publish" && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="inline-flex rounded-2xl border border-white/[0.08] bg-[#0E0E0E]/80 p-1 text-xs">
                    {(
                      [
                        { id: "blogs", label: "Blogs" },
                        { id: "projects", label: "Projects" },
                        { id: "journey", label: "Journey" },
                        { id: "settings", label: "Identity" },
                      ] as const
                    ).map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setPublishTab(t.id)}
                        className={`rounded-xl px-3.5 py-1.5 font-medium transition-colors ${
                          publishTab === t.id
                            ? "bg-white/[0.1] text-white"
                            : "text-[#7C7C7C] hover:text-white"
                        }`}
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>

                  <Link
                    to="/writing"
                    className="inline-flex items-center gap-1 text-xs text-[#A7A7A7] hover:text-white"
                  >
                    View /writing
                    <ArrowUpRight className="h-3.5 w-3.5 text-[#1DB954]" />
                  </Link>
                </div>

                {/* BLOGS */}
                {publishTab === "blogs" && (
                  <div className="space-y-4">
                    {!showBlogEditor && (
                      <div className="flex justify-end">
                        <button
                          type="button"
                          onClick={startNewBlog}
                          className="inline-flex items-center gap-1.5 rounded-2xl bg-white px-4 py-2 text-xs font-semibold text-[#121212] hover:bg-[#1DB954] hover:text-black"
                        >
                          <Plus className="h-3.5 w-3.5" />
                          New Post
                        </button>
                      </div>
                    )}

                    {showBlogEditor ? (
                      <form
                        onSubmit={handleSaveBlog}
                        className={`${MAC_CARD} space-y-4 p-5`}
                      >
                        <div className="flex items-center justify-between">
                          <div className="inline-flex rounded-xl border border-white/[0.08] bg-[#101010] p-0.5 text-xs">
                            <button
                              type="button"
                              onClick={() => setBlogMode("write")}
                              className={`rounded-lg px-3 py-1 ${
                                blogMode === "write"
                                  ? "bg-white/10 text-white"
                                  : "text-[#7C7C7C]"
                              }`}
                            >
                              Write
                            </button>
                            <button
                              type="button"
                              onClick={() => setBlogMode("preview")}
                              className={`rounded-lg px-3 py-1 ${
                                blogMode === "preview"
                                  ? "bg-white/10 text-white"
                                  : "text-[#7C7C7C]"
                              }`}
                            >
                              Preview
                            </button>
                          </div>
                          <button
                            type="button"
                            onClick={() => setShowBlogEditor(false)}
                            className="text-xs text-[#7C7C7C] hover:text-white"
                          >
                            Cancel
                          </button>
                        </div>

                        <div className="grid gap-3 sm:grid-cols-3">
                          <input
                            type="text"
                            value={blogTitle}
                            onChange={(e) => setBlogTitle(e.target.value)}
                            placeholder="Post title..."
                            className="sm:col-span-2 rounded-xl border border-white/[0.08] bg-[#101010] px-3.5 py-2 text-sm text-white focus:border-[#1DB954]/60 focus:outline-none"
                          />
                          <select
                            value={blogCategory}
                            onChange={(e) =>
                              setBlogCategory(
                                e.target.value as BlogPost["category"]
                              )
                            }
                            className="rounded-xl border border-white/[0.08] bg-[#101010] px-3 py-2 text-xs text-white focus:outline-none"
                          >
                            {[
                              "Notes",
                              "Systems",
                              "Cloud",
                              "DevOps",
                              "Cybersecurity",
                              "Engineering",
                            ].map((c) => (
                              <option key={c} value={c}>
                                {c}
                              </option>
                            ))}
                          </select>
                        </div>

                        <input
                          type="text"
                          value={blogExcerpt}
                          onChange={(e) => setBlogExcerpt(e.target.value)}
                          placeholder="Short excerpt (optional)..."
                          className="w-full rounded-xl border border-white/[0.08] bg-[#101010] px-3.5 py-2 text-xs text-white focus:outline-none"
                        />

                        {blogMode === "write" ? (
                          <textarea
                            rows={9}
                            value={blogContent}
                            onChange={(e) => setBlogContent(e.target.value)}
                            placeholder="Write in Markdown..."
                            className="w-full rounded-2xl border border-white/[0.08] bg-[#101010] p-3.5 font-mono text-xs leading-relaxed text-white focus:border-[#1DB954]/60 focus:outline-none sm:text-sm"
                          />
                        ) : (
                          <div className="min-h-[200px] rounded-2xl border border-white/[0.08] bg-[#101010] p-5">
                            <MarkdownRenderer
                              content={blogContent || "*Nothing yet.*"}
                            />
                          </div>
                        )}

                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div className="flex items-center gap-3">
                            <input
                              type="text"
                              value={blogTags}
                              onChange={(e) => setBlogTags(e.target.value)}
                              placeholder="Tags"
                              className="rounded-xl border border-white/[0.08] bg-[#101010] px-3 py-1.5 text-xs text-white focus:outline-none"
                            />
                            <label className="flex items-center gap-1.5 text-xs text-[#CCCCCC]">
                              <input
                                type="checkbox"
                                checked={blogStatus === "published"}
                                onChange={(e) =>
                                  setBlogStatus(
                                    e.target.checked ? "published" : "draft"
                                  )
                                }
                                className="accent-[#1DB954]"
                              />
                              Published
                            </label>
                          </div>

                          <button
                            type="submit"
                            className="inline-flex items-center gap-1.5 rounded-2xl bg-white px-4 py-2 text-xs font-semibold text-[#121212] hover:bg-[#1DB954] hover:text-black"
                          >
                            <Save className="h-3.5 w-3.5" />
                            Save
                          </button>
                        </div>
                      </form>
                    ) : (
                      <div className="space-y-2.5">
                        {blogs.map((post) => (
                          <div
                            key={post.id}
                            className={`${MAC_CARD} flex items-center justify-between gap-4 p-4`}
                          >
                            <div className="min-w-0">
                              <div className="flex items-center gap-2 font-mono text-[10px]">
                                <span
                                  className={
                                    post.status === "published"
                                      ? "text-[#1DB954]"
                                      : "text-[#7C7C7C]"
                                  }
                                >
                                  {post.status}
                                </span>
                                <span className="text-[#6E6E6E]">
                                  · {post.category}
                                </span>
                              </div>
                              <p className="mt-1 truncate text-sm font-medium text-white">
                                {post.title}
                              </p>
                            </div>
                            <div className="flex shrink-0 items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => toggleBlogStatus(post.id)}
                                className="rounded-xl border border-white/[0.08] bg-[#121212] px-2.5 py-1 text-[11px] text-[#CCCCCC] hover:text-white"
                              >
                                {post.status === "published" ? "Draft" : "Publish"}
                              </button>
                              <button
                                type="button"
                                onClick={() => loadBlogForEdit(post)}
                                className="rounded-xl border border-white/[0.08] bg-[#121212] p-1.5 text-[#A7A7A7] hover:text-white"
                              >
                                <Edit3 className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => deleteBlog(post.id)}
                                className="rounded-xl border border-white/[0.08] bg-[#121212] p-1.5 text-[#7C7C7C] hover:text-red-400"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* PROJECTS */}
                {publishTab === "projects" && (
                  <div className="space-y-4">
                    {!showProjForm && (
                      <div className="flex justify-end">
                        <button
                          type="button"
                          onClick={openNewProject}
                          className="inline-flex items-center gap-1.5 rounded-2xl bg-white px-4 py-2 text-xs font-semibold text-[#121212] hover:bg-[#1DB954] hover:text-black"
                        >
                          <Plus className="h-3.5 w-3.5" />
                          Add Project
                        </button>
                      </div>
                    )}

                    {showProjForm ? (
                      <form
                        onSubmit={handleSaveProject}
                        className={`${MAC_CARD} space-y-3.5 p-5`}
                      >
                        <div className="grid gap-3 sm:grid-cols-2">
                          <input
                            type="text"
                            value={projName}
                            onChange={(e) => setProjName(e.target.value)}
                            placeholder="Project name"
                            className="rounded-xl border border-white/[0.08] bg-[#101010] px-3.5 py-2 text-sm text-white focus:outline-none"
                          />
                          <input
                            type="text"
                            value={projStage}
                            onChange={(e) => setProjStage(e.target.value)}
                            placeholder="Stage label"
                            className="rounded-xl border border-white/[0.08] bg-[#101010] px-3.5 py-2 text-sm text-white focus:outline-none"
                          />
                        </div>
                        <textarea
                          rows={3}
                          value={projDesc}
                          onChange={(e) => setProjDesc(e.target.value)}
                          placeholder="Short honest description..."
                          className="w-full rounded-xl border border-white/[0.08] bg-[#101010] p-3 text-sm text-white focus:outline-none"
                        />
                        <div className="grid gap-3 sm:grid-cols-3">
                          <input
                            type="text"
                            value={projTech}
                            onChange={(e) => setProjTech(e.target.value)}
                            placeholder="Tech tags"
                            className="rounded-xl border border-white/[0.08] bg-[#101010] px-3 py-2 text-xs text-white focus:outline-none"
                          />
                          <input
                            type="url"
                            value={projGithub}
                            onChange={(e) => setProjGithub(e.target.value)}
                            placeholder="GitHub URL"
                            className="rounded-xl border border-white/[0.08] bg-[#101010] px-3 py-2 text-xs text-white focus:outline-none"
                          />
                          <input
                            type="url"
                            value={projLive}
                            onChange={(e) => setProjLive(e.target.value)}
                            placeholder="Live URL"
                            className="rounded-xl border border-white/[0.08] bg-[#101010] px-3 py-2 text-xs text-white focus:outline-none"
                          />
                        </div>
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setShowProjForm(false)}
                            className="text-xs text-[#7C7C7C] hover:text-white"
                          >
                            Cancel
                          </button>
                          <button
                            type="submit"
                            className="rounded-xl bg-white px-4 py-2 text-xs font-semibold text-[#121212] hover:bg-[#1DB954]"
                          >
                            Save
                          </button>
                        </div>
                      </form>
                    ) : (
                      <div className="space-y-2.5">
                        {customProjects.length === 0 ? (
                          <div className={`${MAC_CARD} p-6 text-center text-xs text-[#7C7C7C]`}>
                            GitHub repositories sync automatically on /projects. Add
                            extra non-GitHub projects here anytime.
                          </div>
                        ) : (
                          customProjects.map((cp: CustomProject) => (
                            <div
                              key={cp.id}
                              className={`${MAC_CARD} flex items-center justify-between p-4`}
                            >
                              <div className="min-w-0">
                                <p className="truncate text-sm font-medium text-white">
                                  {cp.name}
                                </p>
                                <p className="truncate text-xs text-[#A7A7A7]">
                                  {cp.description}
                                </p>
                              </div>
                              <button
                                type="button"
                                onClick={() => deleteCustomProject(cp.id)}
                                className="rounded-xl p-1.5 text-[#7C7C7C] hover:text-red-400"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          ))
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* JOURNEY */}
                {publishTab === "journey" && (
                  <div className="space-y-4">
                    {!showMileForm && (
                      <div className="flex justify-end">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingMileId(undefined);
                            setMileTitle("");
                            setMileSummary("");
                            setShowMileForm(true);
                          }}
                          className="inline-flex items-center gap-1.5 rounded-2xl bg-white px-4 py-2 text-xs font-semibold text-[#121212] hover:bg-[#1DB954] hover:text-black"
                        >
                          <Plus className="h-3.5 w-3.5" />
                          Add Milestone
                        </button>
                      </div>
                    )}

                    {showMileForm ? (
                      <form
                        onSubmit={handleSaveMilestone}
                        className={`${MAC_CARD} space-y-3.5 p-5`}
                      >
                        <div className="grid gap-3 sm:grid-cols-2">
                          <input
                            type="text"
                            value={mileTitle}
                            onChange={(e) => setMileTitle(e.target.value)}
                            placeholder="Milestone title"
                            className="rounded-xl border border-white/[0.08] bg-[#101010] px-3 py-2 text-sm text-white focus:outline-none"
                          />
                          <select
                            value={mileStatus}
                            onChange={(e) =>
                              setMileStatus(
                                e.target.value as JourneyMilestone["status"]
                              )
                            }
                            className="rounded-xl border border-white/[0.08] bg-[#101010] px-3 py-2 text-xs text-white focus:outline-none"
                          >
                            {["Active", "Milestone", "Foundation", "Upcoming"].map(
                              (s) => (
                                <option key={s} value={s}>
                                  {s}
                                </option>
                              )
                            )}
                          </select>
                        </div>
                        <div className="grid gap-3 sm:grid-cols-2">
                          <input
                            type="text"
                            value={milePhase}
                            onChange={(e) => setMilePhase(e.target.value)}
                            placeholder="Phase"
                            className="rounded-xl border border-white/[0.08] bg-[#101010] px-3 py-2 text-xs text-white focus:outline-none"
                          />
                          <input
                            type="text"
                            value={mileTimeframe}
                            onChange={(e) => setMileTimeframe(e.target.value)}
                            placeholder="Timeframe"
                            className="rounded-xl border border-white/[0.08] bg-[#101010] px-3 py-2 text-xs text-white focus:outline-none"
                          />
                        </div>
                        <textarea
                          rows={3}
                          value={mileSummary}
                          onChange={(e) => setMileSummary(e.target.value)}
                          placeholder="Summary..."
                          className="w-full rounded-xl border border-white/[0.08] bg-[#101010] p-3 text-sm text-white focus:outline-none"
                        />
                        <input
                          type="text"
                          value={mileTopics}
                          onChange={(e) => setMileTopics(e.target.value)}
                          placeholder="Topics (comma separated)"
                          className="w-full rounded-xl border border-white/[0.08] bg-[#101010] px-3 py-2 text-xs text-white focus:outline-none"
                        />
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setShowMileForm(false)}
                            className="text-xs text-[#7C7C7C] hover:text-white"
                          >
                            Cancel
                          </button>
                          <button
                            type="submit"
                            className="rounded-xl bg-white px-4 py-2 text-xs font-semibold text-[#121212] hover:bg-[#1DB954]"
                          >
                            Save
                          </button>
                        </div>
                      </form>
                    ) : (
                      <div className="space-y-2">
                        {milestones.map((m) => (
                          <div
                            key={m.id}
                            className={`${MAC_CARD} flex items-center justify-between gap-3 p-3.5`}
                          >
                            <div className="min-w-0">
                              <p className="font-mono text-[10px] text-[#1DB954]">
                                {m.status} · {m.timeframe}
                              </p>
                              <p className="truncate text-sm font-medium text-white">
                                {m.title}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => deleteMilestone(m.id)}
                              className="rounded-xl p-1.5 text-[#7C7C7C] hover:text-red-400"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* IDENTITY & BACKUP */}
                {publishTab === "settings" && (
                  <div className="space-y-5">
                    <form
                      onSubmit={handleSaveProfile}
                      className={`${MAC_CARD} space-y-3.5 p-5`}
                    >
                      <div className="grid gap-3 sm:grid-cols-2">
                        <input
                          type="text"
                          value={statusDraft}
                          onChange={(e) => setStatusDraft(e.target.value)}
                          placeholder="Status pill"
                          className="rounded-xl border border-white/[0.08] bg-[#101010] px-3 py-2 text-xs text-white focus:outline-none"
                        />
                        <input
                          type="text"
                          value={heroHeadingDraft}
                          onChange={(e) => setHeroHeadingDraft(e.target.value)}
                          placeholder="Hero heading"
                          className="rounded-xl border border-white/[0.08] bg-[#101010] px-3 py-2 text-xs text-white focus:outline-none"
                        />
                      </div>
                      <input
                        type="text"
                        value={heroSupportingDraft}
                        onChange={(e) => setHeroSupportingDraft(e.target.value)}
                        placeholder="Supporting line"
                        className="w-full rounded-xl border border-white/[0.08] bg-[#101010] px-3 py-2 text-xs text-white focus:outline-none"
                      />
                      <textarea
                        rows={5}
                        value={aboutTextDraft}
                        onChange={(e) => setAboutTextDraft(e.target.value)}
                        className="w-full rounded-xl border border-white/[0.08] bg-[#101010] p-3 text-xs leading-relaxed text-white focus:outline-none"
                      />
                      <div className="flex justify-end">
                        <button
                          type="submit"
                          className="inline-flex items-center gap-1.5 rounded-xl bg-white px-4 py-2 text-xs font-semibold text-[#121212] hover:bg-[#1DB954]"
                        >
                          <Save className="h-3.5 w-3.5" />
                          Update Identity
                        </button>
                      </div>
                    </form>

                    <div className={`${MAC_CARD} flex flex-wrap items-center justify-between gap-3 p-4`}>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={handleDownloadBackup}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-white/[0.1] bg-[#111111] px-3 py-1.5 text-xs text-white"
                        >
                          <Download className="h-3.5 w-3.5 text-[#1DB954]" />
                          Export JSON
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            resetToDefaults();
                            notify("Defaults restored.");
                          }}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-white/[0.1] bg-[#111111] px-3 py-1.5 text-xs text-[#A7A7A7]"
                        >
                          <RotateCcw className="h-3.5 w-3.5" />
                          Reset
                        </button>
                      </div>
                      <div className="flex flex-1 items-center gap-2">
                        <input
                          type="text"
                          value={importText}
                          onChange={(e) => setImportText(e.target.value)}
                          placeholder="Paste JSON to restore..."
                          className="w-full rounded-xl border border-white/[0.08] bg-[#101010] px-3 py-1.5 text-xs text-white focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const r = importCmsJson(importText);
                            if (r.ok) {
                              setImportText("");
                              notify("Restored.");
                            } else {
                              notify("Invalid JSON.");
                            }
                          }}
                          className="inline-flex items-center gap-1 rounded-xl border border-white/[0.1] bg-white/[0.06] px-3 py-1.5 text-xs text-white"
                        >
                          <Upload className="h-3.5 w-3.5" />
                          Import
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* 6. INBOX */}
            {activeSpace === "inbox" && (
              <div className="space-y-5">
                <div>
                  <h2 className="text-lg font-semibold text-white">
                    Visitor Direct Chat
                  </h2>
                  <p className="text-xs text-[#A7A7A7]">
                    Reply to visitors who signed in to text you inside ARCLUME.
                  </p>
                </div>

                {allThreads.length === 0 ? (
                  <div className={`${MAC_CARD} p-10 text-center text-xs text-[#7C7C7C]`}>
                    No visitor messages yet.
                  </div>
                ) : (
                  <div className="grid gap-4 lg:grid-cols-12">
                    <div className="space-y-2 lg:col-span-5">
                      {allThreads.map((thread) => (
                        <button
                          key={thread.email}
                          type="button"
                          onClick={() => setSelectedThreadEmail(thread.email)}
                          className={`w-full rounded-[18px] border p-3.5 text-left transition-colors ${
                            activeThread?.email === thread.email
                              ? "border-[#1DB954]/45 bg-white/[0.08]"
                              : "border-white/[0.07] bg-[#141414]/70 hover:bg-white/[0.04]"
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="truncate text-sm font-medium text-white">
                              {thread.name}
                            </span>
                            <span className="font-mono text-[10px] text-[#7C7C7C]">
                              {formatRelativeDate(thread.lastActivityAt)}
                            </span>
                          </div>
                          <p className="mt-0.5 truncate text-[11px] text-[#7C7C7C]">
                            {thread.email}
                          </p>
                        </button>
                      ))}
                    </div>

                    {activeThread && (
                      <div
                        className={`${MAC_CARD} flex flex-col justify-between overflow-hidden lg:col-span-7`}
                      >
                        <div className="flex items-center justify-between border-b border-white/[0.07] px-4 py-3">
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-white">
                              {activeThread.name}
                            </p>
                            <p className="truncate text-[11px] text-[#7C7C7C]">
                              {activeThread.email}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              deleteVisitorThread(activeThread.email);
                              notify("Thread deleted.");
                            }}
                            className="rounded-lg p-1.5 text-[#7C7C7C] hover:text-red-400"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>

                        <div className="h-64 space-y-2.5 overflow-y-auto p-4">
                          {activeThread.messages.map((m) => (
                            <div
                              key={m.id}
                              className={`flex ${
                                m.sender === "admin"
                                  ? "justify-end"
                                  : "justify-start"
                              }`}
                            >
                              <div
                                className={`max-w-[85%] rounded-2xl px-3.5 py-2 text-xs leading-relaxed ${
                                  m.sender === "admin"
                                    ? "rounded-br-sm bg-[#1DB954] font-medium text-[#090909]"
                                    : m.sender === "visitor"
                                    ? "rounded-bl-sm border border-white/[0.1] bg-[#222222] text-white"
                                    : "bg-[#121212] text-[#7C7C7C]"
                                }`}
                              >
                                {m.text}
                              </div>
                            </div>
                          ))}
                        </div>

                        <form
                          onSubmit={handleSendAdminReply}
                          className="flex items-center gap-2 border-t border-white/[0.07] bg-[#101010] p-3"
                        >
                          <input
                            type="text"
                            value={adminReplyDraft}
                            onChange={(e) => setAdminReplyDraft(e.target.value)}
                            placeholder={`Reply to ${activeThread.name}...`}
                            className="w-full bg-transparent px-2 text-xs text-white placeholder-[#6E6E6E] focus:outline-none sm:text-sm"
                          />
                          <button
                            type="submit"
                            disabled={!adminReplyDraft.trim()}
                            className="inline-flex h-8 shrink-0 items-center gap-1 rounded-xl bg-white px-3 text-xs font-semibold text-[#121212] hover:bg-[#1DB954] disabled:opacity-40"
                          >
                            <Send className="h-3 w-3" />
                            Reply
                          </button>
                        </form>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </main>
      </div>

      {/* INSTAGRAM-STYLE CURVY FLOATING BOTTOM DOCK (Desktop & Mobile) */}
      <div className="pointer-events-none fixed inset-x-0 bottom-4 z-50 flex justify-center px-3">
        <nav
          aria-label="Studio navigation dock"
          className="pointer-events-auto flex items-center gap-0.5 rounded-[32px] border border-white/[0.13] bg-[#141414]/82 px-2 py-2 shadow-[inset_0_1px_0_rgba(255,255,255,0.1),0_18px_48px_rgba(0,0,0,0.78)] backdrop-blur-2xl backdrop-saturate-150 sm:gap-1.5 sm:px-3"
        >
          {STUDIO_SPACES.map((space) => {
            const Icon = space.icon;
            const active = activeSpace === space.id;
            const badge =
              space.id === "inbox" && allThreads.length > 0
                ? allThreads.length
                : undefined;

            return (
              <button
                key={space.id}
                type="button"
                onClick={() => setActiveSpace(space.id)}
                aria-label={space.label}
                className="group relative flex h-11 w-11 flex-col items-center justify-center rounded-[22px] transition-transform active:scale-90 sm:w-14"
              >
                {active && (
                  <motion.span
                    layoutId="studio-curvy-dock-pill"
                    transition={{
                      type: "spring",
                      stiffness: 420,
                      damping: 32,
                    }}
                    className="absolute inset-0 rounded-[22px] bg-white/[0.1]"
                  />
                )}
                <Icon
                  className={`relative z-10 h-[18px] w-[18px] transition-all duration-200 group-hover:-translate-y-0.5 group-hover:scale-110 ${
                    active ? "text-white" : "text-[#8E8E8E] group-hover:text-white"
                  }`}
                />
                <span
                  className={`relative z-10 mt-1 h-1 w-1 rounded-full transition-all ${
                    active ? "scale-100 bg-[#1DB954]" : "scale-0 bg-transparent"
                  }`}
                />
                {typeof badge === "number" && (
                  <span className="absolute right-1.5 top-1.5 z-20 flex h-3.5 min-w-[14px] items-center justify-center rounded-full bg-[#1DB954] px-1 font-mono text-[9px] font-bold text-black">
                    {badge}
                  </span>
                )}
                <span className="pointer-events-none absolute -top-9 hidden whitespace-nowrap rounded-full border border-white/[0.1] bg-[#181818]/95 px-2.5 py-0.5 text-[10px] font-medium text-white opacity-0 shadow-lg backdrop-blur-xl transition-opacity group-hover:opacity-100 sm:block">
                  {space.label}
                </span>
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
