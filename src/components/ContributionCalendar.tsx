import { useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ExternalLink, RefreshCw, AlertCircle } from "lucide-react";
import type { ContributionDay } from "../services/github";
import { useGitHub } from "../context/GitHubContext";
import { PROFILE } from "../data/profile";

interface ContributionCalendarProps {
  compact?: boolean;
}

interface TooltipState {
  day: ContributionDay;
  weekIndex: number;
  dayIndex: number;
  totalWeeks: number;
}

const LEVEL_STYLES: Record<0 | 1 | 2 | 3 | 4, string> = {
  0: "bg-[#191919] border border-white/[0.04]",
  1: "bg-[#0E4429] border border-[#1DB954]/10",
  2: "bg-[#006D32] border border-[#1DB954]/20",
  3: "bg-[#169C46] border border-[#1DB954]/30",
  4: "bg-[#1DB954] border border-[#1DB954]/50",
};

const MONTH_NAMES = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

function formatCalendarDate(dateStr: string): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  if (!y || !m || !d) return dateStr;
  const date = new Date(Date.UTC(y, m - 1, d));
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

function buildWeekColumns(days: ContributionDay[]) {
  if (days.length === 0) {
    return { weeks: [] as (ContributionDay | null)[][], monthLabels: [] as { label: string; colIndex: number }[] };
  }

  const sorted = [...days].sort((a, b) => a.date.localeCompare(b.date));
  const [firstY, firstM, firstD] = sorted[0].date.split("-").map(Number);
  const startWeekday = new Date(Date.UTC(firstY, firstM - 1, firstD)).getUTCDay();

  const padded: (ContributionDay | null)[] = Array(startWeekday).fill(null);
  for (const day of sorted) {
    padded.push(day);
  }
  while (padded.length % 7 !== 0) {
    padded.push(null);
  }

  const weeks: (ContributionDay | null)[][] = [];
  for (let i = 0; i < padded.length; i += 7) {
    weeks.push(padded.slice(i, i + 7));
  }

  const monthLabels: { label: string; colIndex: number }[] = [];
  let lastMonth = -1;

  weeks.forEach((week, colIndex) => {
    const firstValidDay = week.find((d) => d !== null);
    if (!firstValidDay) return;
    const monthIndex = Number(firstValidDay.date.slice(5, 7)) - 1;
    if (monthIndex !== lastMonth) {
      // Avoid crowding labels if the first partial week transitions immediately
      const prev = monthLabels[monthLabels.length - 1];
      if (!prev || colIndex - prev.colIndex >= 2) {
        monthLabels.push({
          label: MONTH_NAMES[monthIndex] ?? "",
          colIndex,
        });
      }
      lastMonth = monthIndex;
    }
  });

  return { weeks, monthLabels };
}

