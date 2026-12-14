import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { Cloud, Cpu, Shield } from "lucide-react";
import { PROFILE } from "../data/profile";
import { PageTransition } from "../components/PageTransition";

const DOMAIN_ICONS = {
  cloud: Cloud,
  devops: Cpu,
  cybersecurity: Shield,
} as const;

export function InterestsPage() {
  const { hash } = useLocation();
  const [activeDomain, setActiveDomain] = useState<string>("cloud");
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    const clean = hash.replace("#", "");
    if (clean && ["cloud", "devops", "cybersecurity"].includes(clean)) {
      setActiveDomain(clean);
      const el = document.getElementById(clean);
      if (el) {
        setTimeout(() => {
          el.scrollIntoView({
            behavior: shouldReduceMotion ? "auto" : "smooth",
            block: "center",
          });
        }, 120);
      }
    }
  }, [hash, shouldReduceMotion]);

  return (
    <PageTransition>
      <div className="space-y-12">
        {/* Header */}
        <header className="space-y-3">
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#1DB954]">
            Technical Interests
          </p>
          <h1 className="text-3xl font-semibold tracking-[-0.025em] text-white sm:text-4xl">
            Three domains I&apos;m exploring deeply.
          </h1>
          <p className="max-w-2xl text-sm text-[#A7A7A7] sm:text-base">
            Not a checklist of claimed mastery — an evolving map of the systems,
            tools, and security questions I&apos;m studying and experimenting with.
          </p>
        </header>

        {/* Three Visually Distinctive Areas */}
        <div className="space-y-6">
          {PROFILE.technicalDomains.map((domain, index) => {
            const Icon =
              DOMAIN_ICONS[domain.id as keyof typeof DOMAIN_ICONS] ?? Cloud;
            const isFocused = activeDomain === domain.id;

            return (
              <motion.section
                key={domain.id}
                id={domain.id}
                onMouseEnter={() => setActiveDomain(domain.id)}
                initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: shouldReduceMotion ? 0 : 0.35,
                  delay: shouldReduceMotion ? 0 : index * 0.08,
                }}
                className={`group relative overflow-hidden rounded-2xl border p-6 transition-all duration-300 sm:p-8 ${
                  isFocused
                    ? "border-[#1DB954]/40 bg-[#191919]"
                    : "border-white/[0.07] bg-[#161616] hover:border-white/[0.14]"
                }`}
              >
                {/* Subtle accent corner */}
                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full blur-3xl transition-opacity duration-500 ${
                    isFocused ? "bg-[#1DB954]/10 opacity-100" : "opacity-0"
                  }`}
                />

                <div className="relative grid gap-6 lg:grid-cols-12">
                  {/* Left Identity */}
                  <div className="lg:col-span-5 space-y-4">
                    <div className="flex items-center gap-3">
                      <div
                        className={`flex h-10 w-10 items-center justify-center rounded-xl border transition-colors ${
                          isFocused
                            ? "border-[#1DB954]/40 bg-[#1DB954]/15 text-[#1DB954]"
                            : "border-white/[0.08] bg-[#121212] text-[#A7A7A7]"
                        }`}
                      >
                        <Icon className="h-5 w-5" />
                      </div>
                      <div>
                        <span className="font-mono text-[11px] tracking-[0.18em] text-[#1DB954]">
                          0{index + 1} · {domain.title}
                        </span>
                        <h2 className="text-lg font-semibold tracking-tight text-white">
                          {domain.subtitle}
                        </h2>
                      </div>
                    </div>

                    <p className="text-sm leading-relaxed text-[#A7A7A7]">
                      {domain.summary}
                    </p>
                  </div>

                  {/* Right Focus Areas & Questions */}
                  <div className="lg:col-span-7 space-y-5">
                    <div>
                      <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#7C7C7C]">
                        Core Focus Areas
                      </p>
                      <div className="mt-2.5 flex flex-wrap gap-2">
                        {domain.focusTags.map((tag) => (
                          <span
                            key={tag}
                            className="rounded-xl border border-white/[0.08] bg-[#121212] px-3 py-1.5 text-xs font-medium text-[#E5E5E5] transition-colors group-hover:border-white/[0.12]"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div>
                      <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#7C7C7C]">
                        What I&apos;m Exploring
                      </p>
                      <ul className="mt-2.5 space-y-2">
                        {domain.exploring.map((point) => (
                          <li
                            key={point}
                            className="flex items-start gap-2.5 text-sm text-[#CCCCCC]"
                          >
                            <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#1DB954]" />
                            <span>{point}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              </motion.section>
            );
          })}
        </div>

        {/* Connected Systems Note */}
        <section className="rounded-2xl border border-white/[0.07] bg-[#161616] p-6 sm:p-8">
          <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#7C7C7C]">
            How They Connect
          </p>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-[#CCCCCC] sm:text-base">
            Cloud, DevOps, and Cybersecurity aren&apos;t separate silos to me —
            writing backend software naturally leads to containerizing it,
            deploying it onto Linux and cloud infrastructure, and understanding
            how networks and permissions protect it.
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            {PROFILE.broaderInterests.map((item) => (
              <span
                key={item}
                className="rounded-full border border-white/[0.06] bg-[#121212] px-3 py-1 text-xs text-[#A7A7A7]"
              >
                {item}
              </span>
            ))}
          </div>
        </section>
      </div>
    </PageTransition>
  );
}
