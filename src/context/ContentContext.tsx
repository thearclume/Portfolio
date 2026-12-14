import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { LEARNING_JOURNEY, type JourneyMilestone } from "../data/journey";
import { PROFILE } from "../data/profile";

export interface BlogPost {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  category: "Systems" | "Cloud" | "DevOps" | "Cybersecurity" | "Engineering" | "Notes";
  tags: string[];
  status: "published" | "draft";
  featured: boolean;
  createdAt: string;
  updatedAt: string;
  readingTime: string;
}

export interface CustomProject {
  id: string;
  name: string;
  stage: string;
  description: string;
  contextNote: string;
  technologies: string[];
  githubUrl?: string;
  liveUrl?: string;
  createdAt: string;
}

export interface EditableProfileContent {
  status: string;
  heroHeading: string;
  heroSupporting: string;
  heroSecondary: string;
  aboutParagraphs: string[];
}

interface CmsState {
  blogs: BlogPost[];
  customProjects: CustomProject[];
  milestones: JourneyMilestone[];
  profileContent: EditableProfileContent;
}

interface ContentContextValue extends CmsState {
  // Blog actions
  saveBlog: (
    post: Omit<BlogPost, "id" | "slug" | "createdAt" | "updatedAt" | "readingTime"> & {
      id?: string;
    }
  ) => BlogPost;
  deleteBlog: (id: string) => void;
  toggleBlogStatus: (id: string) => void;

  // Custom Project actions
  saveCustomProject: (
    project: Omit<CustomProject, "id" | "createdAt"> & { id?: string }
  ) => void;
  deleteCustomProject: (id: string) => void;

  // Journey Milestone actions
  saveMilestone: (
    milestone: Omit<JourneyMilestone, "id"> & { id?: string }
  ) => void;
  deleteMilestone: (id: string) => void;

  // Profile / About actions
  updateProfileContent: (next: EditableProfileContent) => void;

  // Backup / Reset
  exportCmsJson: () => string;
  importCmsJson: (raw: string) => { ok: boolean; error?: string };
  resetToDefaults: () => void;
}

const CMS_STORAGE_KEY = "arclume_cms_content_v1";

function estimateReadingTime(text: string): string {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  const mins = Math.max(1, Math.ceil(words / 200));
  return `${mins} min read`;
}

function slugify(title: string): string {
  return (
    title
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, "")
      .trim()
      .replace(/\s+/g, "-")
      .slice(0, 64) || `note-${Date.now()}`
  );
}

const INITIAL_BLOGS: BlogPost[] = [
  {
    id: "arclume-genesis-note",
    title: "Why ARCLUME Exists — Learning Beneath the Surface",
    slug: "why-arclume-exists",
    excerpt:
      "Documenting the journey from writing code and querying databases to understanding Linux, cloud infrastructure, networking, and security.",
    content: `I started ARCLUME as a quiet digital workspace to document how I learn and build.

Most developer sites try to look like finished resumes. This space is intentionally different: it is an evolving record of curiosity, experiments, and questions.

## What I'm Focused On

Right now, my curiosity sits at the intersection of software and infrastructure:

- **Core Computer Science**: Data structures, algorithms, operating systems, computer networks, and relational databases.
- **Cloud & DevOps**: Understanding how AWS compute, storage, IAM, Docker containers, and Nginx turn code into running systems.
- **Cybersecurity**: Studying TCP/IP, DNS, Linux permissions, and firewall boundaries from first principles.

## Documenting Honestly

Every commit, note, and small experiment belongs here — not to claim mastery early, but to build real understanding step by step.`,
    category: "Notes",
    tags: ["ARCLUME", "Learning", "Systems"],
    status: "published",
    featured: true,
    createdAt: "2026-11-25T12:11:18Z",
    updatedAt: "2026-11-25T12:11:18Z",
    readingTime: "2 min read",
  },
];

const DEFAULT_PROFILE_CONTENT: EditableProfileContent = {
  status: PROFILE.status,
  heroHeading: PROFILE.hero.heading,
  heroSupporting: PROFILE.hero.supporting,
  heroSecondary: PROFILE.hero.secondary,
  aboutParagraphs: [...PROFILE.about.paragraphs],
};

function getDefaultState(): CmsState {
  return {
    blogs: INITIAL_BLOGS,
    customProjects: [],
    milestones: [...LEARNING_JOURNEY],
    profileContent: DEFAULT_PROFILE_CONTENT,
  };
}

function loadCmsState(): CmsState {
  if (typeof window === "undefined") return getDefaultState();
  try {
    const raw = localStorage.getItem(CMS_STORAGE_KEY);
    if (!raw) return getDefaultState();
    const parsed = JSON.parse(raw) as Partial<CmsState>;
    const fallback = getDefaultState();
    return {
      blogs: Array.isArray(parsed.blogs) ? parsed.blogs : fallback.blogs,
      customProjects: Array.isArray(parsed.customProjects)
        ? parsed.customProjects
        : fallback.customProjects,
      milestones: Array.isArray(parsed.milestones)
        ? parsed.milestones
        : fallback.milestones,
      profileContent: parsed.profileContent
        ? { ...fallback.profileContent, ...parsed.profileContent }
        : fallback.profileContent,
    };
  } catch {
    return getDefaultState();
  }
}

