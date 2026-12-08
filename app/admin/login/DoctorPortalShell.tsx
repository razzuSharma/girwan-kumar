import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ShieldCheck, Stethoscope } from "lucide-react";
import ThemeToggle from "@/app/components/ThemeToggle";
import { site } from "@/lib/site";

// Shared split-screen layout for the doctor's login, forgot-password and reset-password pages.
export default function DoctorPortalShell({
  eyebrow,
  title,
  subtitle,
  children,
}: {
  eyebrow: string;
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-background lg:grid lg:grid-cols-[1.05fr_1fr]">
      {/* Doctor-themed side panel */}
      <aside className="doctor-panel relative hidden overflow-hidden text-white lg:flex lg:flex-col lg:justify-between lg:p-12">
        <div className="doctor-grid pointer-events-none absolute inset-0" aria-hidden="true" />

        <div className="relative z-10 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/15 ring-1 ring-white/25 backdrop-blur">
            <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
              <path d="M12 5v14M5 12h14" />
            </svg>
          </div>
          <div>
            <p className="text-lg font-bold leading-none">{site.shortName}</p>
            <p className="mt-1 text-[11px] font-semibold uppercase tracking-[0.25em] text-white/70">Doctor Portal</p>
          </div>
        </div>

        <div className="relative z-10 grid grid-cols-[1fr_auto] items-end gap-6">
          <div className="space-y-6 pb-6">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.25em] ring-1 ring-white/25">
              <Stethoscope className="h-3.5 w-3.5" aria-hidden="true" />
              Clinical Dashboard
            </span>
            <h2 className="max-w-md text-4xl font-bold leading-tight xl:text-5xl">
              Your practice, <span className="italic text-white/85">at a glance.</span>
            </h2>
            <ul className="space-y-3 text-sm text-white/85">
              {[
                "Review patient appointment requests",
                "Publish health articles for your patients",
                "Keep your public doctor profile up to date",
              ].map((item) => (
                <li key={item} className="flex items-center gap-3">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white/20">
                    <svg className="h-3 w-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.5" aria-hidden="true">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  </span>
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <div className="relative hidden h-[360px] w-[250px] overflow-hidden rounded-t-[2.5rem] ring-1 ring-white/25 xl:block">
            <Image src={site.image} alt="" fill sizes="250px" className="object-cover object-top" />
          </div>
        </div>

        {/* Animated heartbeat line */}
        <svg className="relative z-10 h-16 w-full" viewBox="0 0 600 60" fill="none" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 30 H220 L240 30 L252 8 L268 52 L284 2 L298 44 L310 30 H600" stroke="rgba(255,255,255,0.25)" strokeWidth="2" />
          <path className="doctor-ecg" d="M0 30 H220 L240 30 L252 8 L268 52 L284 2 L298 44 L310 30 H600" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </aside>

      {/* Form side */}
      <main className="relative flex min-h-screen flex-col px-5 py-6 sm:px-10">
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full px-3 py-2 text-sm font-medium text-foreground-muted transition-colors hover:bg-primary/5 hover:text-primary"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to website
          </Link>
          <ThemeToggle />
        </div>

        <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-10">
          {/* Compact brand for mobile, where the side panel is hidden */}
          <div className="doctor-panel mb-8 flex items-center gap-4 rounded-3xl p-5 text-white lg:hidden">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15 ring-1 ring-white/25">
              <Stethoscope className="h-6 w-6" aria-hidden="true" />
            </div>
            <div>
              <p className="font-bold leading-none">{site.shortName}</p>
              <p className="mt-1 text-[11px] font-semibold uppercase tracking-[0.25em] text-white/75">Doctor Portal</p>
            </div>
          </div>

          <span className="badge-capsule w-fit">{eyebrow}</span>
          <h1 className="mt-4 text-3xl font-bold text-foreground sm:text-4xl">{title}</h1>
          <p className="mt-2 text-foreground-muted">{subtitle}</p>

          <div className="mt-8">{children}</div>

          <p className="mt-10 flex items-center justify-center gap-2 text-xs text-foreground-subtle">
            <ShieldCheck className="h-4 w-4 text-primary" aria-hidden="true" />
            Secure, encrypted sign-in · Authorised medical staff only
          </p>
        </div>
      </main>
    </div>
  );
}
