import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

export interface VisitorUser {
  name: string;
  email: string;
  signedInAt: string;
}

export interface ChatMessage {
  id: string;
  sender: "visitor" | "admin" | "system";
  text: string;
  createdAt: string;
}

export interface VisitorThreadSummary {
  email: string;
  name: string;
  signedInAt: string;
  lastActivityAt: string;
  messages: ChatMessage[];
}

interface AuthContextValue {
  // Visitor auth & chat
  user: VisitorUser | null;
  messages: ChatMessage[];
  authModalOpen: boolean;
  openAuthModal: () => void;
  closeAuthModal: () => void;
  signIn: (name: string, email: string) => void;
  signOut: () => void;
  sendMessage: (text: string) => void;
  clearMessages: () => void;

  // Admin auth & inbox management
  isAdmin: boolean;
  adminEmail: string | null;
  adminLogin: (email: string, password: string) => { ok: boolean; error?: string };
  adminLogout: () => void;
  allThreads: VisitorThreadSummary[];
  replyAsAdmin: (visitorEmail: string, text: string) => void;
  deleteVisitorThread: (visitorEmail: string) => void;
}

const USER_STORAGE_KEY = "arclume_visitor_user_v1";
const THREADS_STORAGE_KEY = "arclume_visitor_threads_v1";
const PROFILES_STORAGE_KEY = "arclume_visitor_profiles_v1";
const ADMIN_STORAGE_KEY = "arclume_admin_session_v1";

const ADMIN_EMAIL = "manutej18reddy@gmail.com";
const ADMIN_CREDENTIAL = "20Arclume@26";

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function getThreadKey(email: string) {
  return email.trim().toLowerCase();
}

