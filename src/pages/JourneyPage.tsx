import { useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronDown, ExternalLink } from "lucide-react";
import { type JourneyMilestone } from "../data/journey";
import { useContent } from "../context/ContentContext";
import { PageTransition } from "../components/PageTransition";

type FilterStatus = "All" | JourneyMilestone["status"];

const STATUS_BADGE: Record<JourneyMilestone["status"], string> = {
  Foundation: "border-white/10 bg-white/[0.04] text-[#D4D4D4]",
  Active: "border-[#1DB954]/30 bg-[#1DB954]/10 text-[#1DB954]",
  Milestone: "border-white/15 bg-white/[0.08] text-white",
  Upcoming: "border-white/10 bg-[#121212] text-[#7C7C7C]",
};

export function JourneyPage() {
  const [filter, setFilter] = useState<FilterStatus>("All");
  const [expandedId, setExpandedId] = useState<string>("cs-education");
  const shouldReduceMotion = useReducedMotion();
  const { milestones } = useContent();

  const items = useMemo(() => {
    if (filter === "All") return milestones;
    return milestones.filter((m) => m.status === filter);
  }, [filter, milestones]);

  return (
    <PageTransition>
      <div className="space-y-10">
        {/* Header */}
        <header className="space-y-3">
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#1DB954]">
            Learning Journey
          </p>
          <h1 className="text-3xl font-semibold tracking-[-0.025em] text-white sm:text-4xl">
            An evolving timeline.
          </h1>
          <p className="max-w-2xl text-sm text-[#A7A7A7] sm:text-base">
            From computer science fundamentals and Python practice to Linux,
            cloud infrastructure, DevOps experiments, and cybersecurity. Dates
            are listed only where recorded publicly; upcoming steps remain open.
          </p>
        </header>

        {/* Filter */}
        <div className="flex flex-wrap gap-2">
          {(["All", "Active", "Milestone", "Upcoming"] as FilterStatus[]).map(
            (status) => {
              const active = filter === status;
              return (
                <button
                  key={status}
                  type="button"
                  onClick={() => setFilter(status)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                    active
                      ? "bg-white text-[#121212]"
                      : "border border-white/[0.08] bg-[#161616] text-[#A7A7A7] hover:border-white/20 hover:text-white"
                  }`}
                >
                  {status}
                </button>
              );
            }
          )}
        </div>

        {/* Interactive Vertical Timeline */}
        <div className="relative pl-6 sm:pl-8">
          {/* Vertical Spine */}
          <div
            aria-hidden="true"
            className="absolute bottom-2 left-2 top-2 w-px bg-gradient-to-b from-[#1DB954]/60 via-white/[0.1] to-transparent sm:left-3"
          />

          <div className="space-y-4">
            {items.map((milestone, index) => {
              const isExpanded = expandedId === milestone.id;
              return (
                <motion.div
                  key={milestone.id}
                  initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-40px" }}
                  transition={{
                    duration: shouldReduceMotion ? 0 : 0.3,
                    delay: shouldReduceMotion ? 0 : Math.min(index * 0.04, 0.2),
                  }}
                  className="relative"
                >
                  {/* Timeline Node */}
                  <span
                    aria-hidden="true"
                    className={`absolute -left-[22px] top-6 h-3 w-3 rounded-full border-2 border-[#121212] transition-colors sm:-left-[26px] ${
                      milestone.status === "Upcoming"
                        ? "bg-[#3A3A3A]"
                        : isExpanded || milestone.status === "Milestone"
                        ? "bg-[#1DB954]"
                        : "bg-[#6E6E6E]"
                    }`}
                  />

                  <div
                    className={`rounded-2xl border transition-colors ${
                      isExpanded
                        ? "border-white/[0.14] bg-[#1A1A1A]"
                        : "border-white/[0.06] bg-[#161616] hover:border-white/[0.12]"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedId(isExpanded ? "" : milestone.id)
                      }
                      aria-expanded={isExpanded}
                      className="flex w-full items-start justify-between gap-4 p-5 text-left sm:p-6"
                    >
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-[11px] text-[#7C7C7C]">
                            {milestone.timeframe}
                          </span>
                          <span className="text-[#4A4A4A]">·</span>
                          <span className="font-mono text-[11px] uppercase tracking-wider text-[#A7A7A7]">
                            {milestone.phase}
                          </span>
                          <span
                            className={`rounded-full border px-2 py-0.5 font-mono text-[10px] ${
                              STATUS_BADGE[milestone.status]
                            }`}
                          >
                            {milestone.status}
                          </span>
                        </div>

                        <h2 className="text-base font-semibold tracking-tight text-white sm:text-lg">
                          {milestone.title}
                        </h2>
                      </div>

                      <ChevronDown
                        className={`mt-1 h-4 w-4 shrink-0 text-[#7C7C7C] transition-transform duration-200 ${
                          isExpanded ? "rotate-180 text-white" : ""
                        }`}
                      />
                    </button>

                    <AnimatePresence initial={false}>
                      {isExpanded && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{
                            duration: shouldReduceMotion ? 0 : 0.22,
                            ease: [0.22, 1, 0.36, 1],
                          }}
                          className="overflow-hidden"
                        >
                          <div className="space-y-4 border-t border-white/[0.06] px-5 pb-5 pt-4 sm:px-6 sm:pb-6">
                            <p className="text-sm leading-relaxed text-[#D0D0D0]">
                              {milestone.summary}
                            </p>

                            <div className="flex flex-wrap gap-1.5">
                              {milestone.topics.map((topic) => (
                                <span
                                  key={topic}
                                  className="rounded-lg border border-white/[0.07] bg-[#121212] px-2.5 py-1 text-xs text-[#A7A7A7]"
                                >
                                  {topic}
                                </span>
                              ))}
                            </div>

                            {milestone.link && (
                              <div className="pt-1">
                                <a
                                  href={milestone.link.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1DB954] hover:underline"
                                >
                                  {milestone.link.label}
                                  <ExternalLink className="h-3 w-3" />
                                </a>
                              </div>
                            )}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </PageTransition>
  );
}
