"use client";

import { useEffect, Suspense } from "react";
import { useRouter } from "next/navigation";
import { getAuthClient } from "@/lib/supabase/auth-client";
import { createClient } from "@/lib/supabase/client";

function CallbackContent() {
  const router = useRouter();

  useEffect(() => {
    async function handleCallback() {
      const params = new URLSearchParams(window.location.search);
      const code = params.get("code");
      const errorParam = params.get("error");
      const errorDescription = params.get("error_description");

      if (errorParam) {
        console.error("[callback] OAuth error:", errorParam, errorDescription);
        router.replace(
          `/login?error=auth_callback_failed&reason=${encodeURIComponent(
            errorDescription ?? errorParam
          )}`
        );
        return;
      }

      if (!code) {
        router.replace("/login?error=auth_callback_failed&reason=no_code");
        return;
      }

      // Recupera o flowId — necessário para apontar para o slot correto
      // (storageKey-flow-{flowId}-code-verifier) no localStorage.
      // Sem o flowId explícito, exchangeCodeForSession usaria a chave legada,
      // onde pode haver um verifier antigo de tentativa anterior → invalid_grant.
      const sbFlowId =
        params.get("sb_flow_id") ??
        (() => { try { return sessionStorage.getItem("sb_oauth_flow_id"); } catch { return null; } })();

      try { sessionStorage.removeItem("sb_oauth_flow_id"); } catch {}

      console.log("[callback] code:", code?.slice(0, 8) + "…", "| flowId:", sbFlowId?.slice(0, 8) + "…");

      // 1. Exchange usando o auth client (localStorage — não apagado pelo browser).
      //    O flowId aponta para o verifier correto no slot de localStorage.
      const authClient = getAuthClient();
      const { data, error } = await authClient.auth.exchangeCodeForSession(
        code,
        sbFlowId ? { flowId: sbFlowId } : undefined
      );

      if (error || !data?.session) {
        console.error("[callback] exchangeCodeForSession:", error?.message);
        router.replace(
          `/login?error=auth_callback_failed&reason=${encodeURIComponent(
            error?.message ?? "session_missing"
          )}`
        );
        return;
      }

      // 2. Sincroniza a sessão nos cookies do @supabase/ssr para que o
      //    middleware consiga autenticar requisições server-side subsequentes.
      const ssrClient = createClient();
      const { error: syncError } = await ssrClient.auth.setSession({
        access_token: data.session.access_token,
        refresh_token: data.session.refresh_token,
      });

      if (syncError) {
        console.error("[callback] setSession sync:", syncError.message);
      }

      // 3. Remove a sessão do localStorage (agora está nos cookies SSR).
      await authClient.auth.signOut({ scope: "local" });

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