function loadJson<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function saveJson(key: string, value: unknown) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<VisitorUser | null>(() =>
    loadJson<VisitorUser | null>(USER_STORAGE_KEY, null)
  );

  const [threads, setThreads] = useState<Record<string, ChatMessage[]>>(() =>
    loadJson<Record<string, ChatMessage[]>>(THREADS_STORAGE_KEY, {})
  );

  const [profiles, setProfiles] = useState<Record<string, VisitorUser>>(() =>
    loadJson<Record<string, VisitorUser>>(PROFILES_STORAGE_KEY, {})
  );

  const [isAdmin, setIsAdmin] = useState<boolean>(() => {
    const session = loadJson<{ email?: string; active?: boolean } | null>(
      ADMIN_STORAGE_KEY,
      null
    );
    return Boolean(session?.active && session?.email === ADMIN_EMAIL);
  });

  const [authModalOpen, setAuthModalOpen] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (user) {
      saveJson(USER_STORAGE_KEY, user);
    } else {
      try {
        localStorage.removeItem(USER_STORAGE_KEY);
      } catch {
        // Ignore
      }
    }
  }, [user]);

  useEffect(() => {
    saveJson(THREADS_STORAGE_KEY, threads);
  }, [threads]);

  useEffect(() => {
    saveJson(PROFILES_STORAGE_KEY, profiles);
  }, [profiles]);

  const openAuthModal = useCallback(() => setAuthModalOpen(true), []);
  const closeAuthModal = useCallback(() => setAuthModalOpen(false), []);

  const signIn = useCallback((name: string, email: string) => {
    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();
    const key = getThreadKey(cleanEmail);
    const nextUser: VisitorUser = {
      name: cleanName,
      email: cleanEmail,
      signedInAt: new Date().toISOString(),
    };
    setUser(nextUser);
    setProfiles((prev) => ({
      ...prev,
      [key]: nextUser,
    }));

    setThreads((prev) => {
      if (prev[key] && prev[key].length > 0) return prev;
      return {
        ...prev,
        [key]: [
          {
            id: `welcome-${Date.now()}`,
            sender: "system",
            text: `Welcome in, ${cleanName}. You're now signed in as ${cleanEmail}. Drop a text below to start a conversation with Manutej.`,
            createdAt: new Date().toISOString(),
          },
        ],
      };
    });

    setAuthModalOpen(false);
  }, []);

  const signOut = useCallback(() => {
    setUser(null);
  }, []);

  const sendMessage = useCallback(
    (text: string) => {
      const trimmed = text.trim();
      if (!trimmed || !user) return;

      const key = getThreadKey(user.email);
      const now = new Date().toISOString();
      const userMsg: ChatMessage = {
        id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        sender: "visitor",
        text: trimmed,
        createdAt: now,
      };

      setProfiles((prev) => ({
        ...prev,
        [key]: prev[key] || user,
      }));

      setThreads((prev) => {
        const existing = prev[key] ?? [];
        const hasPriorVisitorMsg = existing.some((m) => m.sender === "visitor");
        const nextList: ChatMessage[] = [...existing, userMsg];

        if (!hasPriorVisitorMsg) {
          nextList.push({
            id: `ack-${Date.now() + 1}`,
            sender: "system",
            text: "Message saved in your ARCLUME thread. You can keep texting here anytime, or click “Send Thread to Inbox” above to forward the conversation directly to manutej18reddy@gmail.com.",
            createdAt: new Date(Date.now() + 250).toISOString(),
          });
        }

        return {
          ...prev,
          [key]: nextList,
        };
      });
    },
    [user]
  );

  const clearMessages = useCallback(() => {
    if (!user) return;
    const key = getThreadKey(user.email);
    setThreads((prev) => ({
      ...prev,
      [key]: [
        {
          id: `reset-${Date.now()}`,
          sender: "system",
          text: `Thread cleared for ${user.name}. Feel free to start a fresh note anytime.`,
          createdAt: new Date().toISOString(),
        },
      ],
    }));
  }, [user]);

  const adminLogin = useCallback(
    (email: string, password: string): { ok: boolean; error?: string } => {
      const cleanEmail = email.trim().toLowerCase();
      if (cleanEmail !== ADMIN_EMAIL || password !== ADMIN_CREDENTIAL) {
        return {
          ok: false,
          error: "Invalid admin email or password.",
        };
      }
      setIsAdmin(true);
      saveJson(ADMIN_STORAGE_KEY, {
        email: ADMIN_EMAIL,
        active: true,
        signedInAt: new Date().toISOString(),
      });
      return { ok: true };
    },
    []
  );

  const adminLogout = useCallback(() => {
    setIsAdmin(false);
    try {
      localStorage.removeItem(ADMIN_STORAGE_KEY);
    } catch {
      // Ignore
    }
  }, []);

  const replyAsAdmin = useCallback((visitorEmail: string, text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    const key = getThreadKey(visitorEmail);
    const reply: ChatMessage = {
      id: `admin-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      sender: "admin",
      text: trimmed,
      createdAt: new Date().toISOString(),
    };
    setThreads((prev) => ({
      ...prev,
      [key]: [...(prev[key] ?? []), reply],
    }));
  }, []);

  const deleteVisitorThread = useCallback((visitorEmail: string) => {
    const key = getThreadKey(visitorEmail);
    setThreads((prev) => {
      const next = { ...prev };
      delete next[key];
      return next;
    });
    setProfiles((prev) => {
      const next = { ...prev };
      delete next[key];
      return next;
    });
  }, []);

  const messages = useMemo(() => {
    if (!user) return [];
    return threads[getThreadKey(user.email)] ?? [];
  }, [threads, user]);

  const allThreads = useMemo<VisitorThreadSummary[]>(() => {
    const keys = new Set([
      ...Object.keys(threads),
      ...Object.keys(profiles),
    ]);
    const list: VisitorThreadSummary[] = [];

    for (const key of keys) {
      const msgs = threads[key] ?? [];
      const prof = profiles[key];
      const lastMsg = msgs[msgs.length - 1];
      list.push({
        email: prof?.email || key,
        name: prof?.name || key.split("@")[0] || "Visitor",
        signedInAt: prof?.signedInAt || lastMsg?.createdAt || new Date().toISOString(),
        lastActivityAt: lastMsg?.createdAt || prof?.signedInAt || new Date().toISOString(),
        messages: msgs,
      });
    }

    return list.sort(
      (a, b) =>
        new Date(b.lastActivityAt).getTime() - new Date(a.lastActivityAt).getTime()
    );
  }, [threads, profiles]);

  return (
    <AuthContext.Provider
      value={{
        user,
        messages,
        authModalOpen,
        openAuthModal,
        closeAuthModal,
        signIn,
        signOut,
        sendMessage,
        clearMessages,
        isAdmin,
        adminEmail: isAdmin ? ADMIN_EMAIL : null,
        adminLogin,
        adminLogout,
        allThreads,
        replyAsAdmin,
        deleteVisitorThread,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return ctx;
}
