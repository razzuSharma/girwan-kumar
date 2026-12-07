"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LockKeyhole } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type Status = "checking" | "ready" | "invalid";

export default function ResetPasswordForm() {
  const router = useRouter();
  const supabase = useMemo(() => createClient(), []);
  const [status, setStatus] = useState<Status>("checking");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    // The reset link signs the doctor in with a short-lived recovery session.
    // The Supabase client finishes exchanging the link's code while initialising.
    const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
      if (!active) return;
      if (event === "PASSWORD_RECOVERY" || (session && event === "SIGNED_IN")) setStatus("ready");
    });

    supabase.auth.getSession().then(({ data }) => {
      if (!active) return;
      setStatus((current) => (current === "ready" ? current : data.session ? "ready" : "invalid"));
    });

    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, [supabase]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError("");

    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }

    setIsSaving(true);
    const { error: updateError } = await supabase.auth.updateUser({ password });
    if (updateError) {
      setError(updateError.message);
      setIsSaving(false);
      return;
    }

    await supabase.auth.signOut();
    router.replace("/admin/login?reset=success");
    router.refresh();
  };

  if (status === "checking") {
    return <p className="text-sm text-foreground-muted">Verifying your reset link...</p>;
  }

  if (status === "invalid") {
    return (
      <div className="space-y-6">
        <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300">
          This reset link is invalid or has expired. Please request a new one.
        </div>
        <Link href="/admin/forgot-password" className="btn-pill btn-pill-primary w-full py-3.5">
          Request a new link
        </Link>
      </div>
    );
  }

  const fieldClass = "input-clinical !pl-12";

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {[
        { id: "password", label: "New Password", value: password, set: setPassword, auto: "new-password" },
        { id: "confirm", label: "Confirm Password", value: confirm, set: setConfirm, auto: "new-password" },
      ].map((f) => (
        <div key={f.id}>
          <label htmlFor={f.id} className="mb-1.5 block text-xs font-bold uppercase tracking-widest text-foreground-muted">
            {f.label}
          </label>
          <div className="relative">
            <LockKeyhole className="pointer-events-none absolute left-5 top-1/2 h-4 w-4 -translate-y-1/2 text-foreground-subtle" aria-hidden="true" />
            <input
              id={f.id}
              type="password"
              required
              minLength={8}
              autoComplete={f.auto}
              value={f.value}
              onChange={(e) => f.set(e.target.value)}
              className={fieldClass}
              placeholder="At least 8 characters"
            />
          </div>
        </div>
      ))}

      {error && (
        <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300">
          {error}
        </div>
      )}

      <button type="submit" disabled={isSaving} className="btn-pill btn-pill-primary w-full py-4 disabled:opacity-60">
        {isSaving ? "Saving..." : "Update Password"}
      </button>
    </form>
  );
}
