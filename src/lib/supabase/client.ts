import { createBrowserClient } from "@supabase/ssr";

export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      auth: {
        // A partir de @supabase/auth-js v2.120, o code_verifier é guardado
        // num slot identificado pelo flowId (chave: storageKey-flow-{id}-code-verifier).
        // O flowId só é incluído na URL de redirect se esta flag estiver ativa.
        // Sem ela, o callback não encontra o flowId na URL e procura na chave legada
        // (storageKey-code-verifier) — que não existe — causando AuthPKCECodeVerifierMissingError.
        experimental: {
          appendPkceFlowIdToRedirects: true,
        },
      },
    }
  );
}
