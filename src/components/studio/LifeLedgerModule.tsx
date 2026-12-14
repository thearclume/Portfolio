import React, { useMemo, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowUp, Calendar, Check, Clock, Plus, Trash2 } from "lucide-react";
import {
  useStudioOS,
  type LedgerCategory,
  type LedgerRecord,
} from "../../context/StudioOSContext";

const MAC_CARD =
  "rounded-[22px] border border-white/[0.08] bg-[#181818]/75 backdrop-blur-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]";

const CATEGORIES: LedgerCategory[] = [
  "Subscription",
  "Bill",
  "Renewal",
  "Warranty",
  "Document",
  "Purchase",
  "Commitment",
];

const QUICK_PRESETS: {
  label: string;
  title: string;
  category: LedgerCategory;
  days: number;
  cycle: LedgerRecord["billingCycle"];
  amount?: string;
}[] = [
  {
    label: "+ Subscription",
    title: "Spotify / Cloud Tool",
    category: "Subscription",
    days: 30,
    cycle: "Monthly",
    amount: "119",
  },
  {
    label: "+ Bill",
    title: "Internet / Utility Bill",
    category: "Bill",
    days: 7,
    cycle: "Monthly",
  },
  {
    label: "+ Renewal",
    title: "Domain / License Renewal",
    category: "Renewal",
    days: 365,
    cycle: "Yearly",
  },
  {
    label: "+ Warranty",
    title: "Device Warranty",
    category: "Warranty",
    days: 365,
    cycle: "One-time",
  },
  {
    label: "+ Document",
    title: "ID / Certificate Check",
    category: "Document",
    days: 30,
    cycle: "One-time",
  },
];

