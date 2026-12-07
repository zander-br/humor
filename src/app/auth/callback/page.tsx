"use client";

import { useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

function CallbackContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    const supabase = createClient();

    async function handleCallback() {
      const code = searchParams.get("code");
      const errorParam = searchParams.get("error");
      const errorDescription = searchParams.get("error_description");

      // Supabase às vezes redireciona com ?error=... em vez de code
      if (errorParam) {
        console.error("[callback] OAuth error:", errorParam, errorDescription);
        router.replace(
          `/login?error=auth_callback_failed&reason=${encodeURIComponent(errorDescription ?? errorParam)}`
        );
        return;
      }

      if (!code) {
        // Fluxo implícito: tokens chegam no hash (#access_token=...)
        // O browser client com detectSessionInUrl:false não lê o hash
        // automaticamente, então verificamos a sessão atual.
        const { data: { session } } = await supabase.auth.getSession();
        if (session) {
          router.replace("/dashboard");
        } else {
          router.replace("/login?error=auth_callback_failed&reason=no_code");
        }
        return;
      }

      // Fluxo PKCE: troca o code pelo session usando o mesmo
      // browser client que salvou o code_verifier (cookie com maxAge).
      const { error } = await supabase.auth.exchangeCodeForSession(code);

      if (error) {
        console.error("[callback] exchangeCodeForSession:", error.message);

        // Último recurso: o Supabase pode ter estabelecido a sessão
        // mesmo assim (algumas versões fazem isso). Checamos antes de errar.
        const { data: { session } } = await supabase.auth.getSession();
        if (session) {
          router.replace("/dashboard");
          return;
        }

        router.replace(
          `/login?error=auth_callback_failed&reason=${encodeURIComponent(error.message)}`
        );
        return;
      }

      router.replace("/dashboard");
    }

    handleCallback();
  }, [router, searchParams]);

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
