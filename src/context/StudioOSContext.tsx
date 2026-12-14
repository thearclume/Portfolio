import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

// 1. DAYZERO — Personal Operating System
export type DayZeroKind = "Task" | "Deadline" | "Goal" | "Routine" | "Project";

export interface DayZeroItem {
  id: string;
  title: string;
  kind: DayZeroKind;
  dueDate?: string;
  estimatedMinutes: number;
  actualMinutes: number;
  postponeCount: number;
  completed: boolean;
  area: "Engineering" | "College" | "Cloud/DevOps" | "Cybersecurity" | "Personal";
  createdAt: string;
}

export interface PrivateNote {
  id: string;
  title: string;
  content: string;
  tags: string[];
  aiSummary: string;
  pinned: boolean;
  updatedAt: string;
}

// 2. THREAD — External Brain
export type ThreadNodeType =
  | "Thought"
  | "Link"
  | "Idea"
  | "Document"
  | "Screenshot"
  | "Learning";

export interface ThreadNode {
  id: string;
  title: string;
  content: string;
  type: ThreadNodeType;
  url?: string;
  tags: string[];
  connections: string[]; // IDs of connected ThreadNodes
  createdAt: string;
}

// 3. LIFELEDGER — Personal Life Records
export type LedgerCategory =
  | "Subscription"
  | "Bill"
  | "Purchase"
  | "Warranty"
  | "Renewal"
  | "Document"
  | "Commitment";

export interface LedgerRecord {
  id: string;
  title: string;
  category: LedgerCategory;
  dueOrExpiryDate: string; // YYYY-MM-DD
  amount?: number;
  currency?: string;
  billingCycle?: "Monthly" | "Yearly" | "One-time";
  notes: string;
  resolved: boolean;
  createdAt: string;
}

interface StudioOSState {
  dayZeroItems: DayZeroItem[];
  privateNotes: PrivateNote[];
  threadNodes: ThreadNode[];
  ledgerRecords: LedgerRecord[];
}

interface StudioOSContextValue extends StudioOSState {
  // DAYZERO actions
  addDayZeroItem: (
    item: Omit<
      DayZeroItem,
      "id" | "postponeCount" | "completed" | "actualMinutes" | "createdAt"
    >
  ) => void;
  toggleDayZeroComplete: (id: string) => void;
  postponeDayZeroItem: (id: string) => void;
  logDayZeroTime: (id: string, minutes: number) => void;
  deleteDayZeroItem: (id: string) => void;
  savePrivateNote: (
    note: Omit<PrivateNote, "id" | "aiSummary" | "updatedAt"> & { id?: string }
  ) => void;
  deletePrivateNote: (id: string) => void;

  // THREAD actions
  addThreadNode: (
    node: Omit<ThreadNode, "id" | "createdAt"> & { id?: string }
  ) => void;
  connectThreadNodes: (sourceId: string, targetId: string) => void;
  deleteThreadNode: (id: string) => void;

  // LIFELEDGER actions
  addLedgerRecord: (
    rec: Omit<LedgerRecord, "id" | "createdAt" | "resolved">
  ) => void;
  toggleLedgerResolved: (id: string) => void;
  snoozeLedgerRecord: (id: string, days: number) => void;
  deleteLedgerRecord: (id: string) => void;
}

const STORAGE_KEY = "arclume_studio_os_v1";

function summarizeNoteText(title: string, content: string): string {
  const clean = content.replace(/\s+/g, " ").trim();
  if (!clean) return title;
  const sentences = clean.split(/(?<=[.!?])\s+/).filter(Boolean);
  if (sentences.length <= 2) return clean;
  return `${sentences[0]} ${sentences[1]}`;
}

function getTodayOffsetISO(daysFromToday: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysFromToday);
  return d.toISOString().slice(0, 10);
}

