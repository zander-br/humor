/**
 * Cliente Supabase dedicado ao fluxo OAuth PKCE (login + callback).
 *
 * Usa @supabase/supabase-js diretamente (sem @supabase/ssr) para que o
 * code_verifier do PKCE fique em localStorage — não em cookies.
 *
 * Cookies definidos antes de uma navegação cross-site podem ser bloqueados
 * ou descartados por Safari ITP, Brave e Firefox ETP. localStorage é
 * first-party e sobrevive ao redirect Google → Supabase → callback na mesma aba.
 *
 * Usa uma storageKey dedicada para evitar conflitos com chaves legadas ou com
 * a sessão mantida em cookies pelo @supabase/ssr.
 */
import { createClient } from "@supabase/supabase-js";

export const OAUTH_STORAGE_KEY = "humor-oauth-pkce";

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
          storageKey: OAUTH_STORAGE_KEY,
          persistSession: true,
          autoRefreshToken: false,
          detectSessionInUrl: false,
        },
      }
    );
  }

  return _authClient;
}

export function clearOAuthStorage() {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(OAUTH_STORAGE_KEY);
    window.localStorage.removeItem(`${OAUTH_STORAGE_KEY}-user`);
  } catch {
    // Ignore storage errors
  }
}
