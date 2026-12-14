import { useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowUpRight,
  Calendar,
  ExternalLink,
  FolderGit2,
  Globe,
  Star,
  X,
} from "lucide-react";
import { useGitHub } from "../context/GitHubContext";
import { useContent } from "../context/ContentContext";
import { PROJECT_ANNOTATIONS } from "../data/projects";
import { formatRelativeDate } from "../services/github";
import { PageTransition } from "../components/PageTransition";
import { GitHubIcon } from "../components/BrandIcons";
import { PROFILE } from "../data/profile";

interface EnrichedProject {
  id: string;
  displayName: string;
  stage: string;
  description: string;
  contextNote: string;
  technologies: string[];
  githubUrl?: string;
  liveUrl?: string;
  stars?: number;
  updatedAt: string;
  isCustom?: boolean;
}

export function ProjectsPage() {
  const { data, loading } = useGitHub();
  const { customProjects } = useContent();
  const [selectedProject, setSelectedProject] = useState<EnrichedProject | null>(
    null
  );
  const [stageFilter, setStageFilter] = useState<string>("All");
  const shouldReduceMotion = useReducedMotion();

  const projects = useMemo<EnrichedProject[]>(() => {
    const customList: EnrichedProject[] = customProjects.map((cp) => ({
      id: cp.id,
      displayName: cp.name,
      stage: cp.stage,
      description: cp.description,
      contextNote: cp.contextNote,
      technologies: cp.technologies,
      githubUrl: cp.githubUrl,
      liveUrl: cp.liveUrl,
      updatedAt: cp.createdAt,
      isCustom: true,
    }));

    const repos = data?.repos ?? [];
    const repoList: EnrichedProject[] = repos.map((repo) => {
      const note = PROJECT_ANNOTATIONS[repo.name];
      const techs = note?.technologies?.length
        ? note.technologies
        : repo.language
        ? [repo.language, "GitHub"]
        : ["GitHub"];

      return {
        id: `gh-${repo.id}`,
        displayName: note?.displayName || repo.name,
        stage: note?.stage || (repo.fork ? "Fork / Exploration" : "Public Repository"),
        description:
          repo.description?.trim() ||
          note?.honestSummary ||
          "Public repository documented on GitHub.",
        contextNote:
          note?.contextNote ||
          "Active public repository in the @thearclume GitHub workspace.",
        technologies: techs,
        githubUrl: repo.html_url,
        liveUrl: repo.homepage || undefined,
        stars: repo.stargazers_count,
        updatedAt: repo.pushed_at || repo.updated_at,
      };
    });

    return [...customList, ...repoList];
  }, [data?.repos, customProjects]);

  const stageOptions = useMemo(() => {
    const set = new Set<string>(projects.map((p) => p.stage));
    return ["All", ...Array.from(set)];
  }, [projects]);

  const visibleProjects = useMemo(() => {
    if (stageFilter === "All") return projects;
    return projects.filter((p) => p.stage === stageFilter);
  }, [projects, stageFilter]);

  return (
    <PageTransition>
      <div className="space-y-10">
        {/* Header */}
        <header className="space-y-3">
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#1DB954]">
            Projects · Public Work
          </p>
          <h1 className="text-3xl font-semibold tracking-[-0.025em] text-white sm:text-4xl">
            Experiments, logs, and builds.
          </h1>
          <p className="max-w-2xl text-sm text-[#A7A7A7] sm:text-base">
            Every entry below comes directly from my public GitHub repositories —
            including active learning logs and early prototypes, presented as they
            are.
          </p>
        </header>

        {/* Filter */}
        {!loading && projects.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {stageOptions.map((stage) => {
              const active = stageFilter === stage;
              return (
                <button
                  key={stage}
                  type="button"
                  onClick={() => setStageFilter(stage)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                    active
                      ? "bg-white text-[#121212]"
                      : "border border-white/[0.08] bg-[#161616] text-[#A7A7A7] hover:border-white/20 hover:text-white"
                  }`}
                >
                  {stage}
                </button>
              );
            })}
          </div>
        )}

        {/* Project Cards */}
        {loading ? (
          <div className="grid gap-4 md:grid-cols-2">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="h-52 animate-pulse rounded-2xl border border-white/[0.06] bg-[#181818]"
              />
            ))}
          </div>
        ) : visibleProjects.length === 0 ? (
          <div className="rounded-2xl border border-white/[0.07] bg-[#181818] p-8 text-center">
            <p className="text-sm text-[#A7A7A7]">
              Unable to load repositories from GitHub right now.
            </p>
            <a
              href={PROFILE.socials.github}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2 text-xs font-semibold text-[#121212]"
            >
              View on GitHub
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {visibleProjects.map((item, idx) => (
              <motion.article
                key={item.id}
                initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: shouldReduceMotion ? 0 : 0.28,
                  delay: shouldReduceMotion ? 0 : idx * 0.05,
                }}
                whileHover={shouldReduceMotion ? undefined : { y: -2 }}
                className="group flex flex-col justify-between rounded-2xl border border-white/[0.07] bg-[#181818] p-6 transition-colors hover:border-[#1DB954]/35 hover:bg-[#1C1C1C]"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.08] bg-[#121212] px-2.5 py-1 font-mono text-[10px] text-[#A7A7A7]">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#1DB954]" />
                      {item.stage}
                    </span>

                    {typeof item.stars === "number" && (
                      <div className="flex items-center gap-2 text-xs text-[#7C7C7C]">
                        <span className="inline-flex items-center gap-1 font-mono text-[11px]">
                          <Star className="h-3 w-3" />
                          {item.stars}
                        </span>
                      </div>
                    )}
                  </div>

                  <h2 className="mt-4 text-xl font-semibold tracking-tight text-white">
                    {item.displayName}
                  </h2>

                  <p className="mt-2.5 text-sm leading-relaxed text-[#A7A7A7]">
                    {item.description}
                  </p>

                  {/* Technologies */}
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {item.technologies.map((tech) => (
                      <span
                        key={tech}
                        className="rounded-lg border border-white/[0.06] bg-[#121212] px-2.5 py-1 text-[11px] font-medium text-[#D4D4D4]"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Actions */}
                <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.06] pt-4">
                  <div className="flex items-center gap-3">
                    {item.githubUrl && (
                      <a
                        href={item.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-white transition-colors hover:text-[#1DB954]"
                      >
                        <GitHubIcon className="h-3.5 w-3.5" />
                        GitHub
                      </a>
                    )}

                    {item.liveUrl && (
                      <a
                        href={item.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-medium text-[#A7A7A7] transition-colors hover:text-white"
                      >
                        <Globe className="h-3.5 w-3.5 text-[#1DB954]" />
                        Live Demo
                      </a>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => setSelectedProject(item)}
                    className="inline-flex items-center gap-1 rounded-lg border border-white/[0.08] bg-[#121212] px-3 py-1.5 text-xs font-medium text-[#D4D4D4] transition-colors hover:border-white/20 hover:text-white"
                  >
                    Details
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </motion.article>
            ))}
          </div>
        )}

        {/* Project Details Modal */}
        <AnimatePresence>
          {selectedProject && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setSelectedProject(null)}
                className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm"
              />
              <motion.div
                initial={{ opacity: 0, scale: shouldReduceMotion ? 1 : 0.96, y: 12 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: shouldReduceMotion ? 1 : 0.97, y: 8 }}
                transition={{ duration: shouldReduceMotion ? 0 : 0.22 }}
                role="dialog"
                aria-modal="true"
                aria-labelledby="project-modal-title"
                className="fixed inset-x-4 top-1/2 z-50 mx-auto max-w-xl -translate-y-1/2 rounded-2xl border border-white/[0.1] bg-[#181818] p-6 shadow-2xl sm:p-8"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.08] bg-[#121212] px-2.5 py-1 font-mono text-[10px] text-[#A7A7A7]">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#1DB954]" />
                      {selectedProject.stage}
                    </span>
                    <h2
                      id="project-modal-title"
                      className="mt-3 text-2xl font-semibold tracking-tight text-white"
                    >
                      {selectedProject.displayName}
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedProject(null)}
                    aria-label="Close project details"
                    className="rounded-lg p-1.5 text-[#A7A7A7] transition-colors hover:bg-white/[0.07] hover:text-white"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>

                <div className="mt-5 space-y-4">
                  <p className="text-sm leading-relaxed text-[#E5E5E5]">
                    {selectedProject.description}
                  </p>
                  <p className="rounded-xl border border-white/[0.06] bg-[#121212] p-4 text-xs leading-relaxed text-[#A7A7A7]">
                    {selectedProject.contextNote}
                  </p>

                  <div>
                    <p className="text-xs font-medium text-[#7C7C7C]">
                      Technologies &amp; Context
                    </p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {selectedProject.technologies.map((t) => (
                        <span
                          key={t}
                          className="rounded-lg border border-white/[0.07] bg-[#121212] px-2.5 py-1 text-xs text-white"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 rounded-xl border border-white/[0.06] bg-[#121212] p-3.5 text-xs">
                    <div className="flex items-center gap-2 text-[#A7A7A7]">
                      <Calendar className="h-3.5 w-3.5 text-[#1DB954]" />
                      <span>
                        Updated{" "}
                        <strong className="font-medium text-white">
                          {formatRelativeDate(selectedProject.updatedAt)}
                        </strong>
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-[#A7A7A7]">
                      <FolderGit2 className="h-3.5 w-3.5 text-[#1DB954]" />
                      <span>
                        {typeof selectedProject.stars === "number" ? (
                          <>
                            Stars:{" "}
                            <strong className="font-mono text-white">
                              {selectedProject.stars}
                            </strong>
                          </>
                        ) : (
                          <>
                            Type:{" "}
                            <strong className="text-white">Custom Entry</strong>
                          </>
                        )}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-6 flex flex-wrap items-center justify-end gap-2.5 border-t border-white/[0.06] pt-4">
                  {selectedProject.liveUrl && (
                    <a
                      href={selectedProject.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-xl border border-white/[0.1] bg-[#121212] px-4 py-2 text-xs font-medium text-white transition-colors hover:border-[#1DB954]/40"
                    >
                      <Globe className="h-3.5 w-3.5 text-[#1DB954]" />
                      Open Live Deployment
                    </a>
                  )}
                  {selectedProject.githubUrl && (
                    <a
                      href={selectedProject.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-xl bg-white px-4 py-2 text-xs font-semibold text-[#121212] transition-colors hover:bg-[#1DB954] hover:text-black"
                    >
                      <GitHubIcon className="h-3.5 w-3.5" />
                      View Repository
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </div>
    </PageTransition>
  );
}