const DEFAULT_STATE: StudioOSState = {
  dayZeroItems: [
    {
      id: "dz-1",
      title: "Review Computer Networks — TCP/IP & Subnetting notes",
      kind: "Deadline",
      dueDate: getTodayOffsetISO(1),
      estimatedMinutes: 45,
      actualMinutes: 30,
      postponeCount: 2,
      completed: false,
      area: "College",
      createdAt: new Date().toISOString(),
    },
    {
      id: "dz-2",
      title: "100 Days of Python — commit today's scripting exercise",
      kind: "Routine",
      dueDate: getTodayOffsetISO(0),
      estimatedMinutes: 40,
      actualMinutes: 45,
      postponeCount: 0,
      completed: false,
      area: "Engineering",
      createdAt: new Date().toISOString(),
    },
    {
      id: "dz-3",
      title: "Test Docker Compose + Nginx reverse proxy lab",
      kind: "Project",
      dueDate: getTodayOffsetISO(3),
      estimatedMinutes: 60,
      actualMinutes: 25,
      postponeCount: 1,
      completed: false,
      area: "Cloud/DevOps",
      createdAt: new Date().toISOString(),
    },
    {
      id: "dz-4",
      title: "Linux firewall rules (ufw / iptables) sandbox check",
      kind: "Task",
      dueDate: getTodayOffsetISO(2),
      estimatedMinutes: 35,
      actualMinutes: 15,
      postponeCount: 3,
      completed: false,
      area: "Cybersecurity",
      createdAt: new Date().toISOString(),
    },
  ],
  privateNotes: [
    {
      id: "note-1",
      title: "PostgreSQL Indexing & Query Plan Observations",
      content:
        "When querying large tables by foreign key, B-tree indexes cut sequential scans dramatically. Need to test EXPLAIN ANALYZE on composite indexes next week.",
      tags: ["PostgreSQL", "DBMS", "Backend"],
      aiSummary:
        "B-tree indexes eliminate sequential scans on foreign-key lookups; next step is running EXPLAIN ANALYZE on composite indexes.",
      pinned: true,
      updatedAt: new Date().toISOString(),
    },
  ],
  threadNodes: [
    {
      id: "th-1",
      title: "How DNS resolution actually flows before TCP handshake",
      content:
        "Browser cache -> OS resolver -> recursive resolver -> root -> TLD -> authoritative nameserver. Understanding this makes debugging latency and security records much clearer.",
      type: "Learning",
      tags: ["DNS", "Networking", "Cybersecurity"],
      connections: ["th-2"],
      createdAt: new Date().toISOString(),
    },
    {
      id: "th-2",
      title: "AWS IAM Least Privilege Pattern for EC2 + S3",
      content:
        "Avoid embedding static access keys inside EC2 instances. Attach an instance profile with a scoped IAM role that only permits GetObject/PutObject on the specific S3 bucket.",
      type: "Idea",
      url: "https://docs.aws.amazon.com/IAM/latest/UserGuide/best-practices.html",
      tags: ["AWS", "IAM", "Cloud", "Security"],
      connections: ["th-1", "th-3"],
      createdAt: new Date().toISOString(),
    },
    {
      id: "th-3",
      title: "Minimal Docker Compose setup for local backend + Postgres",
      content:
        "Keep database credentials in .env, persist pgdata with a named volume, and add healthcheck so the backend waits until PostgreSQL accepts connections.",
      type: "Document",
      tags: ["Docker", "PostgreSQL", "DevOps"],
      connections: ["th-2"],
      createdAt: new Date().toISOString(),
    },
  ],
  ledgerRecords: [
    {
      id: "led-1",
      title: "GitHub Student / Domain & Cloud Lab Check",
      category: "Renewal",
      dueOrExpiryDate: getTodayOffsetISO(6),
      amount: 0,
      currency: "INR",
      billingCycle: "Yearly",
      notes: "Verify domain DNS settings and active cloud budget alerts.",
      resolved: false,
      createdAt: new Date().toISOString(),
    },
    {
      id: "led-2",
      title: "Laptop Warranty Coverage Check",
      category: "Warranty",
      dueOrExpiryDate: getTodayOffsetISO(19),
      notes: "Invoice & serial number archived; inspect extension options before expiry.",
      resolved: false,
      createdAt: new Date().toISOString(),
    },
    {
      id: "led-3",
      title: "Cloud Sandbox Billing Alert Threshold",
      category: "Bill",
      dueOrExpiryDate: getTodayOffsetISO(12),
      amount: 500,
      currency: "INR",
      billingCycle: "Monthly",
      notes: "Ensure unused EC2/RDS test instances are stopped before billing close.",
      resolved: false,
      createdAt: new Date().toISOString(),
    },
  ],
};

