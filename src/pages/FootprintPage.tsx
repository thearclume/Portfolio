import { useMemo, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  Activity,
  ExternalLink,
  FolderGit2,
  GitBranch,
  GitFork,
  Globe,
  RefreshCw,
  Star,
  Users,
} from "lucide-react";
import { useGitHub } from "../context/GitHubContext";
import { formatRelativeDate } from "../services/github";
import { ContributionCalendar } from "../components/ContributionCalendar";
import { GitHubIcon } from "../components/BrandIcons";
import { PageTransition } from "../components/PageTransition";
import { PROFILE } from "../data/profile";

function formatEventLabel(type: string): string {
  switch (type) {
    case "PushEvent":
      return "Pushed commits to";
    case "CreateEvent":
      return "Created repository / branch in";
    case "ForkEvent":
      return "Forked";
    case "WatchEvent":
      return "Starred";
    case "PullRequestEvent":
      return "Pull request activity on";
    case "IssuesEvent":
      return "Issue activity on";
    default:
      return "Public activity on";
  }
}

export function FootprintPage() {
  const { data, loading, refreshing, refresh } = useGitHub();
  const [selectedLang, setSelectedLang] = useState<string>("All");
  const shouldReduceMotion = useReducedMotion();

  const languagesList = useMemo(() => {
    const langs = new Set<string>();
    for (const repo of data?.repos ?? []) {
      if (repo.language) langs.add(repo.language);
    }
    return ["All", ...Array.from(langs)];
  }, [data?.repos]);

  const filteredRepos = useMemo(() => {
    const repos = data?.repos ?? [];
    if (selectedLang === "All") return repos;
    return repos.filter((r) => r.language === selectedLang);
  }, [data?.repos, selectedLang]);

  const profile = data?.profile;
  const calendar = data?.calendar;

  return (
    <PageTransition>
      <div className="space-y-12">
        {/* Header */}
        <header className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-3">
            <div className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-[#1DB954]">
              <GitHubIcon className="h-3.5 w-3.5" />
              <span>github.com/{PROFILE.githubUsername}</span>
            </div>
            <h1 className="text-3xl font-semibold tracking-[-0.025em] text-white sm:text-4xl">
              THE DIGITAL FOOTPRINT
            </h1>
            <p className="max-w-2xl text-sm text-[#A7A7A7] sm:text-base">
              A living record of things I&apos;ve explored, written and built.
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => void refresh()}
              disabled={refreshing || loading}
              className="inline-flex items-center gap-2 rounded-xl border border-white/[0.08] bg-[#181818] px-3.5 py-2 text-xs font-medium text-[#D4D4D4] transition-colors hover:border-white/20 hover:text-white disabled:opacity-50"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${refreshing ? "animate-spin text-[#1DB954]" : ""}`}
              />
              Sync GitHub
            </button>
            <a
              href={PROFILE.socials.github}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2 text-xs font-semibold text-[#121212] transition-colors hover:bg-[#1DB954] hover:text-black"
            >
              <GitHubIcon className="h-3.5 w-3.5" />
              Visit Profile
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        </header>

        {/* A. GitHub Contribution Calendar */}
        <section aria-label="GitHub Contribution Calendar">
          <ContributionCalendar />
        </section>

        {/* B. Minimal GitHub Statistics */}
        <section className="space-y-4">
          <h2 className="text-sm font-medium tracking-tight text-[#A7A7A7]">
            GitHub Overview
          </h2>

          {data?.apiError && !profile ? (
            <div className="rounded-2xl border border-white/[0.07] bg-[#181818] p-5 text-sm text-[#A7A7A7]">
              Unable to load live GitHub profile statistics right now ({data.apiError}).{" "}
              <a
                href={PROFILE.socials.github}
                target="_blank"
                rel="noopener noreferrer"
                className="text-white underline underline-offset-4 hover:text-[#1DB954]"
              >
                View directly on GitHub
              </a>
              .
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-2xl border border-white/[0.07] bg-[#181818] p-5">
                <div className="flex items-center justify-between text-xs text-[#A7A7A7]">
                  <span>Public Repositories</span>
                  <FolderGit2 className="h-4 w-4 text-[#1DB954]" />
                </div>
                <p className="mt-3 font-mono text-2xl font-semibold text-white tabular-nums">
                  {loading ? "—" : profile?.public_repos ?? "—"}
                </p>
                <p className="mt-1 text-[11px] text-[#6E6E6E]">
                  Live from GitHub API
                </p>
              </div>

              <div className="rounded-2xl border border-white/[0.07] bg-[#181818] p-5">
                <div className="flex items-center justify-between text-xs text-[#A7A7A7]">
                  <span>Contributions (12 mo)</span>
                  <Activity className="h-4 w-4 text-[#1DB954]" />
                </div>
                <p className="mt-3 font-mono text-2xl font-semibold text-white tabular-nums">
                  {loading
                    ? "—"
                    : typeof calendar?.lastYearTotal === "number"
                    ? calendar.lastYearTotal.toLocaleString()
                    : "—"}
                </p>
                <p className="mt-1 text-[11px] text-[#6E6E6E]">
                  {calendar?.years?.length
                    ? `Active across ${calendar.years.join(", ")}`
                    : "Contribution calendar"}
                </p>
              </div>

              <div className="rounded-2xl border border-white/[0.07] bg-[#181818] p-5">
                <div className="flex items-center justify-between text-xs text-[#A7A7A7]">
                  <span>Followers / Following</span>
                  <Users className="h-4 w-4 text-[#1DB954]" />
                </div>
                <p className="mt-3 font-mono text-2xl font-semibold text-white tabular-nums">
                  {loading
                    ? "—"
                    : profile
                    ? `${profile.followers} / ${profile.following}`
                    : "—"}
                </p>
                <p className="mt-1 text-[11px] text-[#6E6E6E]">
                  {profile?.created_at
                    ? `Joined ${formatRelativeDate(profile.created_at)}`
                    : "GitHub network"}
                </p>
              </div>

              <div className="rounded-2xl border border-white/[0.07] bg-[#181818] p-5">
                <div className="flex items-center justify-between text-xs text-[#A7A7A7]">
                  <span>Primary Languages</span>
                  <GitBranch className="h-4 w-4 text-[#1DB954]" />
                </div>
                {loading ? (
                  <p className="mt-3 font-mono text-sm text-[#6E6E6E]">Loading...</p>
                ) : data?.languages?.length ? (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {data.languages.map((lang) => (
                      <span
                        key={lang.language}
                        className="rounded-md border border-white/[0.07] bg-[#121212] px-2 py-1 text-[11px] font-medium text-white"
                      >
                        {lang.language}{" "}
                        <span className="font-mono text-[#7C7C7C]">
                          ({lang.repoCount})
                        </span>
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="mt-3 text-xs text-[#6E6E6E]">No language data</p>
                )}
              </div>
            </div>
          )}
        </section>

        {/* Recent Public Activity */}
        {!loading && data?.events && data.events.length > 0 && (
          <section className="space-y-4">
            <h2 className="text-sm font-medium tracking-tight text-[#A7A7A7]">
              Recent Public Activity
            </h2>
            <div className="rounded-2xl border border-white/[0.07] bg-[#181818] divide-y divide-white/[0.05]">
              {data.events.slice(0, 5).map((ev) => (
                <div
                  key={ev.id}
                  className="flex flex-col gap-1 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-center gap-2.5 text-xs sm:text-sm">
                    <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#1DB954]" />
                    <span className="text-[#A7A7A7]">
                      {formatEventLabel(ev.type)}
                    </span>
                    <a
                      href={`https://github.com/${ev.repo.name}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-mono text-xs font-medium text-white hover:text-[#1DB954]"
                    >
                      {ev.repo.name}
                    </a>
                  </div>
                  <span className="pl-4 font-mono text-[11px] text-[#6E6E6E] sm:pl-0">
                    {formatRelativeDate(ev.created_at)}
                  </span>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* C. Repository Showcase */}
        <section className="space-y-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-xl font-semibold tracking-tight text-white">
                Public Repositories
              </h2>
              <p className="mt-1 text-xs text-[#A7A7A7]">
                Sorted by active development and recent updates.
              </p>
            </div>

            {/* Language Filter */}
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter repositories by language">
              {languagesList.map((lang) => {
                const active = selectedLang === lang;
                return (
                  <button
                    key={lang}
                    type="button"
                    onClick={() => setSelectedLang(lang)}
                    className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                      active
                        ? "bg-white text-[#121212]"
                        : "border border-white/[0.08] bg-[#161616] text-[#A7A7A7] hover:border-white/20 hover:text-white"
                    }`}
                  >
                    {lang}
                  </button>
                );
              })}
            </div>
          </div>

          {loading ? (
            <div className="grid gap-4 sm:grid-cols-2">
              {[1, 2, 3, 4].map((n) => (
                <div
                  key={n}
                  className="h-40 animate-pulse rounded-2xl border border-white/[0.05] bg-[#181818]"
                />
              ))}
            </div>
          ) : filteredRepos.length === 0 ? (
            <div className="rounded-2xl border border-white/[0.07] bg-[#181818] p-8 text-center text-sm text-[#A7A7A7]">
              No repositories match the selected filter.
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {filteredRepos.map((repo, index) => (
                <motion.article
                  key={repo.id}
                  initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: shouldReduceMotion ? 0 : 0.25,
                    delay: shouldReduceMotion ? 0 : index * 0.04,
                  }}
                  className="group flex flex-col justify-between rounded-2xl border border-white/[0.07] bg-[#181818] p-5 transition-colors hover:border-[#1DB954]/35 hover:bg-[#1C1C1C]"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <a
                          href={repo.html_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 text-base font-semibold text-white transition-colors group-hover:text-[#1DB954]"
                        >
                          <span className="truncate">{repo.name}</span>
                          <ExternalLink className="h-3.5 w-3.5 shrink-0 opacity-60" />
                        </a>
                        {repo.fork && (
                          <span className="ml-2 inline-flex items-center gap-1 rounded bg-white/[0.06] px-1.5 py-0.5 font-mono text-[10px] text-[#A7A7A7]">
                            <GitFork className="h-2.5 w-2.5" />
                            Fork
                          </span>
                        )}
                      </div>

                      <span className="inline-flex shrink-0 items-center gap-1 rounded-md border border-white/[0.07] bg-[#121212] px-2 py-0.5 font-mono text-[11px] text-[#A7A7A7]">
                        <Star className="h-3 w-3 text-[#A7A7A7]" />
                        {repo.stargazers_count}
                      </span>
                    </div>

                    <p className="mt-2.5 text-sm leading-relaxed text-[#A7A7A7]">
                      {repo.description?.trim()
                        ? repo.description
                        : "Public repository on GitHub — source code and commit history available."}
                    </p>
                  </div>

                  <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.05] pt-3.5 text-xs">
                    <div className="flex items-center gap-3">
                      {repo.language ? (
                        <span className="inline-flex items-center gap-1.5 text-[#D4D4D4]">
                          <span className="h-2 w-2 rounded-full bg-[#1DB954]" />
                          {repo.language}
                        </span>
                      ) : (
                        <span className="text-[#6E6E6E]">Repository</span>
                      )}

                      {repo.homepage && (
                        <a
                          href={repo.homepage}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[#A7A7A7] transition-colors hover:text-white"
                        >
                          <Globe className="h-3 w-3 text-[#1DB954]" />
                          Live
                        </a>
                      )}
                    </div>

                    <span className="font-mono text-[11px] text-[#6E6E6E]">
                      Updated {formatRelativeDate(repo.pushed_at || repo.updated_at)}
                    </span>
                  </div>
                </motion.article>
              ))}
            </div>
          )}
        </section>
      </div>
    </PageTransition>
  );
}
