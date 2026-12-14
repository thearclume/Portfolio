import React, { useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, CheckCircle2, Mail, MessageCircle, RotateCcw, Send } from "lucide-react";
import { PROFILE } from "../data/profile";
import { useAuth } from "../context/AuthContext";
import { SocialLinks } from "../components/SocialLinks";
import { PageTransition } from "../components/PageTransition";

interface FormErrors {
  name?: string;
  email?: string;
  message?: string;
}

export function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submittedPayload, setSubmittedPayload] = useState<{
    name: string;
    email: string;
    message: string;
  } | null>(null);
  const shouldReduceMotion = useReducedMotion();
  const { user, openAuthModal } = useAuth();

  const validate = (): FormErrors => {
    const next: FormErrors = {};
    if (!name.trim() || name.trim().length < 2) {
      next.name = "Please enter your name (at least 2 characters).";
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      next.email = "Please enter a valid email address.";
    }
    if (!message.trim() || message.trim().length < 10) {
      next.message = "Please share a short message (at least 10 characters).";
    }
    return next;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validationErrors = validate();
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    setSubmitting(true);
    setTimeout(() => {
      setSubmitting(false);
      setSubmittedPayload({
        name: name.trim(),
        email: email.trim(),
        message: message.trim(),
      });
    }, 450);
  };

  const handleReset = () => {
    setSubmittedPayload(null);
    setName("");
    setEmail("");
    setMessage("");
    setErrors({});
  };

  const mailtoHref = submittedPayload
    ? `mailto:${PROFILE.email}?subject=${encodeURIComponent(
        `ARCLUME — Message from ${submittedPayload.name}`
      )}&body=${encodeURIComponent(
        `From: ${submittedPayload.name} (${submittedPayload.email})\n\n${submittedPayload.message}`
      )}`
    : `mailto:${PROFILE.email}`;

  return (
    <PageTransition>
      <div className="space-y-12">
        {/* Header */}
        <header className="space-y-3">
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#1DB954]">
            Contact
          </p>
          <h1 className="text-3xl font-semibold tracking-[-0.025em] text-white sm:text-4xl">
            Something on your mind?
          </h1>
          <p className="max-w-2xl text-sm text-[#A7A7A7] sm:text-base">
            Have an idea, a question, or something interesting to discuss? Let&apos;s
            connect.
          </p>
        </header>

        {/* In-web Direct Chat Invitation */}
        <section className="max-w-2xl">
          <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[#1DB954]/25 bg-[#161616] p-5 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#1DB954]/15 text-[#1DB954]">
                <MessageCircle className="h-4 w-4" />
              </div>
              <div>
                <p className="text-sm font-medium text-white">
                  {user
                    ? `Signed in as ${user.name}`
                    : "Prefer texting inside ARCLUME?"}
                </p>
                <p className="mt-0.5 text-xs text-[#A7A7A7]">
                  {user
                    ? "Open your personal messaging thread to text Manutej directly."
                    : "Enter your name and email to unlock your personal chat thread inside the site."}
                </p>
              </div>
            </div>
            {user ? (
              <Link
                to="/messages"
                className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-white px-4 py-2 text-xs font-semibold text-[#121212] transition-colors hover:bg-[#1DB954] hover:text-black"
              >
                Open Direct Chat
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            ) : (
              <button
                type="button"
                onClick={openAuthModal}
                className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-white px-4 py-2 text-xs font-semibold text-[#121212] transition-colors hover:bg-[#1DB954] hover:text-black"
              >
                Sign in &amp; Text Me
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </section>

        {/* Conversational Form Card */}
        <section className="max-w-2xl">
          <AnimatePresence mode="wait">
            {submittedPayload ? (
              <motion.div
                key="submitted"
                initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: shouldReduceMotion ? 0 : 0.25 }}
                className="space-y-5 rounded-2xl border border-[#1DB954]/30 bg-[#181818] p-6 sm:p-8"
              >
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#1DB954]" />
                  <div>
                    <h2 className="text-lg font-semibold text-white">
                      Message prepared for Manutej
                    </h2>
                    <p className="mt-1 text-sm text-[#A7A7A7]">
                      Thanks, {submittedPayload.name}. Since this portfolio runs
                      without an external form server, you can send it directly
                      via your email client or reach out at{" "}
                      <span className="text-white">{PROFILE.email}</span>.
                    </p>
                  </div>
                </div>

                <div className="space-y-2 rounded-xl border border-white/[0.06] bg-[#121212] p-4 text-xs text-[#CCCCCC]">
                  <p>
                    <span className="text-[#7C7C7C]">From:</span>{" "}
                    {submittedPayload.name} ({submittedPayload.email})
                  </p>
                  <p className="whitespace-pre-wrap leading-relaxed text-[#E5E5E5]">
                    {submittedPayload.message}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <a
                    href={mailtoHref}
                    className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-xs font-semibold text-[#121212] transition-colors hover:bg-[#1DB954] hover:text-black"
                  >
                    <Mail className="h-3.5 w-3.5" />
                    Send via Email App
                  </a>
                  <button
                    type="button"
                    onClick={handleReset}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-white/[0.08] bg-[#121212] px-4 py-2.5 text-xs font-medium text-[#A7A7A7] transition-colors hover:text-white"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Write another note
                  </button>
                </div>
              </motion.div>
            ) : (
              <motion.form
                key="form"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onSubmit={handleSubmit}
                noValidate
                className="space-y-5 rounded-2xl border border-white/[0.07] bg-[#181818] p-6 sm:p-8"
              >
                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="block text-xs font-medium text-[#D4D4D4]"
                    >
                      Name
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      value={name}
                      onChange={(e) => {
                        setName(e.target.value);
                        if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
                      }}
                      placeholder="Your name"
                      className="mt-2 w-full rounded-xl border border-white/[0.08] bg-[#121212] px-3.5 py-2.5 text-sm text-white placeholder-[#5E5E5E] transition-colors focus:border-[#1DB954]/60 focus:outline-none"
                    />
                    {errors.name && (
                      <p className="mt-1.5 text-xs text-red-400">{errors.name}</p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block text-xs font-medium text-[#D4D4D4]"
                    >
                      Email
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (errors.email)
                          setErrors((prev) => ({ ...prev, email: undefined }));
                      }}
                      placeholder="you@example.com"
                      className="mt-2 w-full rounded-xl border border-white/[0.08] bg-[#121212] px-3.5 py-2.5 text-sm text-white placeholder-[#5E5E5E] transition-colors focus:border-[#1DB954]/60 focus:outline-none"
                    />
                    {errors.email && (
                      <p className="mt-1.5 text-xs text-red-400">{errors.email}</p>
                    )}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="block text-xs font-medium text-[#D4D4D4]"
                  >
                    Message
                  </label>
                  <textarea
                    id="contact-message"
                    rows={5}
                    value={message}
                    onChange={(e) => {
                      setMessage(e.target.value);
                      if (errors.message)
                        setErrors((prev) => ({ ...prev, message: undefined }));
                    }}
                    placeholder="What are you thinking about or building?"
                    className="mt-2 w-full resize-y rounded-xl border border-white/[0.08] bg-[#121212] px-3.5 py-3 text-sm text-white placeholder-[#5E5E5E] transition-colors focus:border-[#1DB954]/60 focus:outline-none"
                  />
                  {errors.message && (
                    <p className="mt-1.5 text-xs text-red-400">{errors.message}</p>
                  )}
                </div>

                <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center sm:justify-between">
                  <span className="text-xs text-[#7C7C7C]">
                    Direct email:{" "}
                    <a
                      href={`mailto:${PROFILE.email}`}
                      className="text-[#A7A7A7] underline underline-offset-4 hover:text-white"
                    >
                      {PROFILE.email}
                    </a>
                  </span>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-5 py-2.5 text-xs font-semibold text-[#121212] transition-all hover:bg-[#1DB954] hover:text-black disabled:opacity-60"
                  >
                    <Send className="h-3.5 w-3.5" />
                    {submitting ? "Preparing..." : "Send Message"}
                  </button>
                </div>
              </motion.form>
            )}
          </AnimatePresence>
        </section>

        {/* Minimalist Social Connections */}
        <section className="space-y-4">
          <h2 className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#7C7C7C]">
            Elsewhere
          </h2>
          <SocialLinks />
        </section>
      </div>
    </PageTransition>
  );
}
