import { createClient } from "@supabase/supabase-js";

/**
 * Read-only client using the publishable key. Safe for the storefront —
 * Row Level Security restricts it to live products & collections.
 */
export function createReadClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { auth: { persistSession: false } },
  );
}

/**
 * Privileged server-only client using the service_role / secret key.
 * Bypasses RLS — use ONLY in route handlers, server actions, and webhooks.
 * Never import this into a client component.
 */
export function createAdminClient() {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!key) {
    throw new Error(
      "SUPABASE_SERVICE_ROLE_KEY is not set. Add it to .env.local to enable orders & admin.",
    );
  }
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, key, {
    auth: { persistSession: false },
  });
}
