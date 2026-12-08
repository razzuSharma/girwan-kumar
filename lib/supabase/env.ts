// Supabase renamed the "anon" key to the "publishable" key. Accept either name so
// local .env files and existing deployments both keep working.
// NEXT_PUBLIC_* vars must be referenced literally so Next.js can inline them in client bundles.
export function getSupabasePublicEnv() {
  return {
    supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL,
    supabaseKey:
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  };
}
