import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Cloud, Cpu, Shield } from "lucide-react";
import { PROFILE } from "../data/profile";
import { useContent } from "../context/ContentContext";
import { ConversationalPrompt } from "../components/ConversationalPrompt";
import { ContributionCalendar } from "../components/ContributionCalendar";
import { SocialLinks } from "../components/SocialLinks";
import { PageTransition } from "../components/PageTransition";

const PILLAR_ICONS = {
  cloud: Cloud,
  devops: Cpu,
  cybersecurity: Shield,
} as const;

export function HomePage() {
  const shouldReduceMotion = useReducedMotion();
  const { profileContent } = useContent();

  const stagger = (delay: number) =>
    shouldReduceMotion
      ? {}
      : {
          initial: { opacity: 0, y: 12 },
          animate: { opacity: 1, y: 0 },
          transition: {
            duration: 0.45,
            delay,
            ease: [0.22, 1, 0.36, 1] as const,
          },
        };

  return (
    <PageTransition>
      {/* Spacious Hero & Conversational Centerpiece */}
      <section className="flex min-h-[72vh] flex-col justify-center py-6 sm:py-10">
        {/* Subtle Status & Identity Pill */}
        <motion.div {...stagger(0)} className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/[0.08] bg-[#181818] px-3 py-1 text-xs text-[#A7A7A7]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#1DB954]" />
            {profileContent.status}
          </span>
          <span className="font-mono text-xs tracking-[0.16em] text-[#6E6E6E]">
            {PROFILE.identity}
          </span>
        </motion.div>

        {/* Main Editorial Heading */}
        <motion.h1
          {...stagger(0.06)}
          className="mt-7 text-4xl font-semibold tracking-[-0.03em] text-white sm:text-5xl lg:text-6xl"
        >
          {profileContent.heroHeading}
        </motion.h1>

        {/* Supporting Text & Secondary Statement */}
        <motion.div {...stagger(0.12)} className="mt-5 max-w-2xl space-y-3">
          <p className="text-lg leading-relaxed text-[#E2E2E2] sm:text-xl">
            {profileContent.heroSupporting}
          </p>
          <p className="text-sm leading-relaxed text-[#A7A7A7] sm:text-base">
            {profileContent.heroSecondary}
          </p>
        </motion.div>

        {/* Three Focus Areas */}
        <motion.div
          {...stagger(0.18)}
          className="mt-8 flex flex-wrap items-center gap-2.5"
        >
          {PROFILE.hero.pillars.map((pillar) => {
            const Icon =
              PILLAR_ICONS[pillar.slug as keyof typeof PILLAR_ICONS] ?? Cloud;
            return (
              <Link
                key={pillar.label}
                to={`/interests#${pillar.slug}`}
                className="group inline-flex items-center gap-2 rounded-xl border border-white/[0.08] bg-[#161616] px-3.5 py-2 text-[11px] font-medium tracking-[0.14em] text-[#D4D4D4] transition-all hover:border-[#1DB954]/40 hover:bg-[#1E1E1E] hover:text-white"
              >
                <Icon className="h-3.5 w-3.5 text-[#1DB954] transition-transform group-hover:scale-110" />
                <span>{pillar.label}</span>
              </Link>
            );
          })}
        </motion.div>

        {/* ChatGPT-Inspired Interactive Prompt */}
        <motion.div {...stagger(0.24)} className="mt-10 max-w-2xl">
          <ConversationalPrompt />
        </motion.div>
      </section>

      {/* Live Digital Footprint Preview */}
      <motion.section
        initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-60px" }}
        transition={{ duration: shouldReduceMotion ? 0 : 0.45 }}
        className="mt-12 space-y-5 border-t border-white/[0.06] pt-12"
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#1DB954]">
              GitHub Integration
            </p>
            <h2 className="mt-1.5 text-xl font-semibold tracking-tight text-white sm:text-2xl">
              THE DIGITAL FOOTPRINT
            </h2>
            <p className="mt-1 text-sm text-[#A7A7A7]">
              A living record of things I&apos;ve explored, written and built.
            </p>
          </div>
          <Link
            to="/footprint"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#A7A7A7] transition-colors hover:text-white"
          >
            Explore full footprint & repositories
            <ArrowRight className="h-3.5 w-3.5 text-[#1DB954]" />
          </Link>
        </div>

        <ContributionCalendar compact />
      </motion.section>

      {/* Minimalist Social Connections */}
      <motion.section
        initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-60px" }}
        transition={{ duration: shouldReduceMotion ? 0 : 0.45 }}
        className="mt-14 space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#7C7C7C]">
            Connect
          </h2>
          <div className="flex items-center gap-4">
            <Link
              to="/messages"
              className="text-xs font-medium text-[#1DB954] transition-colors hover:text-white"
            >
              Sign in &amp; text me →
            </Link>
            <Link
              to="/contact"
              className="text-xs text-[#A7A7A7] transition-colors hover:text-white"
            >
              Contact form →
            </Link>
          </div>
        </div>
        <SocialLinks />
      </motion.section>
    </PageTransition>
  );
}
