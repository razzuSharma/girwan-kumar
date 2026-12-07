import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Page Not Found",
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <main className="min-h-screen flex items-center justify-center px-4 bg-background">
      <div className="max-w-lg text-center">
        <svg className="mx-auto mb-8 h-20 w-full max-w-sm text-primary" viewBox="0 0 400 80" fill="none" aria-hidden="true">
          <path
            d="M0 40 H140 L155 40 L165 15 L180 65 L195 5 L210 55 L220 40 H400"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <span className="badge-capsule mb-4">Error 404</span>
        <h1 className="mt-4 text-3xl md:text-4xl font-bold text-foreground">This page can&apos;t be found</h1>
        <p className="mt-4 text-foreground-muted">
          The page you&apos;re looking for may have moved. Let&apos;s get you back to care.
        </p>
        <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
          <Link href="/" className="btn-pill btn-pill-primary px-8 py-3">
            Back to Home
          </Link>
          <Link href="/#contact" className="btn-pill btn-pill-outline px-8 py-3">
            Book Appointment
          </Link>
        </div>
      </div>
    </main>
  );
}
