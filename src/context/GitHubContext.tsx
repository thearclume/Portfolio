import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import {
  fetchGitHubPortfolioData,
  type GitHubPortfolioBundle,
} from "../services/github";

interface GitHubContextValue {
  data: GitHubPortfolioBundle | null;
  loading: boolean;
  refreshing: boolean;
  refresh: () => Promise<void>;
}

const GitHubContext = createContext<GitHubContextValue | undefined>(undefined);

export function GitHubProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<GitHubPortfolioBundle | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async (force = false) => {
    if (force) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    try {
      const result = await fetchGitHubPortfolioData(force);
      setData(result);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void load(false);
  }, [load]);

  const refresh = useCallback(async () => {
    await load(true);
  }, [load]);

  return (
    <GitHubContext.Provider value={{ data, loading, refreshing, refresh }}>
      {children}
    </GitHubContext.Provider>
  );
}

export function useGitHub() {
  const ctx = useContext(GitHubContext);
  if (!ctx) {
    throw new Error("useGitHub must be used within a GitHubProvider");
  }
  return ctx;
}
