"use client";

import { useEffect, Suspense } from "react";
import { OAUTH_STORAGE_KEY, clearOAuthStorage, getAuthClient } from "@/lib/supabase/auth-client";
import { createClient } from "@/lib/supabase/client";

const FLOW_ID_SESSION_KEY = "sb_oauth_flow_id";

// Deduplica o exchange por code no nível do módulo para evitar chamadas
// duplicadas em React StrictMode (dev) ou re-renderizações antes do redirect.
const inFlightExchanges = new Map<string, Promise<string>>();

function hasStoredVerifierForFlow(flowId: string): boolean {
  try {
    return window.localStorage.getItem(`${OAUTH_STORAGE_KEY}-flow-${flowId}-code-verifier`) !== null;
  } catch {
    return false;
  }
}

async function exchangeOAuthCode(code: string, sbFlowId: string | null): Promise<string> {
  try {
    const authClient = getAuthClient();
    const validFlowId = sbFlowId && hasStoredVerifierForFlow(sbFlowId) ? sbFlowId : null;
    const { data, error } = await authClient.auth.exchangeCodeForSession(
      code,
      validFlowId ? { flowId: validFlowId } : undefined
    );

    if (error || !data?.session) {
      console.error("[callback] exchangeCodeForSession:", error?.message, error?.status);
      return `/login?error=auth_callback_failed&reason=${encodeURIComponent(
        error?.message ?? "session_missing"
      )}`;
    }

    // Remove ?code= da URL antes de instanciar o client @supabase/ssr,
    // pois createBrowserClient possui detectSessionInUrl: true e tentaria
    // reprocessar o código automaticamente.
    window.history.replaceState(null, "", window.location.pathname);

    // Sincroniza a sessão nos cookies do @supabase/ssr para que o middleware
    // e os Server Components autentiquem as requisições subsequentes.
    const ssrClient = createClient();
    const { error: syncError } = await ssrClient.auth.setSession({
      access_token: data.session.access_token,
      refresh_token: data.session.refresh_token,
    });

    if (syncError) {
      console.error("[callback] setSession sync:", syncError.message);
      return `/login?error=auth_callback_failed&reason=${encodeURIComponent(
        syncError.message
      )}`;
    }

    // Limpa apenas a chave temporária do localStorage sem chamar signOut(),
    // pois signOut({ scope: "local" }) ainda envia POST /logout ao Supabase
    // e revogaria o refresh token da sessão recém-criada.
    clearOAuthStorage();

    return "/dashboard";
  } catch (err) {
    console.error("[callback] unexpected error:", err);
    const message = err instanceof Error ? err.message : "unexpected_error";
    return `/login?error=auth_callback_failed&reason=${encodeURIComponent(message)}`;
  }
}

function getOrStartExchange(code: string, sbFlowId: string | null): Promise<string> {
  const existing = inFlightExchanges.get(code);
  if (existing) {
    return existing;
  }

  const promise = exchangeOAuthCode(code, sbFlowId);
  inFlightExchanges.set(code, promise);
  return promise;
}

function CallbackContent() {
  useEffect(() => {
    let active = true;

    async function handleCallback() {
      const params = new URLSearchParams(window.location.search);
      const code = params.get("code");
      const errorParam = params.get("error");
      const errorDescription = params.get("error_description");

      if (errorParam) {
        console.error("[callback] OAuth error:", errorParam, errorDescription);
        window.location.replace(
          `/login?error=auth_callback_failed&reason=${encodeURIComponent(
            errorDescription ?? errorParam
          )}`
        );
        return;
      }

      if (!code) {
        // Fallback para fluxo implícito caso o Supabase retorne tokens no hash
        const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ""));
        const accessToken = hashParams.get("access_token");
        const refreshToken = hashParams.get("refresh_token");

        if (accessToken && refreshToken) {
          window.history.replaceState(null, "", window.location.pathname);
          const ssrClient = createClient();
          const { error: syncError } = await ssrClient.auth.setSession({
            access_token: accessToken,
            refresh_token: refreshToken,
          });
          if (!syncError) {
            window.location.replace("/dashboard");
            return;
          }
        }

        window.location.replace("/login?error=auth_callback_failed&reason=no_code");
        return;
      }

      const sbFlowId =
        params.get("sb_flow_id") ??
        (() => {
          try {
            return sessionStorage.getItem(FLOW_ID_SESSION_KEY);
          } catch {
            return null;
          }
        })();

      try {
        sessionStorage.removeItem(FLOW_ID_SESSION_KEY);
      } catch {
        // Ignore storage errors
      }

      const targetUrl = await getOrStartExchange(code, sbFlowId);
      if (active) {
        window.location.replace(targetUrl);
      }
    }

    handleCallback();

    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-violet-50 via-purple-50 to-indigo-50">
      <div className="text-center">
        <div className="w-16 h-16 bg-gradient-to-br from-violet-500 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-5 shadow-lg shadow-violet-200">
          <span className="text-3xl">🧠</span>
        </div>
        <div className="w-6 h-6 border-2 border-violet-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
        <p className="text-sm font-medium text-gray-500">Autenticando…</p>
        <p className="text-xs text-gray-400 mt-1">Aguarde um momento</p>
      </div>
    </div>
  );
}

export default function AuthCallbackPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-violet-50 via-purple-50 to-indigo-50">
          <div className="w-6 h-6 border-2 border-violet-500 border-t-transparent rounded-full animate-spin" />
        </div>
      }
    >
      <CallbackContent />
    </Suspense>
  );
}
