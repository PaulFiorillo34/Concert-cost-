"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion, useReducedMotion } from "motion/react";
import { AlertCircle, CheckCircle2, Music, Sparkles } from "lucide-react";
import { ThemeSelector } from "@/components/ThemeSelector";
import { friendlyAuthError } from "@/lib/auth-messages";
import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const router = useRouter();
  const reduceMotion = useReducedMotion();
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setMessage(null);

    const supabase = createClient();

    if (mode === "signup") {
      const { error: signUpError } = await supabase.auth.signUp({
        email,
        password,
      });
      setLoading(false);
      if (signUpError) {
        setError(friendlyAuthError(signUpError.message));
        return;
      }
      setMessage(
        "Account created! If email confirmation is turned on, check your inbox. Otherwise you can log in now.",
      );
      setMode("login");
      return;
    }

    const { error: signInError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    setLoading(false);
    if (signInError) {
      setError(friendlyAuthError(signInError.message));
      return;
    }
    router.push("/dashboard");
    router.refresh();
  }

  return (
    <div className="hero-gradient relative min-h-screen">
      <div className="absolute right-4 top-4 z-10 sm:right-8 sm:top-8">
        <ThemeSelector className="max-w-[10rem]" />
      </div>

      <div className="hero min-h-screen">
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="hero-content w-full max-w-lg flex-col px-4 py-10"
        >
          <div className="mb-6 text-center">
            <div className="mb-4 inline-flex items-center justify-center rounded-2xl bg-primary/15 p-4">
              <Music className="h-10 w-10 text-primary" aria-hidden />
            </div>
            <h1
              className="text-3xl font-extrabold tracking-tight sm:text-5xl"
              style={{ fontFamily: "var(--font-display), system-ui, sans-serif" }}
            >
              Concert Cost Tracker
            </h1>
            <p className="text-body mt-3 flex items-center justify-center gap-2 text-base-content/70">
              <Sparkles className="h-4 w-4 text-secondary" aria-hidden />
              Remember the music. Know what it really cost.
            </p>
          </div>

          <div className="app-card card w-full bg-base-100/95 shadow-2xl backdrop-blur">
            <div className="card-body">
              <div className="tabs tabs-boxed mb-2">
                <button
                  type="button"
                  className={`tab flex-1 ${mode === "login" ? "tab-active" : ""}`}
                  onClick={() => {
                    setMode("login");
                    setError(null);
                    setMessage(null);
                  }}
                >
                  Log in
                </button>
                <button
                  type="button"
                  className={`tab flex-1 ${mode === "signup" ? "tab-active" : ""}`}
                  onClick={() => {
                    setMode("signup");
                    setError(null);
                    setMessage(null);
                  }}
                >
                  Sign up
                </button>
              </div>

              <h2 className="text-section-title">
                {mode === "login"
                  ? "Welcome back!"
                  : "Create your free account"}
              </h2>
              <p className="text-muted">
                {mode === "login"
                  ? "Enter your email and password to continue."
                  : "Pick an email and password you will remember."}
              </p>

              <form className="mt-4 space-y-4" onSubmit={handleSubmit}>
                <div className="form-row">
                  <label htmlFor="email" className="text-sm font-medium">
                    Email
                  </label>
                  <input
                    id="email"
                    type="email"
                    className="input input-bordered input-md w-full focus-ring"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    autoComplete="email"
                    disabled={loading}
                  />
                </div>
                <div className="form-row">
                  <label htmlFor="password" className="text-sm font-medium">
                    Password
                  </label>
                  <input
                    id="password"
                    type="password"
                    className="input input-bordered input-md w-full focus-ring"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    minLength={6}
                    disabled={loading}
                    autoComplete={
                      mode === "login" ? "current-password" : "new-password"
                    }
                  />
                </div>
                <p className="text-muted sm:col-start-2">
                  Password must be at least 6 characters.
                </p>

                {error && (
                  <div role="alert" className="alert alert-error text-sm">
                    <AlertCircle className="h-5 w-5 shrink-0" aria-hidden />
                    <span>{error}</span>
                  </div>
                )}
                {message && (
                  <div role="status" className="alert alert-success text-sm">
                    <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden />
                    <span>{message}</span>
                  </div>
                )}

                <button
                  type="submit"
                  className={`btn btn-primary w-full focus-ring ${loading ? "loading" : ""}`}
                  disabled={loading}
                >
                  {loading
                    ? "Please wait…"
                    : mode === "login"
                      ? "Log in"
                      : "Sign up"}
                </button>
              </form>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
