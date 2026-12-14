import React, { useMemo, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  AlertTriangle,
  Check,
  Clock,
  FileText,
  Pin,
  Plus,
  SkipForward,
  Sparkles,
  Trash2,
} from "lucide-react";
import {
  useStudioOS,
  type DayZeroItem,
  type DayZeroKind,
} from "../../context/StudioOSContext";

const MAC_CARD =
  "rounded-[22px] border border-white/[0.08] bg-[#181818]/75 backdrop-blur-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]";

export function DayZeroModule({ onNotify }: { onNotify: (msg: string) => void }) {
  const {
    dayZeroItems,
    privateNotes,
    addDayZeroItem,
    toggleDayZeroComplete,
    postponeDayZeroItem,
    logDayZeroTime,
    deleteDayZeroItem,
    savePrivateNote,
    deletePrivateNote,
  } = useStudioOS();

  const shouldReduceMotion = useReducedMotion();
  const [subTab, setSubTab] = useState<"today" | "insights" | "notes">("today");

  // New item state
  const [title, setTitle] = useState("");
  const [kind, setKind] = useState<DayZeroKind>("Task");
  const [area, setArea] = useState<DayZeroItem["area"]>("Engineering");
  const [dueDate, setDueDate] = useState(
    new Date().toISOString().slice(0, 10)
  );
  const [estimatedMinutes, setEstimatedMinutes] = useState(30);

  // Private note state
  const [noteTitle, setNoteTitle] = useState("");
  const [noteContent, setNoteContent] = useState("");
  const [noteTags, setNoteTags] = useState("Notes, Systems");
  const [notePinned, setNotePinned] = useState(false);

  const postponedInsights = useMemo(() => {
    return [...dayZeroItems]
      .filter((i) => i.postponeCount > 0 && !i.completed)
      .sort((a, b) => b.postponeCount - a.postponeCount);
  }, [dayZeroItems]);

  const timeByArea = useMemo(() => {
    const map = new Map<string, number>();
    let total = 0;
    for (const item of dayZeroItems) {
      map.set(item.area, (map.get(item.area) ?? 0) + item.actualMinutes);
      total += item.actualMinutes;
    }
    return {
      total,
      breakdown: Array.from(map.entries())
        .map(([name, mins]) => ({
          name,
          mins,
          pct: total > 0 ? Math.round((mins / total) * 100) : 0,
        }))
        .sort((a, b) => b.mins - a.mins),
    };
  }, [dayZeroItems]);

  const handleAddItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    addDayZeroItem({
      title: title.trim(),
      kind,
      area,
      dueDate: dueDate || undefined,
      estimatedMinutes: Number(estimatedMinutes) || 30,
    });
    setTitle("");
    onNotify("Added to DAYZERO.");
  };

  const handleSaveNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteTitle.trim() || !noteContent.trim()) {
      onNotify("Note title and content required.");
      return;
    }
    savePrivateNote({
      title: noteTitle.trim(),
      content: noteContent.trim(),
      tags: noteTags
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
      pinned: notePinned,
    });
    setNoteTitle("");
    setNoteContent("");
    setNotePinned(false);
    onNotify("Private note saved with AI summary.");
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#1DB954]">
            DAYZERO · Personal Operating System
          </span>
          <h2 className="mt-1 text-xl font-semibold tracking-tight text-white sm:text-2xl">
            Manage your day &amp; notice your patterns.
          </h2>
          <p className="mt-1 text-xs text-[#A7A7A7]">
            Tasks, college deadlines, routines, private AI-summarized notes, and
            deferral tracking.
          </p>
        </div>

        <div className="inline-flex rounded-2xl border border-white/[0.08] bg-[#101010]/80 p-1 text-xs">
          {(
            [
              { id: "today", label: "Day & Tasks" },
              { id: "insights", label: "Time & Deferrals" },
              { id: "notes", label: "Private Notes" },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setSubTab(t.id)}
              className={`rounded-xl px-3 py-1.5 font-medium transition-colors ${
                subTab === t.id
                  ? "bg-white/[0.1] text-white"
                  : "text-[#7C7C7C] hover:text-white"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* TODAY / TASKS & DEADLINES */}
      {subTab === "today" && (
        <div className="space-y-5">
          {/* Quick Capture */}
          <form
            onSubmit={handleAddItem}
            className={`${MAC_CARD} space-y-3 p-4 sm:p-5`}
          >
            <div className="flex flex-col gap-3 sm:flex-row">
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Add task, college deadline, goal, or routine..."
                className="flex-1 rounded-xl border border-white/[0.08] bg-[#101010] px-3.5 py-2.5 text-sm text-white placeholder-[#5E5E5E] focus:border-[#1DB954]/60 focus:outline-none"
              />
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-white px-4 py-2.5 text-xs font-semibold text-[#121212] transition-colors hover:bg-[#1DB954] hover:text-black"
              >
                <Plus className="h-3.5 w-3.5" />
                Add to Day
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              <select
                value={kind}
                onChange={(e) => setKind(e.target.value as DayZeroKind)}
                className="rounded-xl border border-white/[0.08] bg-[#101010] px-3 py-2 text-xs text-white focus:outline-none"
              >
                {["Task", "Deadline", "Goal", "Routine", "Project"].map((k) => (
                  <option key={k} value={k}>
                    {k}
                  </option>
                ))}
              </select>
              <select
                value={area}
                onChange={(e) => setArea(e.target.value as DayZeroItem["area"])}
                className="rounded-xl border border-white/[0.08] bg-[#101010] px-3 py-2 text-xs text-white focus:outline-none"
              >
                {[
                  "Engineering",
                  "College",
                  "Cloud/DevOps",
                  "Cybersecurity",
                  "Personal",
                ].map((a) => (
                  <option key={a} value={a}>
                    {a}
                  </option>
                ))}
              </select>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="rounded-xl border border-white/[0.08] bg-[#101010] px-3 py-2 text-xs text-white focus:outline-none"
              />
              <input
                type="number"
                min={5}
                step={5}
                value={estimatedMinutes}
                onChange={(e) => setEstimatedMinutes(Number(e.target.value))}
                placeholder="Est. mins"
                className="rounded-xl border border-white/[0.08] bg-[#101010] px-3 py-2 text-xs text-white focus:outline-none"
              />
            </div>
          </form>

          {/* Items List */}
          <div className="space-y-2.5">
            {dayZeroItems.map((item) => (
              <motion.div
                key={item.id}
                layout={!shouldReduceMotion}
                className={`${MAC_CARD} flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center ${
                  item.completed ? "opacity-60" : ""
                }`}
              >
                <div className="flex items-start gap-3">
                  <button
                    type="button"
                    onClick={() => toggleDayZeroComplete(item.id)}
                    aria-label="Toggle completion"
                    className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors ${
                      item.completed
                        ? "border-[#1DB954] bg-[#1DB954] text-black"
                        : "border-white/20 bg-[#111111] hover:border-[#1DB954]"
                    }`}
                  >
                    {item.completed && <Check className="h-3.5 w-3.5" />}
                  </button>

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="rounded-md bg-white/[0.06] px-1.5 py-0.5 font-mono text-[10px] text-[#D4D4D4]">
                        {item.kind}
                      </span>
                      <span className="rounded-md border border-white/[0.06] px-1.5 py-0.5 font-mono text-[10px] text-[#7C7C7C]">
                        {item.area}
                      </span>
                      {item.postponeCount >= 2 && !item.completed && (
                        <span className="inline-flex items-center gap-1 rounded-md bg-amber-500/15 px-1.5 py-0.5 font-mono text-[10px] text-amber-300">
                          <AlertTriangle className="h-2.5 w-2.5" />
                          Postponed {item.postponeCount}×
                        </span>
                      )}
                    </div>
                    <p
                      className={`mt-1 text-sm font-medium ${
                        item.completed
                          ? "text-[#7C7C7C] line-through"
                          : "text-white"
                      }`}
                    >
                      {item.title}
                    </p>
                    <p className="mt-1 font-mono text-[10px] text-[#7C7C7C]">
                      {item.dueDate ? `Due ${item.dueDate} · ` : ""}
                      Logged {item.actualMinutes}m / Est. {item.estimatedMinutes}m
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-1.5 pl-8 sm:pl-0">
                  <button
                    type="button"
                    onClick={() => {
                      logDayZeroTime(item.id, 15);
                      onNotify(`Logged +15m on "${item.title.slice(0, 22)}..."`);
                    }}
                    className="inline-flex items-center gap-1 rounded-xl border border-white/[0.08] bg-[#121212] px-2.5 py-1.5 font-mono text-[11px] text-[#D4D4D4] hover:border-[#1DB954]/40 hover:text-white"
                  >
                    <Clock className="h-3 w-3 text-[#1DB954]" />
                    +15m
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      postponeDayZeroItem(item.id);
                      onNotify("Deferred by 1 day — DAYZERO tracked this.");
                    }}
                    title="Postpone 1 day"
                    className="inline-flex items-center gap-1 rounded-xl border border-white/[0.08] bg-[#121212] px-2.5 py-1.5 text-[11px] text-[#A7A7A7] hover:text-amber-300"
                  >
                    <SkipForward className="h-3 w-3" />
                    Defer
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteDayZeroItem(item.id)}
                    aria-label="Delete item"
                    className="rounded-xl border border-white/[0.08] bg-[#121212] p-1.5 text-[#6E6E6E] hover:text-red-400"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {/* TIME & DEFERRAL INSIGHTS */}
      {subTab === "insights" && (
        <div className="grid gap-5 lg:grid-cols-2">
          {/* Postponement Pattern Detector */}
          <div className={`${MAC_CARD} space-y-4 p-5`}>
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-amber-300" />
              <h3 className="text-sm font-semibold text-white">
                What You Keep Postponing
              </h3>
            </div>
            <p className="text-xs text-[#A7A7A7]">
              DAYZERO notices tasks you defer repeatedly so you can break them
              down or reschedule intentionally.
            </p>

            {postponedInsights.length === 0 ? (
              <p className="rounded-xl border border-white/[0.06] bg-[#111111] p-4 text-xs text-[#7C7C7C]">
                No repeated deferrals detected right now.
              </p>
            ) : (
              <div className="space-y-2.5">
                {postponedInsights.map((it) => (
                  <div
                    key={it.id}
                    className="flex items-center justify-between rounded-xl border border-amber-500/20 bg-amber-500/[0.05] px-3.5 py-3"
                  >
                    <div className="min-w-0 pr-3">
                      <p className="truncate text-xs font-medium text-white">
                        {it.title}
                      </p>
                      <p className="mt-0.5 font-mono text-[10px] text-[#A7A7A7]">
                        {it.area} · Due {it.dueDate}
                      </p>
                    </div>
                    <span className="shrink-0 rounded-full bg-amber-500/20 px-2.5 py-1 font-mono text-[10px] font-semibold text-amber-200">
                      {it.postponeCount}× deferred
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Where Your Time Actually Goes */}
          <div className={`${MAC_CARD} space-y-4 p-5`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-[#1DB954]" />
                <h3 className="text-sm font-semibold text-white">
                  Where Your Time Actually Goes
                </h3>
              </div>
              <span className="font-mono text-xs text-[#A7A7A7]">
                {timeByArea.total} mins total
              </span>
            </div>

            <div className="space-y-3 pt-1">
              {timeByArea.breakdown.map((row) => (
                <div key={row.name} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[#E5E5E5]">{row.name}</span>
                    <span className="font-mono text-[#A7A7A7]">
                      {row.mins}m ({row.pct}%)
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-[#111111]">
                    <div
                      className="h-full rounded-full bg-[#1DB954] transition-all duration-300"
                      style={{ width: `${row.pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* PRIVATE AI-ASSISTED NOTES */}
      {subTab === "notes" && (
        <div className="space-y-5">
          <form
            onSubmit={handleSaveNote}
            className={`${MAC_CARD} space-y-3 p-5`}
          >
            <div className="flex items-center gap-2 text-xs font-medium text-[#1DB954]">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Private AI-Summarized Note</span>
            </div>
            <input
              type="text"
              value={noteTitle}
              onChange={(e) => setNoteTitle(e.target.value)}
              placeholder="Note title..."
              className="w-full rounded-xl border border-white/[0.08] bg-[#101010] px-3.5 py-2 text-sm text-white placeholder-[#5E5E5E] focus:border-[#1DB954]/60 focus:outline-none"
            />
            <textarea
              rows={4}
              value={noteContent}
              onChange={(e) => setNoteContent(e.target.value)}
              placeholder="Write private thoughts, study summaries, or meeting notes..."
              className="w-full rounded-xl border border-white/[0.08] bg-[#101010] p-3.5 text-sm text-white placeholder-[#5E5E5E] focus:border-[#1DB954]/60 focus:outline-none"
            />
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <input
                  type="text"
                  value={noteTags}
                  onChange={(e) => setNoteTags(e.target.value)}
                  placeholder="Tags"
                  className="rounded-xl border border-white/[0.08] bg-[#101010] px-3 py-1.5 text-xs text-white focus:outline-none"
                />
                <label className="flex items-center gap-1.5 text-xs text-[#A7A7A7]">
                  <input
                    type="checkbox"
                    checked={notePinned}
                    onChange={(e) => setNotePinned(e.target.checked)}
                    className="accent-[#1DB954]"
                  />
                  Pin
                </label>
              </div>
              <button
                type="submit"
                className="rounded-xl bg-white px-4 py-2 text-xs font-semibold text-[#121212] hover:bg-[#1DB954] hover:text-black"
              >
                Save Private Note
              </button>
            </div>
          </form>

          <div className="grid gap-3 sm:grid-cols-2">
            {privateNotes.map((note) => (
              <div key={note.id} className={`${MAC_CARD} space-y-3 p-5`}>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <FileText className="h-4 w-4 text-[#1DB954]" />
                    <h3 className="text-sm font-semibold text-white">
                      {note.title}
                    </h3>
                  </div>
                  <div className="flex items-center gap-1">
                    {note.pinned && <Pin className="h-3.5 w-3.5 text-[#1DB954]" />}
                    <button
                      type="button"
                      onClick={() => deletePrivateNote(note.id)}
                      className="rounded-lg p-1 text-[#6E6E6E] hover:text-red-400"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
                <p className="text-xs leading-relaxed text-[#CCCCCC]">
                  {note.content}
                </p>
                <div className="rounded-xl border border-[#1DB954]/20 bg-[#1DB954]/[0.05] p-3 text-[11px] text-[#D4D4D4]">
                  <span className="font-mono text-[10px] uppercase tracking-wider text-[#1DB954]">
                    Key Takeaway ·{" "}
                  </span>
                  {note.aiSummary}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {note.tags.map((t) => (
                    <span
                      key={t}
                      className="rounded-md bg-[#121212] px-2 py-0.5 text-[10px] text-[#A7A7A7]"
                    >
                      #{t}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
