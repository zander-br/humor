"use client";

import { useEffect, Suspense } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

function CallbackContent() {
  const router = useRouter();

  useEffect(() => {
    async function handleCallback() {
      const params = new URLSearchParams(window.location.search);
      const code = params.get("code");
      const errorParam = params.get("error");
      const errorDescription = params.get("error_description");

      // Supabase pode redirecionar com ?error=... no lugar do code
      if (errorParam) {
        console.error("[callback] OAuth error:", errorParam, errorDescription);
        router.replace(
          `/login?error=auth_callback_failed&reason=${encodeURIComponent(errorDescription ?? errorParam)}`
        );
        return;
      }

      if (!code) {
        router.replace("/login?error=auth_callback_failed&reason=no_code");
        return;
      }

      // Recupera o flowId: primeiro tenta a URL (?sb_flow_id=), depois sessionStorage.
      // O sessionStorage é o fallback robusto para quando o Supabase remove o parâmetro
      // sb_flow_id durante o redirect (URL registrada sem wildcard /**).
      const sbFlowId =
        params.get("sb_flow_id") ??
        (() => {
          try {
            return sessionStorage.getItem("sb_oauth_flow_id");
          } catch {
            return null;
          }
        })();

      // Limpa o sessionStorage
      try {
        sessionStorage.removeItem("sb_oauth_flow_id");
      } catch {}

      const supabase = createClient();

      // Passa o flowId explicitamente para que exchangeCodeForSession encontre
      // o verifier no slot correto: storageKey-flow-{flowId}-code-verifier.
      // Sem o flowId, ele busca na chave legada (que não existe no auth-js v2.120+).
      const { error } = await supabase.auth.exchangeCodeForSession(
        code,
        sbFlowId ? { flowId: sbFlowId } : undefined
      );

      if (error) {
        console.error("[callback] exchangeCodeForSession:", error.message, "| flowId:", sbFlowId);
        router.replace(
          `/login?error=auth_callback_failed&reason=${encodeURIComponent(error.message)}`
        );
        return;
      }

      router.replace("/dashboard");
    }

    handleCallback();
  }, [router]);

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
