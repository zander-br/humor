/**
 * Cliente Supabase para o fluxo OAuth.
 *
 * Usa @supabase/supabase-js diretamente (sem @supabase/ssr) para que o
 * code_verifier do PKCE seja armazenado em localStorage — não em cookies.
 *
 * Browsers com cross-site tracking prevention (Safari ITP, Brave, Firefox ETP)
 * apagam cookies definidos ANTES de uma navegação cross-site. O localStorage,
 * por ser first-party e não acessível via HTTP, não é afetado por essas políticas.
 *
 * Após o exchangeCodeForSession, a sessão é sincronizada para os cookies do
 * @supabase/ssr (ver callback page) para que o middleware continue funcionando.
 */
import { createClient } from "@supabase/supabase-js";

let _authClient: ReturnType<typeof createClient> | null = null;

export function getAuthClient() {
  if (typeof window === "undefined") {
    throw new Error("getAuthClient deve ser chamado apenas no browser.");
  }

  if (!_authClient) {
    _authClient = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        auth: {
          flowType: "pkce",
          // persistSession: true → verifier e sessão vão para localStorage
          persistSession: true,
          autoRefreshToken: false,
          detectSessionInUrl: false,
        },
      }
    );
  }

  return _authClient;
}
