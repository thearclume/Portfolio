import React, { useState } from "react";
import { ArrowRight, Lock, Mail, User } from "lucide-react";
import { ArclumeMark } from "./ArclumeMark";

interface AuthFormCardProps {
  onAuthenticate: (name: string, email: string) => void;
  title?: string;
  subtitle?: string;
  submitLabel?: string;
  compact?: boolean;
}

export function AuthFormCard({
  onAuthenticate,
  title = "Enter ARCLUME Direct Chat",
  subtitle = "Sign in with your name and email to unlock your personal messaging thread with Manutej inside the site.",
  submitLabel = "Enter & Start Texting",
  compact = false,
}: AuthFormCardProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [errors, setErrors] = useState<{ name?: string; email?: string }>({});

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: { name?: string; email?: string } = {};

    if (!name.trim() || name.trim().length < 2) {
      nextErrors.name = "Please enter your name (at least 2 characters).";
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = "Please enter a valid email address.";
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    onAuthenticate(name, email);
  };

  return (
    <div
      className={`rounded-2xl border border-white/[0.08] bg-[#161616] ${
        compact ? "p-5 sm:p-6" : "p-6 sm:p-8"
      }`}
    >
      <div className="flex items-center gap-3">
        <ArclumeMark className="h-8 w-8 shrink-0 text-white" />
        <div>
          <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#1DB954]">
            Visitor Access
          </span>
          <h2 className="text-lg font-semibold tracking-tight text-white sm:text-xl">
            {title}
          </h2>
        </div>
      </div>

      <p className="mt-3 text-sm leading-relaxed text-[#A7A7A7]">{subtitle}</p>

      <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
        <div>
          <label
            htmlFor="auth-visitor-name"
            className="block text-xs font-medium text-[#D4D4D4]"
          >
            Your Name
          </label>
          <div className="relative mt-1.5">
            <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6E6E6E]" />
            <input
              id="auth-visitor-name"
              type="text"
              autoComplete="name"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (errors.name) setErrors((p) => ({ ...p, name: undefined }));
              }}
              placeholder="e.g. Alex Chen"
              className="w-full rounded-xl border border-white/[0.08] bg-[#121212] py-2.5 pl-10 pr-3.5 text-sm text-white placeholder-[#5E5E5E] transition-colors focus:border-[#1DB954]/60 focus:outline-none"
            />
          </div>
          {errors.name && (
            <p className="mt-1.5 text-xs text-red-400">{errors.name}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="auth-visitor-email"
            className="block text-xs font-medium text-[#D4D4D4]"
          >
            Email Address
          </label>
          <div className="relative mt-1.5">
            <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6E6E6E]" />
            <input
              id="auth-visitor-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (errors.email) setErrors((p) => ({ ...p, email: undefined }));
              }}
              placeholder="you@example.com"
              className="w-full rounded-xl border border-white/[0.08] bg-[#121212] py-2.5 pl-10 pr-3.5 text-sm text-white placeholder-[#5E5E5E] transition-colors focus:border-[#1DB954]/60 focus:outline-none"
            />
          </div>
          {errors.email && (
            <p className="mt-1.5 text-xs text-red-400">{errors.email}</p>
          )}
        </div>

        <button
          type="submit"
          className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-white px-4 py-2.5 text-xs font-semibold text-[#121212] transition-colors hover:bg-[#1DB954] hover:text-black sm:text-sm"
        >
          <span>{submitLabel}</span>
          <ArrowRight className="h-4 w-4" />
        </button>

        <div className="flex items-center justify-center gap-1.5 pt-1 text-[11px] text-[#6E6E6E]">
          <Lock className="h-3 w-3" />
          <span>No password required · Saved locally to your browser session</span>
        </div>
      </form>
    </div>
  );
}
