import type { Metadata } from "next";
import DoctorPortalShell from "../login/DoctorPortalShell";
import ForgotPasswordForm from "./ForgotPasswordForm";

export const metadata: Metadata = {
  title: "Reset Password",
  robots: { index: false, follow: false },
};

export default function ForgotPasswordPage() {
  return (
    <DoctorPortalShell
      eyebrow="Account Recovery"
      title="Forgot your password?"
      subtitle="Enter your email and we'll send you a secure link to set a new one."
    >
      <ForgotPasswordForm />
    </DoctorPortalShell>
  );
}
