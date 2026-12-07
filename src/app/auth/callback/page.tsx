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

      // 1. Troca o code pela sessão usando o auth client (localStorage).
      //    O code_verifier foi salvo em localStorage durante signInWithOAuth
      //    na página de login — localStorage sobrevive ao redirect cross-site
      //    enquanto cookies podem ser apagados por Safari ITP / Brave / Firefox ETP.
      const authClient = getAuthClient();
      const { data, error } = await authClient.auth.exchangeCodeForSession(code);

      if (error || !data?.session) {
        console.error("[callback] exchangeCodeForSession:", error?.message);
        router.replace(
          `/login?error=auth_callback_failed&reason=${encodeURIComponent(
            error?.message ?? "session_missing"
          )}`
        );
        return;
      }

      // 2. Sincroniza a sessão para os cookies do @supabase/ssr.
      //    O middleware usa o server client (que lê cookies), então precisamos
      //    escrever os tokens nos cookies antes de navegar para o dashboard.
      const ssrClient = createClient();
      const { error: syncError } = await ssrClient.auth.setSession({
        access_token: data.session.access_token,
        refresh_token: data.session.refresh_token,
      });

      if (syncError) {
        console.error("[callback] setSession sync:", syncError.message);
        // Mesmo com falha no sync, a sessão está em localStorage.
        // Tenta navegar — o middleware pode não reconhecer, mas vale tentar.
      }

      // 3. Limpa o localStorage do auth client (sessão agora nos cookies SSR).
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