function datePlusDays(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

function getDaysUntil(dateStr: string): number {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(target.getTime())) return 999;
  return Math.round((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
}

function getUrgencyBadge(days: number, resolved: boolean) {
  if (resolved) {
    return {
      label: "Done",
      cls: "border-white/10 bg-white/[0.04] text-[#7C7C7C]",
    };
  }
  if (days < 0) {
    return {
      label: `${Math.abs(days)}d overdue`,
      cls: "border-red-500/30 bg-red-500/15 text-red-300",
    };
  }
  if (days === 0) {
    return {
      label: "Today",
      cls: "border-amber-500/30 bg-amber-500/15 text-amber-200",
    };
  }
  if (days <= 7) {
    return {
      label: `${days}d left`,
      cls: "border-amber-500/30 bg-amber-500/15 text-amber-200",
    };
  }
  if (days <= 30) {
    return {
      label: `${days}d left`,
      cls: "border-[#1DB954]/30 bg-[#1DB954]/15 text-[#1DB954]",
    };
  }
  return {
    label: `${days}d`,
    cls: "border-white/10 bg-[#121212] text-[#8E8E8E]",
  };
}

/** Extracts an inline amount like "₹199" or "499" from quick input if amount field is blank */
function parseQuickInput(raw: string): { cleanTitle: string; extractedAmount?: number } {
  const currencyMatch = raw.match(/(?:₹|rs\.?|inr)\s*(\d+(?:\.\d+)?)/i);
  if (currencyMatch) {
    const val = Number(currencyMatch[1]);
    const cleanTitle = raw.replace(currencyMatch[0], "").replace(/\s{2,}/g, " ").trim();
    return { cleanTitle: cleanTitle || raw.trim(), extractedAmount: val };
  }
  return { cleanTitle: raw.trim() };
}

export function LifeLedgerModule({ onNotify }: { onNotify: (msg: string) => void }) {
  const {
    ledgerRecords,
    addLedgerRecord,
    toggleLedgerResolved,
    snoozeLedgerRecord,
    deleteLedgerRecord,
  } = useStudioOS();

  const shouldReduceMotion = useReducedMotion();
  const inputRef = useRef<HTMLInputElement>(null);

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<LedgerCategory>("Subscription");
  const [dueOrExpiryDate, setDueOrExpiryDate] = useState(() => datePlusDays(30));
  const [amount, setAmount] = useState("");
  const [billingCycle, setBillingCycle] =
    useState<LedgerRecord["billingCycle"]>("Monthly");
  const [notes, setNotes] = useState("");
  const [showDetails, setShowDetails] = useState(false);
  const [filterCat, setFilterCat] = useState<string>("All");

  const attentionTimeline = useMemo(() => {
    return [...ledgerRecords]
      .filter((r) => filterCat === "All" || r.category === filterCat)
      .map((rec) => ({
        rec,
        daysUntil: getDaysUntil(rec.dueOrExpiryDate),
      }))
      .sort((a, b) => {
        if (a.rec.resolved !== b.rec.resolved) return a.rec.resolved ? 1 : -1;
        return a.daysUntil - b.daysUntil;
      });
  }, [ledgerRecords, filterCat]);

  const urgentCount = useMemo(
    () =>
      ledgerRecords.filter(
        (r) => !r.resolved && getDaysUntil(r.dueOrExpiryDate) <= 14
      ).length,
    [ledgerRecords]
  );

  const monthlyRecurringSpend = useMemo(() => {
    return ledgerRecords
      .filter((r) => !r.resolved && r.amount && r.amount > 0)
      .reduce((acc, r) => {
        if (r.billingCycle === "Monthly") return acc + (r.amount || 0);
        if (r.billingCycle === "Yearly") return acc + (r.amount || 0) / 12;
        return acc;
      }, 0);
  }, [ledgerRecords]);

  const applyPreset = (preset: (typeof QUICK_PRESETS)[number]) => {
    setTitle(preset.title);
    setCategory(preset.category);
    setDueOrExpiryDate(datePlusDays(preset.days));
    setBillingCycle(preset.cycle);
    if (preset.amount) setAmount(preset.amount);
    inputRef.current?.focus();
    inputRef.current?.select();
  };

  const handleQuickAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      inputRef.current?.focus();
      return;
    }

    const { cleanTitle, extractedAmount } = parseQuickInput(title);
    const finalAmount = amount ? Number(amount) : extractedAmount;

    addLedgerRecord({
      title: cleanTitle,
      category,
      dueOrExpiryDate,
      amount: finalAmount,
      currency: "INR",
      billingCycle,
      notes: notes.trim(),
    });

    setTitle("");
    setAmount("");
    setNotes("");
    setShowDetails(false);
    onNotify(`Added "${cleanTitle}" to LIFELEDGER.`);
  };

  return (
    <div className="space-y-6">
      {/* Minimal Header + Inline Stats */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#1DB954]">
            LIFELEDGER
          </span>
          <h2 className="mt-1 text-xl font-semibold tracking-tight text-white sm:text-2xl">
            Life records &amp; attention timeline.
          </h2>
        </div>

        <div className="flex items-center gap-3 font-mono text-xs">
          <span className="rounded-full border border-white/[0.08] bg-[#141414]/80 px-3 py-1 text-[#A7A7A7]">
            <strong className="text-white">{urgentCount}</strong> due soon
          </span>
          <span className="rounded-full border border-white/[0.08] bg-[#141414]/80 px-3 py-1 text-[#A7A7A7]">
            <strong className="text-[#1DB954]">
              ₹{Math.round(monthlyRecurringSpend).toLocaleString()}
            </strong>
            /mo
          </span>
        </div>
      </div>

      {/* ALWAYS-READY EFFORTLESS QUICK ENTRY */}
      <form onSubmit={handleQuickAdd} className={`${MAC_CARD} space-y-3 p-4`}>
        {/* Single-line ChatGPT-style input */}
        <div className="flex items-center gap-2 rounded-2xl border border-white/[0.09] bg-[#101010] px-3.5 py-2.5 focus-within:border-[#1DB954]/60">
          <Plus className="h-4 w-4 shrink-0 text-[#1DB954]" />
          <input
            ref={inputRef}
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Quick add: e.g. Spotify ₹119, Laptop Warranty, Domain Renewal..."
            className="w-full bg-transparent text-sm text-white placeholder-[#5E5E5E] focus:outline-none"
          />
          <button
            type="submit"
            disabled={!title.trim()}
            aria-label="Save record"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white text-[#121212] transition-colors hover:bg-[#1DB954] hover:text-black disabled:bg-white/10 disabled:text-[#6E6E6E]"
          >
            <ArrowUp className="h-4 w-4" />
          </button>
        </div>

        {/* 1-Tap Category & Date Row */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          {/* Categories */}
          <div className="flex flex-wrap items-center gap-1">
            {CATEGORIES.map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors ${
                    active
                      ? "bg-[#1DB954] text-black"
                      : "bg-white/[0.04] text-[#8E8E8E] hover:text-white"
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          {/* 1-Tap Date Chips + Optional Details Toggle */}
          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { label: "Today", days: 0 },
              { label: "+7d", days: 7 },
              { label: "+30d", days: 30 },
              { label: "+1y", days: 365 },
            ].map((chip) => {
              const target = datePlusDays(chip.days);
              const isSelected = dueOrExpiryDate === target;
              return (
                <button
                  key={chip.label}
                  type="button"
                  onClick={() => setDueOrExpiryDate(target)}
                  className={`rounded-lg px-2 py-1 font-mono text-[10px] transition-colors ${
                    isSelected
                      ? "bg-white text-[#121212] font-semibold"
                      : "border border-white/[0.08] bg-[#121212] text-[#A7A7A7] hover:text-white"
                  }`}
                >
                  {chip.label}
                </button>
              );
            })}

            <button
              type="button"
              onClick={() => setShowDetails((d) => !d)}
              className="inline-flex items-center gap-1 rounded-lg border border-white/[0.08] bg-[#121212] px-2 py-1 text-[10px] text-[#A7A7A7] hover:text-white"
            >
              <Calendar className="h-3 w-3 text-[#1DB954]" />
              {showDetails ? "Less" : "More"}
            </button>
          </div>
        </div>

        {/* Optional Fine-Tuning Row (Amount, Exact Date, Cycle, Note) */}
        {showDetails && (
          <div className="grid gap-2.5 border-t border-white/[0.06] pt-3 sm:grid-cols-4">
            <input
              type="date"
              value={dueOrExpiryDate}
              onChange={(e) => setDueOrExpiryDate(e.target.value)}
              className="rounded-xl border border-white/[0.08] bg-[#101010] px-3 py-1.5 text-xs text-white focus:outline-none"
            />
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="Amount ₹ (optional)"
              className="rounded-xl border border-white/[0.08] bg-[#101010] px-3 py-1.5 text-xs text-white focus:outline-none"
            />
            <select
              value={billingCycle}
              onChange={(e) =>
                setBillingCycle(e.target.value as LedgerRecord["billingCycle"])
              }
              className="rounded-xl border border-white/[0.08] bg-[#101010] px-3 py-1.5 text-xs text-white focus:outline-none"
            >
              <option value="Monthly">Monthly</option>
              <option value="Yearly">Yearly</option>
              <option value="One-time">One-time</option>
            </select>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Optional note..."
              className="rounded-xl border border-white/[0.08] bg-[#101010] px-3 py-1.5 text-xs text-white focus:outline-none"
            />
          </div>
        )}

        {/* 1-Tap Starter Templates */}
        <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
          <span className="font-mono text-[10px] text-[#6E6E6E]">Templates:</span>
          {QUICK_PRESETS.map((p) => (
            <button
              key={p.label}
              type="button"
              onClick={() => applyPreset(p)}
              className="rounded-full border border-white/[0.06] bg-white/[0.02] px-2.5 py-0.5 text-[10px] text-[#8E8E8E] transition-colors hover:border-[#1DB954]/35 hover:text-white"
            >
              {p.label}
            </button>
          ))}
        </div>
      </form>

      {/* Clean Filter Strip */}
      <div className="flex flex-wrap gap-1.5">
        {["All", ...CATEGORIES].map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setFilterCat(cat)}
            className={`rounded-full px-3 py-1 text-[11px] font-medium transition-colors ${
              filterCat === cat
                ? "bg-white text-[#121212]"
                : "text-[#7C7C7C] hover:bg-white/[0.05] hover:text-white"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Minimal Chronological Attention Timeline */}
      <div className="space-y-2.5">
        {attentionTimeline.length === 0 ? (
          <div className={`${MAC_CARD} p-8 text-center text-xs text-[#7C7C7C]`}>
            Nothing here yet. Type above and hit Enter to add a record.
          </div>
        ) : (
          attentionTimeline.map(({ rec, daysUntil }) => {
            const badge = getUrgencyBadge(daysUntil, rec.resolved);
            return (
              <motion.div
                key={rec.id}
                layout={!shouldReduceMotion}
                className={`${MAC_CARD} flex flex-col justify-between gap-3 px-4 py-3.5 sm:flex-row sm:items-center ${
                  rec.resolved ? "opacity-50" : ""
                }`}
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full border px-2 py-0.5 font-mono text-[10px] ${badge.cls}`}
                    >
                      {badge.label}
                    </span>
                    <span className="font-mono text-[10px] text-[#7C7C7C]">
                      {rec.category} · {rec.dueOrExpiryDate}
                    </span>
                    {typeof rec.amount === "number" && rec.amount > 0 && (
                      <span className="font-mono text-[10px] text-[#D4D4D4]">
                        ₹{rec.amount.toLocaleString()} / {rec.billingCycle}
                      </span>
                    )}
                  </div>
                  <h3
                    className={`mt-1 text-sm font-medium ${
                      rec.resolved ? "text-[#8E8E8E] line-through" : "text-white"
                    }`}
                  >
                    {rec.title}
                  </h3>
                  {rec.notes && (
                    <p className="mt-0.5 text-xs text-[#A7A7A7]">{rec.notes}</p>
                  )}
                </div>

                <div className="flex shrink-0 items-center gap-1.5">
                  {!rec.resolved && (
                    <button
                      type="button"
                      onClick={() => {
                        snoozeLedgerRecord(rec.id, 7);
                        onNotify(`Moved "${rec.title}" +7 days.`);
                      }}
                      title="Snooze 7 days"
                      className="inline-flex items-center gap-1 rounded-xl border border-white/[0.08] bg-[#121212] px-2.5 py-1.5 font-mono text-[10px] text-[#A7A7A7] hover:text-white"
                    >
                      <Clock className="h-3 w-3" />
                      +7d
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => toggleLedgerResolved(rec.id)}
                    className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1.5 text-[11px] transition-colors ${
                      rec.resolved
                        ? "border-white/[0.08] bg-[#121212] text-[#A7A7A7]"
                        : "border-[#1DB954]/30 bg-[#1DB954]/10 text-[#1DB954] hover:bg-[#1DB954]/20"
                    }`}
                  >
                    <Check className="h-3 w-3" />
                    {rec.resolved ? "Reopen" : "Done"}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      deleteLedgerRecord(rec.id);
                      onNotify("Removed from LIFELEDGER.");
                    }}
                    aria-label="Delete record"
                    className="rounded-xl border border-white/[0.08] bg-[#121212] p-1.5 text-[#6E6E6E] hover:text-red-400"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </motion.div>
            );
          })
        )}
      </div>
    </div>
  );
}
