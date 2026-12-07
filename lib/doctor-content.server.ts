import { cache } from "react";
import { createClient } from "@supabase/supabase-js";
import { getSupabasePublicEnv } from "./supabase/env";
import {
  contentFromProfile,
  DEFAULT_CONTENT,
  PROFILE_COLUMNS,
  type DocumentRow,
  type ProfileRow,
} from "./doctor-content";

// A cookie-free, read-only client so public pages can be cached (ISR).
function publicClient() {
  const { supabaseUrl, supabaseKey } = getSupabasePublicEnv();
  if (!supabaseUrl || !supabaseKey) return null;
  return createClient(supabaseUrl, supabaseKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

/** The doctor's website content. Falls back to defaults if the database is unreachable. */
export const getDoctorContent = cache(async () => {
  const supabase = publicClient();
  if (!supabase) return DEFAULT_CONTENT;
  try {
    // The site has one doctor: use the most recently updated profile that has a name.
    const { data, error } = await supabase
      .from("profile")
      .select(PROFILE_COLUMNS)
      .not("full_name", "is", null)
      .order("updated_at", { ascending: false, nullsFirst: false })
      .limit(1)
      .maybeSingle();
    if (error) {
      console.error("[content] Could not load profile:", error.message);
      return DEFAULT_CONTENT;
    }
    return contentFromProfile(data as ProfileRow | null);
  } catch (err) {
    console.error("[content] Could not load profile:", err);
    return DEFAULT_CONTENT;
  }
});

/** PDFs the doctor has chosen to show on the website, newest first. */
export const getPublishedDocuments = cache(async (limit = 100): Promise<DocumentRow[]> => {
  const supabase = publicClient();
  if (!supabase) return [];
  try {
    const { data, error } = await supabase
      .from("documents")
      .select("id, title, description, category, file_path, file_url, file_size, is_published, created_at")
      .eq("is_published", true)
      .order("created_at", { ascending: false })
      .limit(limit);
    if (error) return [];
    return (data ?? []) as DocumentRow[];
  } catch {
    return [];
  }
});
