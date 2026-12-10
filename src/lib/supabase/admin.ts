import { createClient } from "@supabase/supabase-js";

/**
 * Service-role client that bypasses RLS.
 * Use ONLY on the server (API routes, Server Components).
 * Never expose SUPABASE_SERVICE_ROLE_KEY to the client.
 */
export function createAdminClient() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !key) {
    throw new Error(
      "SUPABASE_SERVICE_ROLE_KEY não está configurada. " +
        "Adicione-a ao .env.local (Supabase Dashboard → Project Settings → API → service_role)."
    );
  }

  return createClient(url, key, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}