export function ContributionCalendar({ compact = false }: ContributionCalendarProps) {
  const { data, loading, refreshing, refresh } = useGitHub();
  const shouldReduceMotion = useReducedMotion();
  const [selectedPeriod, setSelectedPeriod] = useState<string>("last");
  const [hovered, setHovered] = useState<TooltipState | null>(null);

  const calendar = data?.calendar ?? null;
  const availablePeriods = useMemo(() => {
    const base = [{ key: "last", label: "Last Year" }];
    if (calendar?.years?.length) {
      for (const y of calendar.years) {
        base.push({ key: y, label: y });
      }
    }
    return base;
  }, [calendar]);

  const activeDays = useMemo(() => {
    if (!calendar) return [];
    if (selectedPeriod === "last") {
      return calendar.lastYearContributions;
    }
    return calendar.contributionsByYear[selectedPeriod] ?? [];
  }, [calendar, selectedPeriod]);

  const activeTotal = useMemo(() => {
    if (!calendar) return null;
    if (selectedPeriod === "last") {
      return calendar.lastYearTotal;
    }
    return calendar.totalsByYear[selectedPeriod] ?? 0;
  }, [calendar, selectedPeriod]);

  const { weeks, monthLabels } = useMemo(
    () => buildWeekColumns(activeDays),
    [activeDays]
  );

  return (
    <div className="rounded-2xl border border-white/[0.07] bg-[#181818] p-5 sm:p-6">
      {/* Header row */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="inline-block h-2 w-2 rounded-full bg-[#1DB954]" />
            <h3 className="text-sm font-medium tracking-tight text-white">
              GitHub Contribution Activity
            </h3>
          </div>
          <p className="mt-1 text-xs text-[#A7A7A7]">
            {loading ? (
              "Loading live activity for @thearclume..."
            ) : activeTotal !== null ? (
              <>
                <span className="font-mono font-medium text-white tabular-nums">
                  {activeTotal.toLocaleString()}
                </span>{" "}
                {activeTotal === 1 ? "contribution" : "contributions"}{" "}
                {selectedPeriod === "last"
                  ? "in the last 12 months"
                  : `in ${selectedPeriod}`}
              </>
            ) : (
              "Live contribution data from github.com/thearclume"
            )}
          </p>
        </div>

        {/* Year selector & controls */}
        <div className="flex flex-wrap items-center gap-2">
          {availablePeriods.length > 0 && !loading && calendar && (
            <div
              className="inline-flex items-center rounded-lg border border-white/[0.07] bg-[#121212] p-0.5"
              role="tablist"
              aria-label="Contribution period"
            >
              {availablePeriods.map((period) => {
                const isActive = selectedPeriod === period.key;
                return (
                  <button
                    key={period.key}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setSelectedPeriod(period.key)}
                    className={`relative rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                      isActive ? "text-white" : "text-[#A7A7A7] hover:text-white"
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId={
                          compact
                            ? "calendar-period-compact"
                            : "calendar-period-full"
                        }
                        transition={{ duration: shouldReduceMotion ? 0 : 0.22 }}
                        className="absolute inset-0 rounded-md bg-[#262626]"
                      />
                    )}
                    <span className="relative z-10">{period.label}</span>
                  </button>
                );
              })}
            </div>
          )}

          <button
            type="button"
            onClick={() => void refresh()}
            disabled={refreshing || loading}
            aria-label="Refresh GitHub contribution data"
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.07] bg-[#121212] px-2.5 py-1.5 text-xs text-[#A7A7A7] transition-colors hover:border-white/15 hover:text-white disabled:opacity-50"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${refreshing ? "animate-spin text-[#1DB954]" : ""}`}
            />
            <span className="hidden sm:inline">Refresh</span>
          </button>

          <a
            href={PROFILE.socials.github}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.07] bg-[#121212] px-2.5 py-1.5 text-xs text-[#A7A7A7] transition-colors hover:border-[#1DB954]/40 hover:text-white"
          >
            <span>@thearclume</span>
            <ExternalLink className="h-3 w-3" />
          </a>
        </div>
      </div>

      {/* Calendar Body */}
      <div className="mt-5">
        {loading ? (
          <div className="space-y-2 py-4">
            <div className="h-[112px] w-full animate-pulse rounded-xl bg-white/[0.03]" />
            <div className="flex justify-between text-[11px] text-[#6E6E6E]">
              <span>Fetching contribution grid...</span>
              <span>github.com/thearclume</span>
            </div>
          </div>
        ) : !calendar || data?.calendarError ? (
          <div className="flex flex-col items-start justify-between gap-4 rounded-xl border border-white/[0.06] bg-[#121212] p-5 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#A7A7A7]" />
              <div>
                <p className="text-sm font-medium text-white">
                  Live contribution graph temporarily unavailable
                </p>
                <p className="mt-1 text-xs text-[#A7A7A7]">
                  The public contribution feed could not be reached right now. View
                  the live graph directly on GitHub.
                </p>
              </div>
            </div>
            <a
              href={PROFILE.socials.github}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-[#1E1E1E] px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-[#2A2A2A]"
            >
              Open GitHub Profile
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        ) : (
          <div className="relative">
            {/* Floating animated tooltip */}
            <AnimatePresence>
              {hovered && (
                <motion.div
                  key={`tip-${hovered.day.date}`}
                  initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 4, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: shouldReduceMotion ? 0 : 2, scale: 0.98 }}
                  transition={{ duration: shouldReduceMotion ? 0 : 0.14 }}
                  style={{
                    left: `clamp(12px, ${((hovered.weekIndex + 0.5) / Math.max(hovered.totalWeeks, 1)) * 100}%, calc(100% - 12px))`,
                    transform:
                      hovered.weekIndex < 6
                        ? "translateX(0%)"
                        : hovered.weekIndex > hovered.totalWeeks - 7
                        ? "translateX(-100%)"
                        : "translateX(-50%)",
                  }}
                  className="pointer-events-none absolute -top-9 z-20 hidden whitespace-nowrap rounded-lg border border-white/10 bg-[#242424] px-2.5 py-1 text-[11px] text-white shadow-xl sm:block"
                >
                  <span className="font-mono font-medium text-[#1DB954]">
                    {hovered.day.count}
                  </span>{" "}
                  {hovered.day.count === 1 ? "contribution" : "contributions"} ·{" "}
                  <span className="text-[#A7A7A7]">
                    {formatCalendarDate(hovered.day.date)}
                  </span>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Scrollable container on very narrow screens so cells remain crisp and touch-friendly */}
            <div className="overflow-x-auto pb-2">
              <div className="min-w-[660px]">
                {/* Month labels */}
                <div className="mb-1.5 flex pl-8">
                  <div
                    className="relative grid flex-1 gap-[3px]"
                    style={{
                      gridTemplateColumns: `repeat(${weeks.length}, minmax(0, 1fr))`,
                    }}
                  >
                    {monthLabels.map((m) => (
                      <span
                        key={`${m.label}-${m.colIndex}`}
                        style={{ gridColumnStart: m.colIndex + 1 }}
                        className="text-[10px] font-medium text-[#7C7C7C]"
                      >
                        {m.label}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Grid + Day labels */}
                <div className="flex items-stretch gap-2">
                  <div className="grid w-6 shrink-0 grid-rows-7 gap-[3px] py-[1px] text-[10px] text-[#6E6E6E]">
                    <span />
                    <span className="flex items-center">Mon</span>
                    <span />
                    <span className="flex items-center">Wed</span>
                    <span />
                    <span className="flex items-center">Fri</span>
                    <span />
                  </div>

                  <div
                    className="grid flex-1 gap-[3px]"
                    style={{
                      gridTemplateColumns: `repeat(${weeks.length}, minmax(0, 1fr))`,
                    }}
                    onMouseLeave={() => setHovered(null)}
                  >
                    {weeks.map((week, weekIdx) => (
                      <div key={weekIdx} className="grid grid-rows-7 gap-[3px]">
                        {week.map((day, dayIdx) => {
                          if (!day) {
                            return (
                              <div
                                key={`empty-${weekIdx}-${dayIdx}`}
                                className="aspect-square w-full rounded-[3px] bg-transparent"
                              />
                            );
                          }

                          const isHovered = hovered?.day.date === day.date;
                          return (
                            <button
                              key={day.date}
                              type="button"
                              aria-label={`${day.count} ${
                                day.count === 1 ? "contribution" : "contributions"
                              } on ${formatCalendarDate(day.date)}`}
                              onMouseEnter={() =>
                                setHovered({
                                  day,
                                  weekIndex: weekIdx,
                                  dayIndex: dayIdx,
                                  totalWeeks: weeks.length,
                                })
                              }
                              onFocus={() =>
                                setHovered({
                                  day,
                                  weekIndex: weekIdx,
                                  dayIndex: dayIdx,
                                  totalWeeks: weeks.length,
                                })
                              }
                              onBlur={() => setHovered(null)}
                              className={`aspect-square w-full rounded-[3px] transition-transform duration-150 focus:outline-none ${
                                LEVEL_STYLES[day.level]
                              } ${
                                isHovered
                                  ? "scale-125 ring-1 ring-white/60"
                                  : "hover:scale-110"
                              }`}
                            />
                          );
                        })}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Footer bar: interactive readout + legend */}
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.05] pt-3 text-[11px] text-[#A7A7A7]">
              <div className="min-h-[18px] flex items-center">
                <AnimatePresence mode="wait">
                  {hovered ? (
                    <motion.span
                      key={hovered.day.date}
                      initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 2 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.14 }}
                      className="text-white"
                    >
                      <span className="font-mono font-medium text-[#1DB954]">
                        {hovered.day.count}
                      </span>{" "}
                      {hovered.day.count === 1 ? "contribution" : "contributions"} on{" "}
                      <span className="text-[#D4D4D4]">
                        {formatCalendarDate(hovered.day.date)}
                      </span>
                    </motion.span>
                  ) : (
                    <motion.span
                      key="hint"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="text-[#7C7C7C]"
                    >
                      Hover or focus any day cell to inspect exact activity
                    </motion.span>
                  )}
                </AnimatePresence>
              </div>

              <div className="flex items-center gap-1.5 text-[11px] text-[#7C7C7C]">
                <span>Less</span>
                {([0, 1, 2, 3, 4] as const).map((lvl) => (
                  <span
                    key={lvl}
                    className={`inline-block h-2.5 w-2.5 rounded-[2px] ${LEVEL_STYLES[lvl]}`}
                  />
                ))}
                <span>More</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