const ContentContext = createContext<ContentContextValue | undefined>(undefined);

export function ContentProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<CmsState>(() => loadCmsState());

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      localStorage.setItem(CMS_STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  const saveBlog = useCallback(
    (
      post: Omit<
        BlogPost,
        "id" | "slug" | "createdAt" | "updatedAt" | "readingTime"
      > & { id?: string }
    ): BlogPost => {
      const now = new Date().toISOString();
      const readingTime = estimateReadingTime(post.content);
      const slug = slugify(post.title);

      let savedPost!: BlogPost;

      setState((prev) => {
        if (post.id) {
          const existing = prev.blogs.find((b) => b.id === post.id);
          if (existing) {
            savedPost = {
              ...existing,
              ...post,
              id: existing.id,
              slug,
              readingTime,
              updatedAt: now,
            };
            return {
              ...prev,
              blogs: prev.blogs.map((b) => (b.id === existing.id ? savedPost : b)),
            };
          }
        }

        savedPost = {
          id: `blog-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          slug,
          title: post.title.trim(),
          excerpt: post.excerpt.trim(),
          content: post.content,
          category: post.category,
          tags: post.tags,
          status: post.status,
          featured: post.featured,
          createdAt: now,
          updatedAt: now,
          readingTime,
        };

        return {
          ...prev,
          blogs: [savedPost, ...prev.blogs],
        };
      });

      return savedPost;
    },
    []
  );

  const deleteBlog = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      blogs: prev.blogs.filter((b) => b.id !== id),
    }));
  }, []);

  const toggleBlogStatus = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      blogs: prev.blogs.map((b) =>
        b.id === id
          ? {
              ...b,
              status: b.status === "published" ? "draft" : "published",
              updatedAt: new Date().toISOString(),
            }
          : b
      ),
    }));
  }, []);

  const saveCustomProject = useCallback(
    (project: Omit<CustomProject, "id" | "createdAt"> & { id?: string }) => {
      setState((prev) => {
        if (project.id) {
          return {
            ...prev,
            customProjects: prev.customProjects.map((p) =>
              p.id === project.id ? { ...p, ...project, id: p.id } : p
            ),
          };
        }
        const next: CustomProject = {
          ...project,
          id: `proj-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          createdAt: new Date().toISOString(),
        };
        return {
          ...prev,
          customProjects: [next, ...prev.customProjects],
        };
      });
    },
    []
  );

  const deleteCustomProject = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      customProjects: prev.customProjects.filter((p) => p.id !== id),
    }));
  }, []);

  const saveMilestone = useCallback(
    (milestone: Omit<JourneyMilestone, "id"> & { id?: string }) => {
      setState((prev) => {
        if (milestone.id) {
          return {
            ...prev,
            milestones: prev.milestones.map((m) =>
              m.id === milestone.id ? { ...m, ...milestone, id: m.id } : m
            ),
          };
        }
        const next: JourneyMilestone = {
          ...milestone,
          id: `mile-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        };
        return {
          ...prev,
          milestones: [...prev.milestones, next],
        };
      });
    },
    []
  );

  const deleteMilestone = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      milestones: prev.milestones.filter((m) => m.id !== id),
    }));
  }, []);

  const updateProfileContent = useCallback((next: EditableProfileContent) => {
    setState((prev) => ({
      ...prev,
      profileContent: next,
    }));
  }, []);

  const exportCmsJson = useCallback(() => {
    return JSON.stringify(state, null, 2);
  }, [state]);

  const importCmsJson = useCallback(
    (raw: string): { ok: boolean; error?: string } => {
      try {
        const parsed = JSON.parse(raw) as Partial<CmsState>;
        const fallback = getDefaultState();
        setState({
          blogs: Array.isArray(parsed.blogs) ? parsed.blogs : fallback.blogs,
          customProjects: Array.isArray(parsed.customProjects)
            ? parsed.customProjects
            : fallback.customProjects,
          milestones: Array.isArray(parsed.milestones)
            ? parsed.milestones
            : fallback.milestones,
          profileContent: parsed.profileContent
            ? { ...fallback.profileContent, ...parsed.profileContent }
            : fallback.profileContent,
        });
        return { ok: true };
      } catch {
        return { ok: false, error: "Invalid JSON structure." };
      }
    },
    []
  );

  const resetToDefaults = useCallback(() => {
    setState(getDefaultState());
  }, []);

  return (
    <ContentContext.Provider
      value={{
        ...state,
        saveBlog,
        deleteBlog,
        toggleBlogStatus,
        saveCustomProject,
        deleteCustomProject,
        saveMilestone,
        deleteMilestone,
        updateProfileContent,
        exportCmsJson,
        importCmsJson,
        resetToDefaults,
      }}
    >
      {children}
    </ContentContext.Provider>
  );
}

export function useContent() {
  const ctx = useContext(ContentContext);
  if (!ctx) {
    throw new Error("useContent must be used within a ContentProvider");
  }
  return ctx;
}
