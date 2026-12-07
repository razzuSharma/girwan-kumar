"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  ArrowDown,
  ArrowUp,
  Award,
  Camera,
  Check,
  Clock,
  ExternalLink,
  Home,
  Loader2,
  Plus,
  Trash2,
  UserRound,
  BookOpen,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import {
  contentFromProfile,
  DEFAULT_CONTENT,
  profileFromContent,
  type DoctorContent,
  type ProfileRow,
} from "@/lib/doctor-content";
import { cn } from "@/lib/utils";
import { Field, Notice, Panel, inputClass, refreshWebsite } from "../_ui";

type Tab = "basics" | "banner" | "about" | "credentials" | "clinic";

const TABS: { id: Tab; label: string; icon: typeof UserRound }[] = [
  { id: "basics", label: "Basic Info & Photo", icon: UserRound },
  { id: "banner", label: "Home Banner", icon: Home },
  { id: "about", label: "About Me", icon: BookOpen },
  { id: "credentials", label: "Qualifications", icon: Award },
  { id: "clinic", label: "Clinic Hours", icon: Clock },
];

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// ---------------------------------------------------------------------------
// Repeatable list editor (qualifications, timeline, hours...)
// ---------------------------------------------------------------------------

type ListField<T> = {
  key: keyof T & string;
  label: string;
  placeholder?: string;
  type?: "text" | "textarea" | "checkbox";
  className?: string;
};

