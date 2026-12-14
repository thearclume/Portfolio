import { useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, BookOpen, Calendar, Clock, Search, X } from "lucide-react";
import { useContent, type BlogPost } from "../context/ContentContext";
import { formatRelativeDate } from "../services/github";
import { MarkdownRenderer } from "../components/MarkdownRenderer";
import { PageTransition } from "../components/PageTransition";

export function WritingPage() {
  const { blogs } = useContent();
  const [category, setCategory] = useState<string>("All");
  const [search, setSearch] = useState("");
  const [activePost, setActivePost] = useState<BlogPost | null>(null);
  const shouldReduceMotion = useReducedMotion();

  const publishedBlogs = useMemo(
    () =>
      blogs
        .filter((b) => b.status === "published")
        .sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        ),
    [blogs]
  );

  const categories = useMemo(() => {
    const set = new Set<string>(publishedBlogs.map((b) => b.category));
    return ["All", ...Array.from(set)];
  }, [publishedBlogs]);

  const filtered = useMemo(() => {
    return publishedBlogs.filter((post) => {
      const matchesCat = category === "All" || post.category === category;
      const q = search.trim().toLowerCase();
      const matchesQuery =
        !q ||
        post.title.toLowerCase().includes(q) ||
        post.excerpt.toLowerCase().includes(q) ||
        post.tags.some((t) => t.toLowerCase().includes(q));
      return matchesCat && matchesQuery;
    });
  }, [publishedBlogs, category, search]);

  return (
    <PageTransition>
      <div className="space-y-10">
        <header className="space-y-3">
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#1DB954]">
            Writing &amp; Notes
          </p>
          <h1 className="text-3xl font-semibold tracking-[-0.025em] text-white sm:text-4xl">
            Ideas, logs, and reflections.
          </h1>
          <p className="max-w-2xl text-sm text-[#A7A7A7] sm:text-base">
            Notes on systems, cloud experiments, Linux, security, and things I&apos;m
            figuring out along the way.
          </p>
        </header>

        {/* Search & Category Filter */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-1.5">
            {categories.map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                    active
                      ? "bg-white text-[#121212]"
                      : "border border-white/[0.08] bg-[#161616] text-[#A7A7A7] hover:border-white/20 hover:text-white"
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#6E6E6E]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search notes..."
              className="w-full rounded-xl border border-white/[0.08] bg-[#161616] py-2 pl-8 pr-3 text-xs text-white placeholder-[#6E6E6E] focus:border-[#1DB954]/50 focus:outline-none"
            />
          </div>
        </div>

        {/* Posts List */}
        {filtered.length === 0 ? (
          <div className="rounded-[24px] border border-white/[0.07] bg-[#161616]/80 p-10 text-center backdrop-blur-xl">
            <BookOpen className="mx-auto h-6 w-6 text-[#6E6E6E]" />
            <p className="mt-3 text-sm text-[#A7A7A7]">
              No published posts match your filter yet.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filtered.map((post, idx) => (
              <motion.article
                key={post.id}
                initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: shouldReduceMotion ? 0 : 0.25,
                  delay: shouldReduceMotion ? 0 : idx * 0.04,
                }}
                onClick={() => setActivePost(post)}
                className="group cursor-pointer rounded-[24px] border border-white/[0.08] bg-[#171717]/80 p-6 backdrop-blur-xl transition-all hover:border-[#1DB954]/35 hover:bg-[#1C1C1C]"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2">
                    <span className="rounded-full border border-white/[0.08] bg-[#121212] px-2.5 py-0.5 font-mono text-[10px] text-[#1DB954]">
                      {post.category}
                    </span>
                    {post.featured && (
                      <span className="rounded-full bg-[#1DB954]/15 px-2 py-0.5 font-mono text-[10px] text-[#1DB954]">
                        Featured
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-3 font-mono text-[11px] text-[#7C7C7C]">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3 w-3" />
                      {formatRelativeDate(post.createdAt)}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {post.readingTime}
                    </span>
                  </div>
                </div>

                <div className="mt-3 flex items-start justify-between gap-4">
                  <h2 className="text-lg font-semibold tracking-tight text-white transition-colors group-hover:text-[#1DB954] sm:text-xl">
                    {post.title}
                  </h2>
                  <ArrowUpRight className="mt-1 h-4 w-4 shrink-0 text-[#6E6E6E] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-white" />
                </div>

                <p className="mt-2 text-sm leading-relaxed text-[#A7A7A7]">
                  {post.excerpt}
                </p>

                {post.tags.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {post.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-lg border border-white/[0.06] bg-[#121212] px-2.5 py-0.5 text-[11px] text-[#A7A7A7]"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                )}
              </motion.article>
            ))}
          </div>
        )}

        {/* Reader Modal with Blurry Mac Curve */}
        <AnimatePresence>
          {activePost && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setActivePost(null)}
                className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md"
              />
              <motion.div
                initial={{ opacity: 0, scale: shouldReduceMotion ? 1 : 0.96, y: 12 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: shouldReduceMotion ? 1 : 0.97, y: 8 }}
                transition={{ duration: shouldReduceMotion ? 0 : 0.22 }}
                role="dialog"
                aria-modal="true"
                className="fixed inset-x-3 top-1/2 z-50 mx-auto flex max-h-[85vh] max-w-2xl -translate-y-1/2 flex-col overflow-hidden rounded-[28px] border border-white/[0.1] bg-[#161616]/85 shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_24px_60px_rgba(0,0,0,0.65)] backdrop-blur-2xl backdrop-saturate-150 sm:inset-x-6"
              >
                <div className="flex items-center justify-between border-b border-white/[0.08] px-6 py-4">
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
                    <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
                    <span className="h-2.5 w-2.5 rounded-full bg-[#1DB954]/70" />
                    <span className="ml-2 font-mono text-[11px] text-[#7C7C7C]">
                      {activePost.category} · {activePost.readingTime}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActivePost(null)}
                    aria-label="Close reader"
                    className="rounded-lg p-1.5 text-[#A7A7A7] hover:bg-white/[0.08] hover:text-white"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div className="overflow-y-auto px-6 py-6 sm:px-8 sm:py-7">
                  <h2 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                    {activePost.title}
                  </h2>
                  <p className="mt-2 font-mono text-xs text-[#7C7C7C]">
                    Published {formatRelativeDate(activePost.createdAt)}
                  </p>
                  <div className="mt-6 border-t border-white/[0.06] pt-6">
                    <MarkdownRenderer content={activePost.content} />
                  </div>
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </div>
    </PageTransition>
  );
}
