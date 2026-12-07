/**
 * Cliente Supabase para o fluxo OAuth (login + callback).
 *
 * Usa @supabase/supabase-js diretamente (sem @supabase/ssr) para que o
 * code_verifier do PKCE fique em localStorage — não em cookies.
 *
 * Cookies definidos antes de uma navegação cross-site são apagados por
 * Safari ITP, Brave e Firefox ETP. localStorage é first-party e sobrevive
 * ao redirect Google → Supabase → callback na mesma aba.
 *
 * Com appendPkceFlowIdToRedirects: true, o flowId é adicionado à URL de
 * redirect (?sb_flow_id=). No callback, passamos o flowId explicitamente
 * para exchangeCodeForSession para que ele encontre o slot correto
 * (storageKey-flow-{flowId}-code-verifier) em vez de cair na chave legada,
 * que pode conter um verifier antigo e causar invalid_grant.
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
          persistSession: true,
          autoRefreshToken: false,
          detectSessionInUrl: false,
          // Adiciona ?sb_flow_id=xxx à URL de redirect para que o flowId
          // esteja disponível no callback e identifique o slot correto.
          experimental: {
            appendPkceFlowIdToRedirects: true,
          },
        },
      }
    );
  }

  return _authClient;
}
