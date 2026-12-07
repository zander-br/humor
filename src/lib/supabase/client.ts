import { createBrowserClient } from "@supabase/ssr";

export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      auth: {
        // Força PKCE explicitamente – sem isso, versões antigas do
        // @supabase/ssr podem iniciar OAuth sem code_challenge.
        flowType: "pkce",
      },
      cookieOptions: {
        // maxAge garante que o cookie do code_verifier sobrevive
        // ao redirect cross-site do Google/Supabase→app.
        // Sem maxAge o cookie é "session" e pode ser descartado em
        // mobile, Safari ITP e in-app browsers durante o redirect.
        maxAge: 60 * 60, // 1 hora – mais que suficiente para o fluxo OAuth
        sameSite: "lax",
        // Secure só em HTTPS; falso em localhost
        secure: process.env.NEXT_PUBLIC_SITE_URL?.startsWith("https") ?? false,
        path: "/",
      },
    }
  );
}
