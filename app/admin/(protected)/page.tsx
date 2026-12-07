import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  CalendarCheck,
  CheckCircle2,
  Circle,
  FileText,
  PencilLine,
  UserRoundPen,
} from "lucide-react";
import { requireUser } from "@/lib/supabase/auth";
import { PROFILE_COLUMNS, type ProfileRow } from "@/lib/doctor-content";
import { reasonLabel } from "@/lib/types/appointments";
import { PageHeader, Panel } from "./_ui";

function greeting() {
  const hour = Number(
    new Intl.DateTimeFormat("en-US", { hour: "numeric", hourCycle: "h23", timeZone: "Asia/Kathmandu" }).format(new Date())
  );
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

function doctorName(fullName?: string | null) {
  if (!fullName) return "Doctor";
  return /^dr\.?\s/i.test(fullName) ? fullName : `Dr. ${fullName}`;
}

function timeAgo(value: string) {
  const diff = Date.now() - new Date(value).getTime();
  const mins = Math.round(diff / 60000);
  if (mins < 60) return `${Math.max(1, mins)} min ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours} hr ago`;
  const days = Math.round(hours / 24);
  return `${days} day${days === 1 ? "" : "s"} ago`;
}

function daysAgoISO(days: number) {
  return new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();
}

export default async function AdminDashboardPage() {
  const { supabase, user } = await requireUser();
  const weekAgo = daysAgoISO(7);

  const [profileRes, newApptRes, recentApptRes, postsRes, docsRes] = await Promise.all([
    supabase.from("profile").select(PROFILE_COLUMNS).eq("id", user.id).maybeSingle(),
    supabase.from("appointment_requests").select("id", { count: "exact", head: true }).gte("created_at", weekAgo),
    supabase
      .from("appointment_requests")
      .select("id, full_name, phone, reason, preferred_date, created_at")
      .order("created_at", { ascending: false })
      .limit(4),
    supabase.from("posts").select("id", { count: "exact", head: true }).eq("user_id", user.id),
    supabase.from("documents").select("id", { count: "exact", head: true }),
  ]);

  const profile = profileRes.data as ProfileRow | null;
  const sc = profile?.site_content ?? {};
  const newAppointments = newApptRes.count ?? 0;
  const recent = recentApptRes.data ?? [];
  const postCount = postsRes.count ?? 0;
  const docCount = docsRes.count ?? 0;

  const checklist = [
    { done: Boolean(profile?.full_name && profile?.phone && profile?.email), label: "Add your name, phone and email", href: "/admin/profile?tab=basics" },
    { done: Boolean(profile?.avatar_url), label: "Upload your photo", href: "/admin/profile?tab=basics" },
    { done: Boolean(profile?.bio), label: "Write a short bio about yourself", href: "/admin/profile?tab=about" },
    { done: Boolean(sc.credentials?.education?.length), label: "List your degrees and certifications", href: "/admin/profile?tab=credentials" },
    { done: Boolean(sc.clinic?.hours?.length), label: "Confirm your clinic hours", href: "/admin/profile?tab=clinic" },
    { done: docCount > 0, label: "Upload your first PDF (notice or health guide)", href: "/admin/documents" },
  ];
  const doneCount = checklist.filter((c) => c.done).length;

  const actions = [
    {
      href: "/admin/appointments",
      icon: CalendarCheck,
      title: "See appointment requests",
      text: newAppointments > 0 ? `${newAppointments} new this week` : "Patients who asked for a visit",
      highlight: newAppointments > 0,
    },
    { href: "/admin/profile", icon: UserRoundPen, title: "Edit my website details", text: "Name, photo, bio, hours, degrees" },
    { href: "/admin/documents", icon: FileText, title: "Upload a PDF", text: `${docCount} document${docCount === 1 ? "" : "s"} uploaded` },
    { href: "/admin/posts/new", icon: PencilLine, title: "Write a health article", text: `${postCount} article${postCount === 1 ? "" : "s"} so far` },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title={`${greeting()}, ${doctorName(profile?.full_name)}`}
        description="What would you like to do today? Choose an option below."
      />

      {/* Main actions */}
      <div className="grid gap-4 sm:grid-cols-2">
        {actions.map((a) => {
          const Icon = a.icon;
          return (
            <Link
              key={a.href}
              href={a.href}
              className={`group flex items-center gap-4 rounded-2xl border p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md ${
                a.highlight ? "border-primary/40 bg-primary/5" : "border-border bg-card hover:border-primary/30"
              }`}
            >
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                <Icon className="h-6 w-6" aria-hidden="true" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-semibold text-foreground">{a.title}</span>
                <span className={`block text-sm ${a.highlight ? "font-semibold text-primary" : "text-muted-foreground"}`}>{a.text}</span>
              </span>
              <ArrowRight className="h-5 w-5 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-primary" aria-hidden="true" />
            </Link>
          );
        })}
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        {/* Latest requests */}
        <Panel
          title="Latest appointment requests"
          description="Newest first. Call the patient to confirm a time."
          actions={
            <Link href="/admin/appointments" className="text-sm font-semibold text-primary hover:underline">
              View all
            </Link>
          }
        >
          {recentApptRes.error ? (
            <p className="text-sm text-muted-foreground">
              Appointment requests couldn&apos;t be loaded. Make sure <code>supabase/schema.sql</code> has been run.
            </p>
          ) : recent.length === 0 ? (
            <p className="rounded-xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
              No requests yet. They&apos;ll appear here as soon as a patient fills in the website form.
            </p>
          ) : (
            <ul className="divide-y divide-border">
              {recent.map((r) => (
                <li key={r.id} className="flex items-center justify-between gap-4 py-3">
                  <div className="min-w-0">
                    <p className="truncate font-medium text-foreground">{r.full_name}</p>
                    <p className="text-xs text-muted-foreground">
                      {reasonLabel(r.reason)} · {timeAgo(r.created_at)}
                    </p>
                  </div>
                  {r.phone && (
                    <a
                      href={`tel:${String(r.phone).replace(/[^\d+]/g, "")}`}
                      className="shrink-0 rounded-full border border-primary/30 px-3 py-1.5 text-xs font-semibold text-primary hover:bg-primary hover:text-primary-foreground"
                    >
                      Call {r.phone}
                    </a>
                  )}
                </li>
              ))}
            </ul>
          )}
        </Panel>

        {/* Checklist */}
        <Panel
          title="Website checklist"
          description={`${doneCount} of ${checklist.length} done. Complete these so patients see accurate details.`}
        >
          <div className="mb-4 h-2 overflow-hidden rounded-full bg-muted">
            <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${(doneCount / checklist.length) * 100}%` }} />
          </div>
          <ul className="space-y-1">
            {checklist.map((item) => (
              <li key={item.label}>
                <Link
                  href={item.href}
                  className="flex items-center gap-3 rounded-lg px-2 py-2 text-sm transition-colors hover:bg-muted"
                >
                  {item.done ? (
                    <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-500" aria-label="Done" />
                  ) : (
                    <Circle className="h-5 w-5 shrink-0 text-muted-foreground" aria-label="Not done" />
                  )}
                  <span className={item.done ? "text-muted-foreground line-through" : "font-medium text-foreground"}>{item.label}</span>
                </Link>
              </li>
            ))}
          </ul>

          {profile?.avatar_url && (
            <div className="mt-5 flex items-center gap-3 rounded-xl bg-muted/60 p-3">
              <div className="relative h-10 w-10 overflow-hidden rounded-full">
                <Image src={profile.avatar_url} alt="" fill sizes="40px" className="object-cover" />
              </div>
              <p className="text-xs text-muted-foreground">
                Last updated{" "}
                {profile.updated_at ? new Date(profile.updated_at).toLocaleDateString("en-US", { dateStyle: "medium" }) : "never"}
              </p>
            </div>
          )}
        </Panel>
      </div>
    </div>
  );
}
