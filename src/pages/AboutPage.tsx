import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, BookOpen, Compass, GraduationCap, Terminal } from "lucide-react";
import { PROFILE } from "../data/profile";
import { useContent } from "../context/ContentContext";
import { PageTransition } from "../components/PageTransition";

export function AboutPage() {
  const shouldReduceMotion = useReducedMotion();
  const { profileContent } = useContent();

  const reveal = (delay = 0) =>
    shouldReduceMotion
      ? {}
      : {
          initial: { opacity: 0, y: 12 },
          whileInView: { opacity: 1, y: 0 },
          viewport: { once: true, margin: "-40px" },
          transition: { duration: 0.4, delay, ease: [0.22, 1, 0.36, 1] as const },
        };

  return (
    <PageTransition>
      <div className="space-y-14">
        {/* Editorial Header */}
        <header className="space-y-4">
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#1DB954]">
            About · {PROFILE.identity}
          </p>
          <h1 className="text-3xl font-semibold tracking-[-0.025em] text-white sm:text-4xl">
            The person behind ARCLUME.
          </h1>
          <p className="max-w-2xl text-sm text-[#A7A7A7] sm:text-base">
            Curiosity, experimentation, independent thinking, and documenting the
            path from first principles to working systems.
          </p>
        </header>

        {/* Personal Introduction */}
        <motion.section
          {...reveal(0.05)}
          className="rounded-2xl border border-white/[0.07] bg-[#181818] p-6 sm:p-8"
        >
          <div className="mb-5 flex items-center gap-2 text-xs font-medium text-[#A7A7A7]">
            <Terminal className="h-3.5 w-3.5 text-[#1DB954]" />
            <span>Personal Introduction</span>
          </div>
          <div className="space-y-4 text-base leading-[1.8] text-[#E6E6E6] sm:text-[17px]">
            {profileContent.aboutParagraphs.map((paragraph, idx) => (
              <p
                key={idx}
                className={
                  idx === 0
                    ? "text-lg font-medium text-white sm:text-xl"
                    : "text-[#D0D0D0]"
                }
              >
                {paragraph}
              </p>
            ))}
          </div>
        </motion.section>

        {/* Education & Academic Focus */}
        <motion.section {...reveal(0.08)} className="grid gap-6 md:grid-cols-5">
          <div className="rounded-2xl border border-white/[0.07] bg-[#181818] p-6 md:col-span-2">
            <div className="flex items-center gap-2 text-xs font-medium text-[#A7A7A7]">
              <GraduationCap className="h-4 w-4 text-[#1DB954]" />
              <span>Education</span>
            </div>
            <h2 className="mt-4 text-lg font-semibold tracking-tight text-white">
              {PROFILE.education.degree}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#A7A7A7]">
              Building a foundational grounding in computer science theory,
              software structure, operating systems, and networked computing.
            </p>
          </div>

          <div className="rounded-2xl border border-white/[0.07] bg-[#181818] p-6 md:col-span-3">
            <div className="flex items-center gap-2 text-xs font-medium text-[#A7A7A7]">
              <BookOpen className="h-4 w-4 text-[#1DB954]" />
              <span>Academic Focus</span>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              {PROFILE.education.academicFocus.map((subject) => (
                <span
                  key={subject}
                  className="rounded-xl border border-white/[0.07] bg-[#121212] px-3 py-2 text-xs font-medium text-[#E0E0E0]"
                >
                  {subject}
                </span>
              ))}
            </div>
          </div>
        </motion.section>

        {/* Technologies & Areas of Learning */}
        <motion.section {...reveal(0.1)} className="space-y-5">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-xl font-semibold tracking-tight text-white">
                Technologies &amp; Areas of Learning
              </h2>
              <p className="mt-1 text-sm text-[#A7A7A7]">
                Tools, languages, and infrastructure concepts I&apos;m actively
                studying, practicing, and experimenting with.
              </p>
            </div>
            <Link
              to="/interests"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#A7A7A7] transition-colors hover:text-white"
            >
              Deep dive into Cloud, DevOps &amp; Security
              <ArrowRight className="h-3.5 w-3.5 text-[#1DB954]" />
            </Link>
          </div>

          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {PROFILE.learningAreas.map((item) => (
              <div
                key={item.name}
                className="flex items-center justify-between rounded-xl border border-white/[0.06] bg-[#161616] px-4 py-3 transition-colors hover:border-white/[0.12] hover:bg-[#1B1B1B]"
              >
                <span className="text-sm font-medium text-white">{item.name}</span>
                <span className="font-mono text-[10px] uppercase tracking-wider text-[#7C7C7C]">
                  {item.category}
                </span>
              </div>
            ))}
          </div>
        </motion.section>

        {/* Personal Philosophy */}
        <motion.section {...reveal(0.12)} className="space-y-5">
          <div className="flex items-center gap-2">
            <Compass className="h-4 w-4 text-[#1DB954]" />
            <h2 className="text-xl font-semibold tracking-tight text-white">
              Personal Philosophy
            </h2>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {PROFILE.about.philosophy.map((item, idx) => (
              <div
                key={item.title}
                className="rounded-2xl border border-white/[0.06] bg-[#161616] p-5 transition-colors hover:border-white/[0.12]"
              >
                <span className="font-mono text-[11px] text-[#1DB954]">
                  0{idx + 1}
                </span>
                <h3 className="mt-2 text-base font-medium text-white">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#A7A7A7]">
                  {item.detail}
                </p>
              </div>
            ))}
          </div>
        </motion.section>

        {/* Technical Interests Tag Cloud */}
        <motion.section
          {...reveal(0.14)}
          className="rounded-2xl border border-white/[0.07] bg-[#161616] p-6"
        >
          <h2 className="text-sm font-medium text-white">
            Broader Technical Interests
          </h2>
          <div className="mt-4 flex flex-wrap gap-2">
            {PROFILE.broaderInterests.map((interest) => (
              <span
                key={interest}
                className="rounded-full border border-white/[0.08] bg-[#121212] px-3.5 py-1.5 text-xs text-[#C7C7C7]"
              >
                {interest}
              </span>
            ))}
          </div>
        </motion.section>
      </div>
    </PageTransition>
  );
}
