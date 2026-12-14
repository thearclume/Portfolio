import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "../context/ThemeContext";

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  const shouldReduceMotion = useReducedMotion();
  const isLight = theme === "light";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isLight ? "Switch to dark theme" : "Switch to light theme"}
      title={isLight ? "Switch to dark theme" : "Switch to light theme"}
      className="flex h-8 w-8 items-center justify-center rounded-full border border-white/[0.08] bg-[#161616]/80 text-[#A7A7A7] backdrop-blur-xl transition-colors hover:border-[#1DB954]/40 hover:text-white"
    >
      <AnimatePresence mode="wait" initial={false}>
        {isLight ? (
          <motion.span
            key="moon"
            initial={{ opacity: 0, rotate: shouldReduceMotion ? 0 : -45, scale: 0.8 }}
            animate={{ opacity: 1, rotate: 0, scale: 1 }}
            exit={{ opacity: 0, rotate: shouldReduceMotion ? 0 : 45, scale: 0.8 }}
            transition={{ duration: shouldReduceMotion ? 0 : 0.16 }}
            className="flex items-center justify-center"
          >
            <Moon className="h-3.5 w-3.5 text-[#1DB954]" />
          </motion.span>
        ) : (
          <motion.span
            key="sun"
            initial={{ opacity: 0, rotate: shouldReduceMotion ? 0 : 45, scale: 0.8 }}
            animate={{ opacity: 1, rotate: 0, scale: 1 }}
            exit={{ opacity: 0, rotate: shouldReduceMotion ? 0 : -45, scale: 0.8 }}
            transition={{ duration: shouldReduceMotion ? 0 : 0.16 }}
            className="flex items-center justify-center"
          >
            <Sun className="h-3.5 w-3.5 text-[#1DB954]" />
          </motion.span>
        )}
      </AnimatePresence>
    </button>
  );
}
