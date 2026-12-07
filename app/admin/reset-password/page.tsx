import type { Metadata } from "next";
import DoctorPortalShell from "../login/DoctorPortalShell";
import ResetPasswordForm from "./ResetPasswordForm";

export const metadata: Metadata = {
  title: "Set New Password",
  robots: { index: false, follow: false },
};

export default function ResetPasswordPage() {
  return (
    <DoctorPortalShell
      eyebrow="Account Recovery"
      title="Set a new password"
      subtitle="Choose a strong password you haven't used before."
    >
      <ResetPasswordForm />
    </DoctorPortalShell>
  );
}
