"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { APPOINTMENT_REASONS } from "@/lib/types/appointments";
import { telHref, type DoctorContent } from "@/lib/doctor-content";

const emptyForm = { name: "", email: "", phone: "", date: "", reason: "", message: "", consent: false };

// Today in Nepal time as YYYY-MM-DD, for the date picker's minimum.
function todayInNepal() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kathmandu" }).format(new Date());
}

export default function Contact({ content }: { content: DoctorContent }) {
  const sectionRef = useRef<HTMLElement>(null);
  const [formState, setFormState] = useState(emptyForm);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState("");
  const [fieldError, setFieldError] = useState("");
  const successTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  // Same value on server and client except right at midnight; the date input
  // suppresses that one-attribute hydration warning.
  const minDate = todayInNepal();

  useEffect(() => {
    return () => {
      if (successTimer.current) clearTimeout(successTimer.current);
    };
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("animate-in");
          }
        });
      },
      { threshold: 0.1 }
    );

    const elements = sectionRef.current?.querySelectorAll(".fade-up");
    elements?.forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name } = e.target;
    const value =
      e.target instanceof HTMLInputElement && e.target.type === "checkbox" ? e.target.checked : e.target.value;
    setFormState((prev) => ({ ...prev, [name]: value }));
    if (fieldError === name) {
      setFieldError("");
      setError("");
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSubmitting) return;

    setIsSubmitting(true);
    setIsSuccess(false);
    setError("");
    setFieldError("");

    const honeypot = (e.currentTarget.elements.namedItem("website") as HTMLInputElement | null)?.value ?? "";

    try {
      const response = await fetch("/api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formState.name,
          email: formState.email,
          phone: formState.phone,
          preferredDate: formState.date || "",
          reason: formState.reason,
          message: formState.message,
          consent: formState.consent,
          website: honeypot,
        }),
      });

      if (!response.ok) {
        const data = (await response.json().catch(() => null)) as { error?: string; field?: string } | null;
        if (data?.field) setFieldError(data.field);
        throw new Error(data?.error || "We couldn't submit your request right now. Please try again.");
      }

      setIsSuccess(true);
      setFormState(emptyForm);
      if (successTimer.current) clearTimeout(successTimer.current);
      successTimer.current = setTimeout(() => setIsSuccess(false), 8000);
    } catch (err) {
      const isNetwork = err instanceof TypeError;
      setError(
        isNetwork
          ? "Network error. Please check your connection and try again."
          : err instanceof Error
            ? err.message
            : "Something went wrong. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const labelClass = "mb-1.5 block text-xs font-bold text-foreground-muted tracking-widest uppercase";
  const inputClass = (field: string) =>
    `input-clinical ${fieldError === field ? "!border-red-500 focus:!ring-red-500/30" : ""}`;
  const fieldProps = (field: string) => ({
    id: `appt-${field}`,
    name: field,
    onChange: handleChange,
    className: inputClass(field),
    "aria-invalid": fieldError === field || undefined,
    "aria-describedby": fieldError === field ? "appt-error" : undefined,
  });

  return (
    <section
      id="contact"
      ref={sectionRef}
      className="py-24 relative overflow-hidden"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-20 items-center">
          {/* Form Side */}
          <div className="fade-up opacity-0 translate-y-4 transition-all duration-700 ease-out">
            <div className="mb-8">
              <span className="badge-capsule mb-4">Appointments</span>
              <h2 className="text-3xl md:text-5xl font-bold text-foreground mb-6">
                Schedule Your <span className="text-primary">Medical Consultation</span>
              </h2>
              <p className="text-foreground-muted font-light text-lg">
                Fill out the form below to request an appointment. Our clinical staff
                will reach out to confirm your visit within 24 hours.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="relative space-y-6">
              <div aria-live="polite" role="status">
                {isSuccess && (
                  <div className="p-6 rounded-2xl bg-accent/10 border border-accent/20 text-accent font-bold flex items-center gap-3 animate-in slide-in-from-top-4">
                    <svg className="w-6 h-6 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" aria-hidden="true">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                    Request sent successfully! We&apos;ll contact you soon to confirm.
                  </div>
                )}
              </div>
              {error && (
                <div
                  id="appt-error"
                  role="alert"
                  className="p-6 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 font-semibold flex items-center gap-3 animate-in slide-in-from-top-4"
                >
                  <svg className="w-6 h-6 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" aria-hidden="true">
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                  {error}
                </div>
              )}

              {/* Honeypot field: hidden from people, catches spam bots. */}
              <div className="absolute -left-[9999px] h-px w-px overflow-hidden" aria-hidden="true">
                <label htmlFor="appt-website">Website</label>
                <input id="appt-website" type="text" name="website" tabIndex={-1} autoComplete="off" defaultValue="" />
              </div>

              <div className="grid sm:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="appt-name" className={labelClass}>
                    Full Name
                  </label>
                  <input
                    {...fieldProps("name")}
                    type="text"
                    required
                    maxLength={120}
                    autoComplete="name"
                    value={formState.name}
                    placeholder="Enter your name"
                  />
                </div>
                <div>
                  <label htmlFor="appt-email" className={labelClass}>
                    Email Address
                  </label>
                  <input
                    {...fieldProps("email")}
                    type="email"
                    required
                    maxLength={254}
                    autoComplete="email"
                    value={formState.email}
                    placeholder="name@example.com"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="appt-phone" className={labelClass}>
                    Phone Number
                  </label>
                  <input
                    {...fieldProps("phone")}
                    type="tel"
                    required
                    maxLength={30}
                    autoComplete="tel"
                    inputMode="tel"
                    value={formState.phone}
                    placeholder="+977 98XXXXXXXX"
                  />
                </div>
                <div>
                  <label htmlFor="appt-date" className={labelClass}>
                    Preferred Date
                  </label>
                  <input
                    {...fieldProps("date")}
                    type="date"
                    min={minDate}
                    suppressHydrationWarning
                    value={formState.date}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="appt-reason" className={labelClass}>
                  Reason for Visit
                </label>
                <select
                  {...fieldProps("reason")}
                  className={`${inputClass("reason")} appearance-none`}
                  required
                  value={formState.reason}
                >
                  <option value="">Select a service</option>
                  {APPOINTMENT_REASONS.map((r) => (
                    <option key={r.value} value={r.value}>
                      {r.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="appt-message" className={labelClass}>
                  Additional Details
                </label>
                <textarea
                  {...fieldProps("message")}
                  className={`${inputClass("message")} resize-none`}
                  value={formState.message}
                  rows={4}
                  maxLength={2000}
                  placeholder="Tell us about your symptoms or medical concerns..."
                />
                <p className="mt-1 text-right text-xs text-foreground-subtle">
                  {formState.message.length}/2000
                </p>
              </div>

              <div>
                <label htmlFor="appt-consent" className="flex cursor-pointer items-start gap-3 text-sm text-foreground-muted">
                  <input
                    id="appt-consent"
                    name="consent"
                    type="checkbox"
                    required
                    checked={formState.consent}
                    onChange={handleChange}
                    aria-invalid={fieldError === "consent" || undefined}
                    className={`mt-0.5 h-5 w-5 shrink-0 rounded accent-[var(--site-primary)] ${fieldError === "consent" ? "outline outline-2 outline-red-500" : ""}`}
                  />
                  <span>
                    I agree that my details, including any health information I&apos;ve shared, can be used to arrange my
                    appointment, as described in the{" "}
                    <Link href="/privacy" target="_blank" className="font-semibold text-primary hover:underline">
                      Privacy Policy
                    </Link>
                    .
                  </span>
                </label>
                <p className="mt-3 text-xs text-foreground-subtle">
                  Medical emergency? Don&apos;t wait for a reply. Call 102 or go to the nearest emergency department.
                </p>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                aria-busy={isSubmitting}
                className="btn-pill btn-pill-primary w-full py-5 text-lg shadow-xl disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {isSubmitting ? (
                  <span className="flex items-center justify-center gap-3">
                    <span className="w-5 h-5 border-[3px] border-white/30 border-t-white animate-spin rounded-full" aria-hidden="true" />
                    Sending...
                  </span>
                ) : (
                  "Submit Appointment Request"
                )}
              </button>
            </form>
          </div>

          {/* Info Side */}
          <div className="lg:pl-10 space-y-12">
            <div className="fade-up opacity-0 translate-y-4 transition-all duration-700 ease-out delay-200 p-10 rounded-[3rem] bg-gradient-to-br from-primary to-accent text-white shadow-2xl relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-8 opacity-10 scale-150 group-hover:scale-110 transition-transform duration-1000">
                <svg className="w-32 h-32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1">
                  <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
                </svg>
              </div>

              <h3 className="text-2xl font-bold mb-6">Patient Support</h3>
              <p className="text-white/80 font-light mb-8 leading-relaxed">
                Our professional medical team is here to assist you with any questions or concerns. Feel free to reach out via phone or email for direct assistance.
              </p>

              <div className="space-y-6">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-background-soft/20 flex items-center justify-center">
                    <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-widest text-white/50">Urgent Inquiries</p>
                    <a href={telHref(content.phone)} className="text-lg font-bold hover:underline">{content.phone}</a>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-background-soft/20 flex items-center justify-center">
                    <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" /><polyline points="22,6 12,13 2,6" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-widest text-white/50">Email Communication</p>
                    <a href={`mailto:${content.email}`} className="text-lg font-bold hover:underline break-all">{content.email}</a>
                  </div>
                </div>
              </div>
            </div>

            <div className="fade-up opacity-0 translate-y-4 transition-all duration-700 ease-out delay-400 p-8 rounded-[2rem] bg-background-soft border border-border shadow-sm">
              <h4 className="font-bold text-foreground mb-4">Patient Portal</h4>
              <p className="text-sm text-foreground-muted leading-relaxed font-light mb-6">
                We value your time. For the most efficient experience, please have your previous medical history ready if this is your first visit.
              </p>
              <div className="flex items-center gap-2 text-primary font-bold text-xs uppercase tracking-widest">
                <span className="w-1.5 h-1.5 rounded-full bg-primary" />
                Compassionate Healthcare
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
