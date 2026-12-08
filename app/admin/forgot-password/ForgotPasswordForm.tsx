"use client";

import { useState } from "react";
import Link from "next/link";
import { Mail } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export default function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (isSending) return;
    setIsSending(true);
    setError("");

    try {
      const supabase = createClient();
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: `${window.location.origin}/admin/reset-password`,
      });
      if (resetError && resetError.status === 429) {
        setError("Too many requests. Please wait a minute and try again.");
        return;
      }
      // Always show the same message so the form never reveals which emails have accounts.
      setSent(true);
    } catch {
      setError("Unable to reach the server. Please check your connection and try again.");
    } finally {
      setIsSending(false);
    }
  };

  if (sent) {
    return (
      <div className="space-y-6">
        <div role="status" className="rounded-2xl border border-primary/25 bg-primary/10 p-5 text-sm text-foreground">
          If an account exists for <strong>{email.trim()}</strong>, a password reset link is on its way.
          Open it on this device to choose a new password.
        </div>
        <Link href="/admin/login" className="btn-pill btn-pill-outline w-full py-3.5">
          Back to Sign In
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div>
        <label htmlFor="email" className="mb-1.5 block text-xs font-bold uppercase tracking-widest text-foreground-muted">
          Email
        </label>
        <div className="relative">
          <Mail className="pointer-events-none absolute left-5 top-1/2 h-4 w-4 -translate-y-1/2 text-foreground-subtle" aria-hidden="true" />
          <input
            id="email"
            type="email"
            required
            autoComplete="email"
            autoFocus
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="input-clinical !pl-12"
            placeholder="doctor@example.com"
          />
        </div>
      </div>

      {error && (
        <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300">
          {error}
        </div>
      )}

      <button type="submit" disabled={isSending} className="btn-pill btn-pill-primary w-full py-4 disabled:opacity-60">
        {isSending ? "Sending link..." : "Send Reset Link"}
      </button>
      <p className="text-center text-sm text-foreground-muted">
        Remembered it?{" "}
        <Link href="/admin/login" className="font-semibold text-primary hover:underline">
          Sign in
        </Link>
      </p>
    </form>
  );
}
