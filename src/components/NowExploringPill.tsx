import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";

const FOCUS_TRACKS = [
  { label: "100 Days of Python", tag: "GitHub" },
  { label: "Linux & Docker Labs", tag: "DevOps" },
  { label: "AWS · EC2 / IAM / S3", tag: "Cloud" },
  { label: "TCP/IP & Firewalls", tag: "Security" },
] as const;

export function NowExploringPill() {
  const [index, setIndex] = useState(0);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    const id = setInterval(() => {
      setIndex((i) => (i + 1) % FOCUS_TRACKS.length);
    }, 4500);
    return () => clearInterval(id);
  }, []);

  const current = FOCUS_TRACKS[index];

  return (
    <button
      type="button"
      onClick={() => setIndex((i) => (i + 1) % FOCUS_TRACKS.length)}
      title="Tap to cycle active exploration"
      className="group inline-flex items-center gap-2.5 rounded-full border border-white/[0.08] bg-[#161616]/80 px-3 py-1.5 backdrop-blur-xl transition-colors hover:border-[#1DB954]/35 hover:bg-[#1C1C1C]"
    >
      {/* Spotify-inspired animated equalizer bars */}
      <span className="flex h-3 items-end gap-[2px]" aria-hidden="true">
        {[0.55, 1, 0.7].map((h, i) => (
          <motion.span
            key={i}
            animate={
              shouldReduceMotion
                ? { height: `${h * 100}%` }
                : {
                    height: ["35%", "100%", "45%", "85%", "35%"],
                  }
            }
            transition={{
              duration: 1.4,
              repeat: Infinity,
              delay: i * 0.22,
              ease: "easeInOut",
            }}
            className="w-[2px] rounded-full bg-[#1DB954]"
          />
        ))}
      </span>

      <span className="text-[11px] font-medium text-[#E5E5E5] transition-colors group-hover:text-white">
        {current.label}
      </span>
      <span className="hidden rounded-full bg-white/[0.06] px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-wider text-[#8E8E8E] sm:inline-block">
        {current.tag}
      </span>
    </button>
  );
}
