import type { Metadata } from "next";
import { redirect } from "next/navigation";
import LoginForm from "./LoginForm";
import DoctorPortalShell from "./DoctorPortalShell";
import { getOptionalUser } from "@/lib/supabase/auth";

export const metadata: Metadata = {
  title: "Doctor Login",
  robots: { index: false, follow: false },
};

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ reset?: string }>;
}) {
  const { user } = await getOptionalUser();

  if (user) {
    redirect("/admin");
  }

  const { reset } = await searchParams;

  return (
    <DoctorPortalShell
      eyebrow="Doctor Login"
      title="Welcome back, Doctor"
      subtitle="Sign in to manage appointments, articles and your profile."
    >
      {reset === "success" && (
        <div role="status" className="mb-5 rounded-2xl border border-primary/25 bg-primary/10 px-4 py-3 text-sm font-medium text-primary">
          Your password has been updated. Please sign in with your new password.
        </div>
      )}
      <LoginForm />
    </DoctorPortalShell>
  );
}