function ListEditor<T extends Record<string, unknown>>({
  items,
  onChange,
  fields,
  blank,
  addLabel,
  itemLabel,
  minItems = 1,
}: {
  items: T[];
  onChange: (items: T[]) => void;
  fields: ListField<T>[];
  blank: T;
  addLabel: string;
  itemLabel: string;
  minItems?: number;
}) {
  const update = (index: number, key: string, value: unknown) =>
    onChange(items.map((item, i) => (i === index ? { ...item, [key]: value } : item)));
  const move = (index: number, dir: -1 | 1) => {
    const next = [...items];
    const [moved] = next.splice(index, 1);
    next.splice(index + dir, 0, moved);
    onChange(next);
  };

  return (
    <div className="space-y-3">
      {items.map((item, index) => (
        <div key={index} className="rounded-xl border border-border bg-background p-4">
          <div className="mb-3 flex items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              {itemLabel} {index + 1}
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => move(index, -1)}
                disabled={index === 0}
                className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground disabled:opacity-30"
                aria-label={`Move ${itemLabel.toLowerCase()} ${index + 1} up`}
                title="Move up"
              >
                <ArrowUp className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => move(index, 1)}
                disabled={index === items.length - 1}
                className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground disabled:opacity-30"
                aria-label={`Move ${itemLabel.toLowerCase()} ${index + 1} down`}
                title="Move down"
              >
                <ArrowDown className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => onChange(items.filter((_, i) => i !== index))}
                disabled={items.length <= minItems}
                className="rounded-lg p-1.5 text-red-600 hover:bg-red-500/10 disabled:opacity-30 dark:text-red-400"
                aria-label={`Remove ${itemLabel.toLowerCase()} ${index + 1}`}
                title={items.length <= minItems ? "At least one is needed" : "Remove"}
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-6">
            {fields.map((field) => {
              const id = `${itemLabel}-${index}-${field.key}`.replace(/\s+/g, "-").toLowerCase();
              const value = item[field.key];
              if (field.type === "checkbox") {
                return (
                  <label key={field.key} htmlFor={id} className={cn("flex items-center gap-2 self-end pb-2.5 text-sm", field.className)}>
                    <input
                      id={id}
                      type="checkbox"
                      checked={Boolean(value)}
                      onChange={(e) => update(index, field.key, e.target.checked)}
                      className="h-4 w-4 accent-[var(--site-primary)]"
                    />
                    {field.label}
                  </label>
                );
              }
              return (
                <div key={field.key} className={cn("sm:col-span-6", field.className)}>
                  <label htmlFor={id} className="mb-1 block text-xs font-medium text-muted-foreground">
                    {field.label}
                  </label>
                  {field.type === "textarea" ? (
                    <textarea
                      id={id}
                      rows={3}
                      value={String(value ?? "")}
                      placeholder={field.placeholder}
                      onChange={(e) => update(index, field.key, e.target.value)}
                      className={cn(inputClass, "resize-y")}
                    />
                  ) : (
                    <input
                      id={id}
                      type="text"
                      value={String(value ?? "")}
                      placeholder={field.placeholder}
                      onChange={(e) => update(index, field.key, e.target.value)}
                      className={inputClass}
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      ))}
      <button
        type="button"
        onClick={() => onChange([...items, { ...blank }])}
        className="flex w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed border-border py-3 text-sm font-semibold text-primary transition-colors hover:border-primary/40 hover:bg-primary/5"
      >
        <Plus className="h-4 w-4" />
        {addLabel}
      </button>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Main editor
// ---------------------------------------------------------------------------

export default function ProfileForm({
  profile,
  accountEmail,
  initialTab,
}: {
  profile: ProfileRow;
  accountEmail: string;
  initialTab: Tab;
}) {
  const router = useRouter();
  const supabase = useMemo(() => createClient(), []);
  // Pre-fill with exactly what the website currently shows.
  const initial = useMemo(() => contentFromProfile(profile), [profile]);
  const [content, setContent] = useState<DoctorContent>(initial);
  const [savedSnapshot, setSavedSnapshot] = useState(() => JSON.stringify(initial));
  const [tab, setTab] = useState<Tab>(initialTab);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState<{ tone: "success" | "error"; text: string } | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);
  const [photoMessage, setPhotoMessage] = useState<{ tone: "success" | "error"; text: string } | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);

  const isDirty = JSON.stringify(content) !== savedSnapshot;

  // Warn before leaving with unsaved changes.
  useEffect(() => {
    if (!isDirty) return;
    const handler = (e: BeforeUnloadEvent) => {
      e.preventDefault();
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [isDirty]);

  // Any edit clears old save/error messages and that field's error.
  const edit = (fieldKey: string, fn: (c: DoctorContent) => DoctorContent) => {
    setContent(fn);
    setMessage(null);
    if (errors[fieldKey]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[fieldKey];
        return next;
      });
    }
  };
  const set = <K extends keyof DoctorContent>(key: K, value: DoctorContent[K]) =>
    edit(key, (c) => ({ ...c, [key]: value }));
  const setIn = <S extends "hero" | "about" | "credentials" | "clinic", K extends keyof DoctorContent[S]>(
    section: S,
    key: K,
    value: DoctorContent[S][K]
  ) => edit(String(key), (c) => ({ ...c, [section]: { ...c[section], [key]: value } }));

  const tabsRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    tabsRef.current
      ?.querySelector<HTMLElement>('[aria-selected="true"]')
      ?.scrollIntoView({ block: "nearest", inline: "center" });
  }, [tab]);

  const switchTab = (next: Tab) => {
    setTab(next);
    const url = new URL(window.location.href);
    url.searchParams.set("tab", next);
    window.history.replaceState(null, "", url);
  };

  const validate = () => {
    const e: Record<string, string> = {};
    if (!content.fullName.trim()) e.fullName = "Please enter your name.";
    if (!content.phone.trim()) e.phone = "Please enter a phone number patients can call.";
    if (!content.email.trim() || !emailRegex.test(content.email.trim())) e.email = "Please enter a valid email address.";
    if (!content.hero.headline.trim()) e.headline = "Please enter a headline.";
    setErrors(e);
    if (Object.keys(e).length) {
      if (e.fullName || e.phone || e.email) switchTab("basics");
      else if (e.headline) switchTab("banner");
    }
    return Object.keys(e).length === 0;
  };

  const handleSave = async () => {
    if (isSaving) return;
    setMessage(null);
    if (!validate()) {
      setMessage({ tone: "error", text: "Please fix the highlighted fields, then save again." });
      return;
    }
    setIsSaving(true);
    const { error } = await supabase.from("profile").update(profileFromContent(content)).eq("id", profile.id);
    if (error) {
      setMessage({ tone: "error", text: `Could not save: ${error.message}` });
      setIsSaving(false);
      return;
    }
    await refreshWebsite();
    setSavedSnapshot(JSON.stringify(content));
    setMessage({ tone: "success", text: "Saved! Your website now shows these details." });
    setIsSaving(false);
    router.refresh();
  };

  const handleDiscard = () => {
    setContent(JSON.parse(savedSnapshot) as DoctorContent);
    setErrors({});
    setMessage(null);
  };

  const handlePhoto = async (file: File | undefined) => {
    setPhotoMessage(null);
    if (!file) return;
    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) {
      setPhotoMessage({ tone: "error", text: "Please choose a JPG, PNG or WebP image." });
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setPhotoMessage({ tone: "error", text: "That photo is too large. Please use one under 5 MB." });
      return;
    }
    setIsUploadingPhoto(true);
    const ext = file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg";
    // A new file name each time, so browsers don't keep showing the old photo.
    const path = `${profile.id}/photo-${Date.now()}.${ext}`;
    const { error: uploadError } = await supabase.storage
      .from("avatars")
      .upload(path, file, { upsert: true, contentType: file.type, cacheControl: "3600" });
    if (uploadError) {
      setPhotoMessage({ tone: "error", text: `Upload failed: ${uploadError.message}` });
      setIsUploadingPhoto(false);
      return;
    }
    const { data } = supabase.storage.from("avatars").getPublicUrl(path);
    const { error: updateError } = await supabase
      .from("profile")
      .update({ avatar_url: data.publicUrl, updated_at: new Date().toISOString() })
      .eq("id", profile.id);
    if (updateError) {
      setPhotoMessage({ tone: "error", text: `Could not save photo: ${updateError.message}` });
    } else {
      setContent((c) => ({ ...c, photoUrl: data.publicUrl }));
      setSavedSnapshot((s) => JSON.stringify({ ...(JSON.parse(s) as DoctorContent), photoUrl: data.publicUrl }));
      await refreshWebsite();
      setPhotoMessage({ tone: "success", text: "Photo updated on your website." });
    }
    setIsUploadingPhoto(false);
    if (fileInput.current) fileInput.current.value = "";
  };

  const usingDefaultPhoto = content.photoUrl === DEFAULT_CONTENT.photoUrl;

  return (
    <div className="space-y-6">
      {/* Tabs */}
      <div ref={tabsRef} role="tablist" aria-label="Website sections" className="flex gap-2 overflow-x-auto pb-1">
        {TABS.map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              role="tab"
              type="button"
              aria-selected={active}
              onClick={() => switchTab(t.id)}
              className={cn(
                "flex shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition-colors",
                active
                  ? "border-primary bg-primary text-primary-foreground shadow-sm"
                  : "border-border bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground"
              )}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* ---------------- BASICS ---------------- */}
      {tab === "basics" && (
        <div className="space-y-6">
          <Panel title="Your photo" where="Top of the home page">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
              <div className="relative h-28 w-24 shrink-0 overflow-hidden rounded-2xl border border-border bg-muted">
                <Image src={content.photoUrl} alt="Your current photo" fill sizes="96px" className="object-cover object-top" />
              </div>
              <div className="space-y-3">
                <p className="text-sm text-muted-foreground">
                  Use a clear, professional photo (JPG or PNG, under 5 MB). A portrait photo works best.
                  {usingDefaultPhoto && " You're currently using the original website photo."}
                </p>
                <input
                  ref={fileInput}
                  id="photo-upload"
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  className="sr-only"
                  onChange={(e) => handlePhoto(e.target.files?.[0])}
                />
                <label
                  htmlFor="photo-upload"
                  className={cn(
                    "inline-flex cursor-pointer items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground shadow-sm hover:bg-primary/90",
                    isUploadingPhoto && "pointer-events-none opacity-60"
                  )}
                >
                  {isUploadingPhoto ? <Loader2 className="h-4 w-4 animate-spin" /> : <Camera className="h-4 w-4" />}
                  {isUploadingPhoto ? "Uploading..." : "Choose a new photo"}
                </label>
                {photoMessage && <Notice tone={photoMessage.tone}>{photoMessage.text}</Notice>}
              </div>
            </div>
          </Panel>

          <Panel title="Name & contact" where="Header, Clinic section, Contact section and footer">
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Full name (as patients should see it)" htmlFor="fullName" required error={errors.fullName} className="sm:col-span-2">
                <input id="fullName" className={inputClass} value={content.fullName} onChange={(e) => set("fullName", e.target.value)} placeholder="Dr. Girwan Kumar Budhathoki" />
              </Field>
              <Field label="Specialty" htmlFor="specialty" hint="Shown under your name in the website header.">
                <input id="specialty" className={inputClass} value={content.specialty} onChange={(e) => set("specialty", e.target.value)} placeholder="Internal Medicine" />
              </Field>
              <Field label="Hospital / clinic" htmlFor="hospital">
                <input id="hospital" className={inputClass} value={content.hospital} onChange={(e) => set("hospital", e.target.value)} placeholder="Nobel Medical College & Teaching Hospital" />
              </Field>
              <Field label="Phone number for patients" htmlFor="phone" required error={errors.phone}>
                <input id="phone" type="tel" className={inputClass} value={content.phone} onChange={(e) => set("phone", e.target.value)} placeholder="+977 98XXXXXXXX" />
              </Field>
              <Field label="Email for patients" htmlFor="email" required error={errors.email} hint={accountEmail ? `You sign in with ${accountEmail}. This can be different.` : undefined}>
                <input id="email" type="email" className={inputClass} value={content.email} onChange={(e) => set("email", e.target.value)} placeholder="doctor@example.com" />
              </Field>
              <Field label="Address" htmlFor="address" hint="Press Enter for a new line." className="sm:col-span-2">
                <textarea id="address" rows={3} className={cn(inputClass, "resize-y")} value={content.address} onChange={(e) => set("address", e.target.value)} />
              </Field>
            </div>
          </Panel>
        </div>
      )}

      {/* ---------------- BANNER ---------------- */}
      {tab === "banner" && (
        <Panel title="Home banner" description="The first thing patients see when they open your website." where="Top of the home page">
          <div className="space-y-5">
            <label className="flex items-center gap-3 rounded-xl border border-border bg-background p-4 text-sm">
              <input
                type="checkbox"
                checked={content.hero.acceptingPatients}
                onChange={(e) => setIn("hero", "acceptingPatients", e.target.checked)}
                className="h-5 w-5 accent-[var(--site-primary)]"
              />
              <span>
                <span className="font-semibold text-foreground">Show &ldquo;Accepting New Patients&rdquo; badge</span>
                <span className="block text-muted-foreground">Untick this when you&apos;re fully booked or on leave.</span>
              </span>
            </label>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Headline" htmlFor="headline" required error={errors.headline}>
                <input id="headline" className={inputClass} value={content.hero.headline} onChange={(e) => setIn("hero", "headline", e.target.value)} />
              </Field>
              <Field label="Highlighted words (shown in colour)" htmlFor="highlight">
                <input id="highlight" className={inputClass} value={content.hero.headlineHighlight} onChange={(e) => setIn("hero", "headlineHighlight", e.target.value)} />
              </Field>
            </div>
            <Field label="Short introduction" htmlFor="intro" hint="One or two sentences about how you help patients.">
              <textarea id="intro" rows={3} className={cn(inputClass, "resize-y")} value={content.hero.intro} onChange={(e) => setIn("hero", "intro", e.target.value)} />
            </Field>
            <div>
              <p className="mb-1.5 text-sm font-medium text-foreground">Three highlight numbers</p>
              <p className="mb-3 text-xs text-muted-foreground">
                Shown under the introduction, e.g. &ldquo;2+&rdquo; / &ldquo;Years Experience&rdquo;. Please keep these accurate.
              </p>
              <div className="grid gap-3 sm:grid-cols-3">
                {[0, 1, 2].map((i) => {
                  const stat = content.hero.stats[i] ?? { value: "", label: "" };
                  const updateStat = (key: "value" | "label", value: string) => {
                    const stats = [0, 1, 2].map((j) => content.hero.stats[j] ?? { value: "", label: "" });
                    stats[i] = { ...stats[i], [key]: value };
                    setIn("hero", "stats", stats);
                  };
                  return (
                    <div key={i} className="space-y-2 rounded-xl border border-border bg-background p-3">
                      <input aria-label={`Highlight ${i + 1} number`} className={cn(inputClass, "text-lg font-bold text-primary")} value={stat.value} onChange={(e) => updateStat("value", e.target.value)} placeholder="2+" />
                      <input aria-label={`Highlight ${i + 1} label`} className={inputClass} value={stat.label} onChange={(e) => updateStat("label", e.target.value)} placeholder="Years Exp." />
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </Panel>
      )}

      {/* ---------------- ABOUT ---------------- */}
      {tab === "about" && (
        <div className="space-y-6">
          <Panel title="Your bio" where="About section">
            <Field label="About you" htmlFor="bio" hint="Write in your own words. Leave an empty line between paragraphs.">
              <textarea
                id="bio"
                rows={9}
                className={cn(inputClass, "resize-y leading-relaxed")}
                value={content.about.paragraphs.join("\n\n")}
                onChange={(e) => setIn("about", "paragraphs", e.target.value.split(/\n\s*\n/))}
              />
            </Field>
          </Panel>
          <Panel title="Career timeline" description="Your roles and milestones, newest first." where="About section, right side">
            <ListEditor
              items={content.about.timeline}
              onChange={(v) => setIn("about", "timeline", v)}
              itemLabel="Milestone"
              addLabel="Add a milestone"
              blank={{ year: "", title: "", description: "" }}
              fields={[
                { key: "year", label: "Year", placeholder: "2024", className: "sm:col-span-2" },
                { key: "title", label: "Title", placeholder: "Medical Officer", className: "sm:col-span-4" },
                { key: "description", label: "Short description", type: "textarea" },
              ]}
            />
          </Panel>
          <Panel title="Your philosophy quote" where="About section, bottom">
            <Field label="Quote" htmlFor="quote" hint="Leave empty to hide the quote box.">
              <textarea id="quote" rows={3} className={cn(inputClass, "resize-y")} value={content.about.quote} onChange={(e) => setIn("about", "quote", e.target.value)} />
            </Field>
          </Panel>
        </div>
      )}

      {/* ---------------- CREDENTIALS ---------------- */}
      {tab === "credentials" && (
        <div className="space-y-6">
          <Panel title="Summary" where="Credentials section, top">
            <Field label="One-line summary" htmlFor="credSummary">
              <input id="credSummary" className={inputClass} value={content.credentials.summary} onChange={(e) => setIn("credentials", "summary", e.target.value)} />
            </Field>
          </Panel>
          <Panel title="Degrees & education" where="Credentials section">
            <ListEditor
              items={content.credentials.education}
              onChange={(v) => setIn("credentials", "education", v)}
              itemLabel="Degree"
              addLabel="Add a degree"
              blank={{ degree: "", institution: "", year: "" }}
              fields={[
                { key: "degree", label: "Degree", placeholder: "MBBS - Bachelor of Medicine and Bachelor of Surgery" },
                { key: "institution", label: "College / university", placeholder: "e.g. B.P. Koirala Institute of Health Sciences", className: "sm:col-span-4" },
                { key: "year", label: "Year", placeholder: "2024", className: "sm:col-span-2" },
              ]}
            />
          </Panel>
          <Panel title="Certifications & registration" where="Credentials section">
            <ListEditor
              items={content.credentials.certifications}
              onChange={(v) => setIn("credentials", "certifications", v)}
              itemLabel="Certification"
              addLabel="Add a certification"
              blank={{ name: "", status: "Certified", year: "" }}
              fields={[
                { key: "name", label: "Name", placeholder: "NMC Registration No. 12345", className: "sm:col-span-6" },
                { key: "status", label: "Status", placeholder: "Active / Certified", className: "sm:col-span-3" },
                { key: "year", label: "Year", placeholder: "2024", className: "sm:col-span-3" },
              ]}
            />
          </Panel>
          <div className="grid gap-6 lg:grid-cols-2">
            <Panel title="Professional memberships" where="Credentials section">
              <ListEditor
                items={content.credentials.memberships.map((name) => ({ name }))}
                onChange={(v) => setIn("credentials", "memberships", v.map((m) => m.name))}
                itemLabel="Membership"
                addLabel="Add a membership"
                blank={{ name: "" }}
                fields={[{ key: "name", label: "Organisation", placeholder: "Nepal Medical Council" }]}
              />
            </Panel>
            <Panel title="Hospital affiliations" where="Credentials section">
              <ListEditor
                items={content.credentials.hospitals}
                onChange={(v) => setIn("credentials", "hospitals", v)}
                itemLabel="Hospital"
                addLabel="Add a hospital"
                blank={{ name: "", role: "" }}
                fields={[
                  { key: "name", label: "Hospital", placeholder: "Nobel Medical College" },
                  { key: "role", label: "Your role", placeholder: "Medical Officer" },
                ]}
              />
            </Panel>
          </div>
        </div>
      )}

      {/* ---------------- CLINIC ---------------- */}
      {tab === "clinic" && (
        <div className="space-y-6">
          <Panel title="Visiting hours" description="Tick &ldquo;Closed&rdquo; to show a day in red (e.g. &ldquo;Emergency Only&rdquo;)." where="Clinic section">
            <ListEditor
              items={content.clinic.hours}
              onChange={(v) => setIn("clinic", "hours", v)}
              itemLabel="Day"
              addLabel="Add a day"
              blank={{ day: "", hours: "9:00 AM - 5:00 PM", closed: false }}
              fields={[
                { key: "day", label: "Day", placeholder: "Sunday", className: "sm:col-span-2" },
                { key: "hours", label: "Hours", placeholder: "9:00 AM - 5:00 PM", className: "sm:col-span-3" },
                { key: "closed", label: "Closed", type: "checkbox", className: "sm:col-span-1" },
              ]}
            />
          </Panel>
          <Panel title="Emergency note" where="Clinic section, under the hours">
            <Field label="Note" htmlFor="emergency" hint="Leave empty to hide.">
              <input id="emergency" className={inputClass} value={content.clinic.emergencyNote} onChange={(e) => setIn("clinic", "emergencyNote", e.target.value)} />
            </Field>
          </Panel>
        </div>
      )}

      {/* Sticky save bar */}
      <div className="sticky bottom-3 z-40">
        <div className="flex flex-col gap-3 rounded-2xl border border-border bg-background/95 px-4 py-3 shadow-lg backdrop-blur sm:flex-row sm:items-center sm:justify-between">
          <div className="text-sm" aria-live="polite">
            {message ? (
              <span className={cn("inline-flex items-center gap-2 font-medium", message.tone === "success" ? "text-emerald-600 dark:text-emerald-400" : "text-red-600 dark:text-red-400")}>
                {message.tone === "success" && <Check className="h-4 w-4" />}
                {message.text}
              </span>
            ) : isDirty ? (
              <span className="inline-flex items-center gap-2 font-medium text-amber-600 dark:text-amber-400">
                <span className="h-2 w-2 rounded-full bg-amber-500" />
                You have unsaved changes
              </span>
            ) : (
              <span className="text-muted-foreground">All changes saved.</span>
            )}
          </div>
          <div className="flex gap-2">
            <a
              href="/"
              target="_blank"
              rel="noopener"
              className="inline-flex items-center gap-2 rounded-xl border border-border px-4 py-2.5 text-sm font-semibold text-foreground hover:bg-muted"
            >
              <ExternalLink className="h-4 w-4" />
              View website
            </a>
            {isDirty && (
              <button type="button" onClick={handleDiscard} className="rounded-xl px-4 py-2.5 text-sm font-semibold text-muted-foreground hover:bg-muted">
                Undo changes
              </button>
            )}
            <button
              type="button"
              onClick={handleSave}
              disabled={isSaving || !isDirty}
              className="inline-flex min-w-36 items-center justify-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-sm hover:bg-primary/90 disabled:opacity-50"
            >
              {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
              {isSaving ? "Saving..." : "Save changes"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
