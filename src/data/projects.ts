export interface ProjectAnnotation {
  repoName: string;
  displayName?: string;
  stage: "Active Learning Log" | "Live Experiment" | "Workspace" | "Fork / Exploration";
  honestSummary: string;
  contextNote: string;
  technologies: string[];
  featured?: boolean;
}

/**
 * Extensible project notes mapped to actual GitHub repository names.
 * Live stats (stars, updatedAt, homepage, URL, primary language) are always
 * merged dynamically from the GitHub API rather than hardcoded.
 */
export const PROJECT_ANNOTATIONS: Record<string, ProjectAnnotation> = {
  "100-days-of-python": {
    repoName: "100-days-of-python",
    displayName: "100 Days of Python",
    stage: "Active Learning Log",
    honestSummary:
      "Public Python learning journey and incremental coding exercises documented through regular commits.",
    contextNote:
      "An ongoing practice repository focused on strengthening Python fundamentals through daily scripts and small self-contained problems.",
    technologies: ["Python", "Git", "GitHub"],
    featured: true,
  },
  UNMUTE: {
    repoName: "UNMUTE",
    displayName: "UNMUTE",
    stage: "Live Experiment",
    honestSummary:
      "TypeScript software exploration published in the public @thearclume workspace.",
    contextNote:
      "An active public repository built with TypeScript. Source code and commit history are available directly on GitHub.",
    technologies: ["TypeScript", "GitHub"],
    featured: true,
  },
  RAWFORM: {
    repoName: "RAWFORM",
    displayName: "RAWFORM",
    stage: "Live Experiment",
    honestSummary:
      "TypeScript web experiment with a live deployment hosted on Vercel.",
    contextNote:
      "Built and deployed as an experimental web interface while exploring TypeScript and modern frontend workflows.",
    technologies: ["TypeScript", "Web", "Vercel"],
    featured: true,
  },
  "eco-ai-app": {
    repoName: "eco-ai-app",
    displayName: "eco-ai-app",
    stage: "Live Experiment",
    honestSummary:
      "Early JavaScript web application experiment deployed publicly on Vercel.",
    contextNote:
      "One of the earlier public repositories under @thearclume, exploring JavaScript application structure and live web deployment.",
    technologies: ["JavaScript", "Web", "Vercel"],
    featured: true,
  },
  thearclume: {
    repoName: "thearclume",
    displayName: "thearclume",
    stage: "Workspace",
    honestSummary:
      "The digital workspace of Arclume — building software, exploring systems, and documenting ideas.",
    contextNote:
      "Profile and workspace repository anchoring the ARCLUME identity on GitHub.",
    technologies: ["Markdown", "GitHub"],
    featured: false,
  },
  Bank_application: {
    repoName: "Bank_application",
    displayName: "Bank_application",
    stage: "Fork / Exploration",
    honestSummary:
      "Forked banking application repository explored for studying structure and workflows.",
    contextNote:
      "Forked public repository inspected to understand application organization and deployment setups.",
    technologies: ["Git", "GitHub"],
    featured: false,
  },
};
