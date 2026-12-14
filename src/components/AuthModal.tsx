import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { X } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { AuthFormCard } from "./AuthFormCard";

export function AuthModal() {
  const { authModalOpen, closeAuthModal, signIn } = useAuth();
  const navigate = useNavigate();
  const shouldReduceMotion = useReducedMotion();

  const handleAuthenticate = (name: string, email: string) => {
    signIn(name, email);
    navigate("/messages");
  };

  return (
    <AnimatePresence>
      {authModalOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeAuthModal}
            className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, scale: shouldReduceMotion ? 1 : 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: shouldReduceMotion ? 1 : 0.97, y: 8 }}
            transition={{ duration: shouldReduceMotion ? 0 : 0.2 }}
            role="dialog"
            aria-modal="true"
            aria-label="Sign in to message Manutej"
            className="fixed inset-x-4 top-1/2 z-50 mx-auto max-w-md -translate-y-1/2"
          >
            <div className="relative">
              <button
                type="button"
                onClick={closeAuthModal}
                aria-label="Close sign in dialog"
                className="absolute right-4 top-4 z-10 rounded-lg p-1.5 text-[#7C7C7C] transition-colors hover:bg-white/[0.08] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
              <AuthFormCard onAuthenticate={handleAuthenticate} compact />
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