function loadState(): StudioOSState {
  if (typeof window === "undefined") return DEFAULT_STATE;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<StudioOSState>;
    return {
      dayZeroItems: Array.isArray(parsed.dayZeroItems)
        ? parsed.dayZeroItems
        : DEFAULT_STATE.dayZeroItems,
      privateNotes: Array.isArray(parsed.privateNotes)
        ? parsed.privateNotes
        : DEFAULT_STATE.privateNotes,
      threadNodes: Array.isArray(parsed.threadNodes)
        ? parsed.threadNodes
        : DEFAULT_STATE.threadNodes,
      ledgerRecords: Array.isArray(parsed.ledgerRecords)
        ? parsed.ledgerRecords
        : DEFAULT_STATE.ledgerRecords,
    };
  } catch {
    return DEFAULT_STATE;
  }
}

const StudioOSContext = createContext<StudioOSContextValue | undefined>(undefined);

export function StudioOSProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<StudioOSState>(() => loadState());

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors
    }
  }, [state]);

  // DAYZERO actions
  const addDayZeroItem = useCallback(
    (
      item: Omit<
        DayZeroItem,
        "id" | "postponeCount" | "completed" | "actualMinutes" | "createdAt"
      >
    ) => {
      const next: DayZeroItem = {
        ...item,
        id: `dz-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        postponeCount: 0,
        completed: false,
        actualMinutes: 0,
        createdAt: new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        dayZeroItems: [next, ...prev.dayZeroItems],
      }));
    },
    []
  );

  const toggleDayZeroComplete = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      dayZeroItems: prev.dayZeroItems.map((it) =>
        it.id === id ? { ...it, completed: !it.completed } : it
      ),
    }));
  }, []);

  const postponeDayZeroItem = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      dayZeroItems: prev.dayZeroItems.map((it) => {
        if (it.id !== id) return it;
        const base = it.dueDate ? new Date(it.dueDate) : new Date();
        base.setDate(base.getDate() + 1);
        return {
          ...it,
          postponeCount: it.postponeCount + 1,
          dueDate: base.toISOString().slice(0, 10),
        };
      }),
    }));
  }, []);

  const logDayZeroTime = useCallback((id: string, minutes: number) => {
    if (minutes <= 0) return;
    setState((prev) => ({
      ...prev,
      dayZeroItems: prev.dayZeroItems.map((it) =>
        it.id === id
          ? { ...it, actualMinutes: it.actualMinutes + minutes }
          : it
      ),
    }));
  }, []);

  const deleteDayZeroItem = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      dayZeroItems: prev.dayZeroItems.filter((it) => it.id !== id),
    }));
  }, []);

  const savePrivateNote = useCallback(
    (
      note: Omit<PrivateNote, "id" | "aiSummary" | "updatedAt"> & { id?: string }
    ) => {
      const now = new Date().toISOString();
      const aiSummary = summarizeNoteText(note.title, note.content);
      setState((prev) => {
        if (note.id) {
          return {
            ...prev,
            privateNotes: prev.privateNotes.map((n) =>
              n.id === note.id
                ? { ...n, ...note, id: n.id, aiSummary, updatedAt: now }
                : n
            ),
          };
        }
        const next: PrivateNote = {
          ...note,
          id: `note-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
          aiSummary,
          updatedAt: now,
        };
        return {
          ...prev,
          privateNotes: [next, ...prev.privateNotes],
        };
      });
    },
    []
  );

  const deletePrivateNote = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      privateNotes: prev.privateNotes.filter((n) => n.id !== id),
    }));
  }, []);

  // THREAD actions
  const addThreadNode = useCallback(
    (node: Omit<ThreadNode, "id" | "createdAt"> & { id?: string }) => {
      setState((prev) => {
        if (node.id) {
          return {
            ...prev,
            threadNodes: prev.threadNodes.map((t) =>
              t.id === node.id ? { ...t, ...node, id: t.id } : t
            ),
          };
        }
        const next: ThreadNode = {
          ...node,
          id: `th-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
          createdAt: new Date().toISOString(),
        };
        return {
          ...prev,
          threadNodes: [next, ...prev.threadNodes],
        };
      });
    },
    []
  );

  const connectThreadNodes = useCallback(
    (sourceId: string, targetId: string) => {
      if (sourceId === targetId) return;
      setState((prev) => ({
        ...prev,
        threadNodes: prev.threadNodes.map((node) => {
          if (node.id === sourceId) {
            const exists = node.connections.includes(targetId);
            return {
              ...node,
              connections: exists
                ? node.connections.filter((id) => id !== targetId)
                : [...node.connections, targetId],
            };
          }
          if (node.id === targetId) {
            const exists = node.connections.includes(sourceId);
            return {
              ...node,
              connections: exists
                ? node.connections.filter((id) => id !== sourceId)
                : [...node.connections, sourceId],
            };
          }
          return node;
        }),
      }));
    },
    []
  );

  const deleteThreadNode = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      threadNodes: prev.threadNodes
        .filter((t) => t.id !== id)
        .map((t) => ({
          ...t,
          connections: t.connections.filter((c) => c !== id),
        })),
    }));
  }, []);

  // LIFELEDGER actions
  const addLedgerRecord = useCallback(
    (rec: Omit<LedgerRecord, "id" | "createdAt" | "resolved">) => {
      const next: LedgerRecord = {
        ...rec,
        id: `led-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        resolved: false,
        createdAt: new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        ledgerRecords: [next, ...prev.ledgerRecords],
      }));
    },
    []
  );

  const toggleLedgerResolved = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      ledgerRecords: prev.ledgerRecords.map((r) =>
        r.id === id ? { ...r, resolved: !r.resolved } : r
      ),
    }));
  }, []);

  const snoozeLedgerRecord = useCallback((id: string, days: number) => {
    setState((prev) => ({
      ...prev,
      ledgerRecords: prev.ledgerRecords.map((r) => {
        if (r.id !== id) return r;
        const base = new Date(`${r.dueOrExpiryDate}T00:00:00`);
        if (Number.isNaN(base.getTime())) return r;
        base.setDate(base.getDate() + days);
        return {
          ...r,
          dueOrExpiryDate: base.toISOString().slice(0, 10),
        };
      }),
    }));
  }, []);

  const deleteLedgerRecord = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      ledgerRecords: prev.ledgerRecords.filter((r) => r.id !== id),
    }));
  }, []);

  return (
    <StudioOSContext.Provider
      value={{
        ...state,
        addDayZeroItem,
        toggleDayZeroComplete,
        postponeDayZeroItem,
        logDayZeroTime,
        deleteDayZeroItem,
        savePrivateNote,
        deletePrivateNote,
        addThreadNode,
        connectThreadNodes,
        deleteThreadNode,
        addLedgerRecord,
        toggleLedgerResolved,
        snoozeLedgerRecord,
        deleteLedgerRecord,
      }}
    >
      {children}
    </StudioOSContext.Provider>
  );
}

export function useStudioOS() {
  const ctx = useContext(StudioOSContext);
  if (!ctx) {
    throw new Error("useStudioOS must be used within a StudioOSProvider");
  }
  return ctx;
}
