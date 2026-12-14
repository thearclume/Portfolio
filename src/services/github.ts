export interface GitHubUserProfile {
  login: string;
  name: string | null;
  avatar_url: string;
  html_url: string;
  bio: string | null;
  public_repos: number;
  followers: number;
  following: number;
  created_at: string;
  updated_at: string;
}

export interface GitHubRepository {
  id: number;
  name: string;
  full_name: string;
  description: string | null;
  html_url: string;
  homepage: string | null;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  fork: boolean;
  created_at: string;
  updated_at: string;
  pushed_at: string;
  topics: string[];
}

export interface GitHubPublicEvent {
  id: string;
  type: string;
  repo: {
    name: string;
    url: string;
  };
  created_at: string;
  payload?: {
    action?: string;
    ref?: string;
    size?: number;
  };
}

export interface ContributionDay {
  date: string;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
}

export interface ContributionCalendarData {
  years: string[];
  totalsByYear: Record<string, number>;
  contributionsByYear: Record<string, ContributionDay[]>;
  lastYearTotal: number;
  lastYearContributions: ContributionDay[];
}

export interface LanguageStat {
  language: string;
  repoCount: number;
  percentage: number;
}

export interface GitHubPortfolioBundle {
  profile: GitHubUserProfile | null;
  repos: GitHubRepository[];
  events: GitHubPublicEvent[];
  languages: LanguageStat[];
  calendar: ContributionCalendarData | null;
  calendarError: string | null;
  apiError: string | null;
  fetchedAt: string;
}

const GITHUB_USERNAME = "thearclume";
const CACHE_KEY = "arclume_github_bundle_v1";
const CACHE_TTL_MS = 10 * 60 * 1000; // 10 minutes

const isExcludedInstitutionalRepo = (name: string) => /hitam/i.test(name);

function computeLanguageStats(repos: GitHubRepository[]): LanguageStat[] {
  const counts = new Map<string, number>();
  let totalWithLang = 0;

  for (const repo of repos) {
    if (repo.language) {
      counts.set(repo.language, (counts.get(repo.language) ?? 0) + 1);
      totalWithLang += 1;
    }
  }

  if (totalWithLang === 0) return [];

  return Array.from(counts.entries())
    .map(([language, repoCount]) => ({
      language,
      repoCount,
      percentage: Math.round((repoCount / totalWithLang) * 100),
    }))
    .sort((a, b) => b.repoCount - a.repoCount || a.language.localeCompare(b.language));
}

function sortReposIntelligently(repos: GitHubRepository[]): GitHubRepository[] {
  return [...repos].sort((a, b) => {
    // Prioritize non-fork repositories first
    if (a.fork !== b.fork) return a.fork ? 1 : -1;
    // Prioritize repositories with live deployments or descriptions slightly when recency is close,
    // while keeping recent push/update order prominent
    const timeA = Math.max(
      new Date(a.pushed_at || a.updated_at).getTime(),
      new Date(a.updated_at).getTime()
    );
    const timeB = Math.max(
      new Date(b.pushed_at || b.updated_at).getTime(),
      new Date(b.updated_at).getTime()
    );
    return timeB - timeA;
  });
}

async function fetchContributionCalendar(): Promise<ContributionCalendarData> {
  const [allRes, lastRes] = await Promise.all([
    fetch(`https://github-contributions-api.jogruber.de/v4/${GITHUB_USERNAME}`),
    fetch(`https://github-contributions-api.jogruber.de/v4/${GITHUB_USERNAME}?y=last`),
  ]);

  if (!allRes.ok || !lastRes.ok) {
    throw new Error("Contribution calendar service returned an unavailable status.");
  }

  const allJson: {
    total: Record<string, number>;
    contributions: ContributionDay[];
  } = await allRes.json();

  const lastJson: {
    total: { lastYear?: number };
    contributions: ContributionDay[];
  } = await lastRes.json();

  const years = Object.keys(allJson.total || {}).sort((a, b) => Number(b) - Number(a));
  const contributionsByYear: Record<string, ContributionDay[]> = {};

  for (const year of years) {
    contributionsByYear[year] = [];
  }

  for (const day of allJson.contributions || []) {
    const year = day.date.slice(0, 4);
    if (!contributionsByYear[year]) {
      contributionsByYear[year] = [];
    }
    contributionsByYear[year].push(day);
  }

  return {
    years,
    totalsByYear: allJson.total || {},
    contributionsByYear,
    lastYearTotal:
      typeof lastJson.total?.lastYear === "number"
        ? lastJson.total.lastYear
        : (lastJson.contributions || []).reduce((acc, d) => acc + d.count, 0),
    lastYearContributions: lastJson.contributions || [],
  };
}

export async function fetchGitHubPortfolioData(
  forceRefresh = false
): Promise<GitHubPortfolioBundle> {
  if (!forceRefresh && typeof window !== "undefined") {
    try {
      const cached = sessionStorage.getItem(CACHE_KEY);
      if (cached) {
        const parsed: GitHubPortfolioBundle = JSON.parse(cached);
        const age = Date.now() - new Date(parsed.fetchedAt).getTime();
        if (age < CACHE_TTL_MS && parsed.profile) {
          return parsed;
        }
      }
    } catch {
      // Ignore storage read errors
    }
  }

  let profile: GitHubUserProfile | null = null;
  let repos: GitHubRepository[] = [];
  let events: GitHubPublicEvent[] = [];
  let apiError: string | null = null;

  try {
    const [profileRes, reposRes, eventsRes] = await Promise.all([
      fetch(`https://api.github.com/users/${GITHUB_USERNAME}`, {
        headers: { Accept: "application/vnd.github+json" },
      }),
      fetch(
        `https://api.github.com/users/${GITHUB_USERNAME}/repos?sort=updated&per_page=100`,
        {
          headers: { Accept: "application/vnd.github+json" },
        }
      ),
      fetch(
        `https://api.github.com/users/${GITHUB_USERNAME}/events/public?per_page=15`,
        {
          headers: { Accept: "application/vnd.github+json" },
        }
      ),
    ]);

    if (!profileRes.ok) {
      throw new Error(`GitHub API returned status ${profileRes.status}`);
    }

    profile = await profileRes.json();

    if (reposRes.ok) {
      const rawRepos: GitHubRepository[] = await reposRes.json();
      repos = sortReposIntelligently(
        rawRepos.filter((r) => !isExcludedInstitutionalRepo(r.name))
      );
    }

    if (eventsRes.ok) {
      const rawEvents: GitHubPublicEvent[] = await eventsRes.json();
      events = rawEvents.filter((e) => !isExcludedInstitutionalRepo(e.repo?.name || ""));
    }
  } catch (err) {
    apiError =
      err instanceof Error
        ? err.message
        : "Unable to reach GitHub public API right now.";
  }

  let calendar: ContributionCalendarData | null = null;
  let calendarError: string | null = null;

  try {
    calendar = await fetchContributionCalendar();
  } catch (err) {
    calendarError =
      err instanceof Error
        ? err.message
        : "Live contribution calendar is temporarily unavailable.";
  }

  const bundle: GitHubPortfolioBundle = {
    profile,
    repos,
    events,
    languages: computeLanguageStats(repos),
    calendar,
    calendarError,
    apiError,
    fetchedAt: new Date().toISOString(),
  };

  if (typeof window !== "undefined" && profile) {
    try {
      sessionStorage.setItem(CACHE_KEY, JSON.stringify(bundle));
    } catch {
      // Ignore quota errors
    }
  }

  return bundle;
}

export function formatRelativeDate(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return isoDate;
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}
