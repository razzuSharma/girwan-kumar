import { requireUser } from "@/lib/supabase/auth";
import { PROFILE_COLUMNS, type ProfileRow } from "@/lib/doctor-content";
import ProfileForm from "./ProfileForm";
import { Notice, PageHeader } from "../_ui";

export const metadata = { title: "My Website Details" };

const TABS = ["basics", "banner", "about", "credentials", "clinic"] as const;

export default async function AdminProfilePage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const { supabase, user } = await requireUser();
  const { tab } = await searchParams;
  const initialTab = (TABS as readonly string[]).includes(tab ?? "") ? (tab as (typeof TABS)[number]) : "basics";

  let { data: profile, error } = await supabase.from("profile").select(PROFILE_COLUMNS).eq("id", user.id).maybeSingle();

  // First visit: create an empty profile row for this doctor.
  if (!error && !profile) {
    const created = await supabase.from("profile").insert({ id: user.id }).select(PROFILE_COLUMNS).maybeSingle();
    profile = created.data;
    error = created.error;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Website Details"
        description="Everything patients see about you on the website. Change anything below, then press Save. Your website updates straight away."
      />

      {error || !profile ? (
        <Notice tone="error">
          Your details couldn&apos;t be loaded{error ? `: ${error.message}` : ""}. If this is a new setup, run{" "}
          <code>supabase/schema.sql</code> in Supabase first.
        </Notice>
      ) : (
        <ProfileForm profile={profile as ProfileRow} accountEmail={user.email ?? ""} initialTab={initialTab} />
      )}
    </div>
  );
}
