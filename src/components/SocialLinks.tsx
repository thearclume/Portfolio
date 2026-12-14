import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Check, Copy, Mail, ArrowUpRight } from "lucide-react";
import { GitHubIcon, LinkedInIcon } from "./BrandIcons";
import { PROFILE } from "../data/profile";

export function SocialLinks({ compact = false }: { compact?: boolean }) {
  const [copied, setCopied] = useState(false);
  const shouldReduceMotion = useReducedMotion();

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.socials.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = `mailto:${PROFILE.socials.email}`;
    }
  };

  if (compact) {
    return (
      <div className="flex items-center gap-1.5">
        <a
          href={PROFILE.socials.github}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="GitHub profile"
          className="rounded-lg p-2 text-[#A7A7A7] transition-colors hover:bg-white/[0.06] hover:text-white"
        >
          <GitHubIcon className="h-4 w-4" />
        </a>
        <a
          href={PROFILE.socials.linkedin}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="LinkedIn profile"
          className="rounded-lg p-2 text-[#A7A7A7] transition-colors hover:bg-white/[0.06] hover:text-white"
        >
          <LinkedInIcon className="h-4 w-4" />
        </a>
        <a
          href={`mailto:${PROFILE.socials.email}`}
          aria-label="Send email"
          className="rounded-lg p-2 text-[#A7A7A7] transition-colors hover:bg-white/[0.06] hover:text-white"
        >
          <Mail className="h-4 w-4" />
        </a>
      </div>
    );
  }

  return (
    <div className="grid gap-3 sm:grid-cols-3">
      <motion.a
        href={PROFILE.socials.github}
        target="_blank"
        rel="noopener noreferrer"
        whileHover={shouldReduceMotion ? undefined : { y: -2 }}
        className="group flex items-center justify-between rounded-xl border border-white/[0.07] bg-[#181818] p-4 transition-colors hover:border-[#1DB954]/35 hover:bg-[#1E1E1E]"
      >
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/[0.05] text-[#A7A7A7] transition-colors group-hover:bg-[#1DB954]/15 group-hover:text-[#1DB954]">
            <GitHubIcon className="h-4 w-4" />
          </div>
          <div>
            <p className="text-sm font-medium text-white">GitHub</p>
            <p className="text-xs text-[#A7A7A7]">@thearclume</p>
          </div>
        </div>
        <ArrowUpRight className="h-4 w-4 text-[#6E6E6E] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-white" />
      </motion.a>

      <motion.a
        href={PROFILE.socials.linkedin}
        target="_blank"
        rel="noopener noreferrer"
        whileHover={shouldReduceMotion ? undefined : { y: -2 }}
        className="group flex items-center justify-between rounded-xl border border-white/[0.07] bg-[#181818] p-4 transition-colors hover:border-[#1DB954]/35 hover:bg-[#1E1E1E]"
      >
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/[0.05] text-[#A7A7A7] transition-colors group-hover:bg-[#1DB954]/15 group-hover:text-[#1DB954]">
            <LinkedInIcon className="h-4 w-4" />
          </div>
          <div>
            <p className="text-sm font-medium text-white">LinkedIn</p>
            <p className="text-xs text-[#A7A7A7]">Manutej Reddy</p>
          </div>
        </div>
        <ArrowUpRight className="h-4 w-4 text-[#6E6E6E] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-white" />
      </motion.a>

      <motion.div
        whileHover={shouldReduceMotion ? undefined : { y: -2 }}
        className="group flex items-center justify-between rounded-xl border border-white/[0.07] bg-[#181818] p-4 transition-colors hover:border-[#1DB954]/35 hover:bg-[#1E1E1E]"
      >
        <a
          href={`mailto:${PROFILE.socials.email}`}
          className="flex min-w-0 flex-1 items-center gap-3"
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/[0.05] text-[#A7A7A7] transition-colors group-hover:bg-[#1DB954]/15 group-hover:text-[#1DB954]">
            <Mail className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-medium text-white">Email</p>
            <p className="truncate text-xs text-[#A7A7A7]">
              {PROFILE.socials.email}
            </p>
          </div>
        </a>
        <button
          type="button"
          onClick={() => void handleCopyEmail()}
          aria-label="Copy email address"
          title="Copy email address"
          className="ml-2 rounded-lg p-1.5 text-[#7C7C7C] transition-colors hover:bg-white/[0.07] hover:text-white"
        >
          {copied ? (
            <Check className="h-3.5 w-3.5 text-[#1DB954]" />
          ) : (
            <Copy className="h-3.5 w-3.5" />
          )}
        </button>
      </motion.div>
    </div>
  );
}
