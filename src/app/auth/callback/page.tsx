"use client";

import { useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

function CallbackContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    const code = searchParams.get("code");

    if (!code) {
      router.replace("/login?error=auth_callback_failed&reason=no_code");
      return;
    }

    // Usar o BROWSER client — ele acessa o mesmo storage (cookies)
    // onde o code_verifier foi gravado durante o signInWithOAuth.
    // Isso resolve o erro de PKCE que ocorre quando o Route Handler
    // tenta ler o verifier via server-side cookies.
    const supabase = createClient();

    supabase.auth.exchangeCodeForSession(code).then(({ error }) => {
      if (error) {
        console.error("[auth/callback] exchangeCodeForSession error:", error.message);
        router.replace(
          `/login?error=auth_callback_failed&reason=${encodeURIComponent(error.message)}`
        );
      } else {
        router.replace("/dashboard");
      }
    });
  }, [router, searchParams]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-violet-50 via-purple-50 to-indigo-50">
      <div className="text-center">
        <div className="w-16 h-16 bg-gradient-to-br from-violet-500 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-5 shadow-lg shadow-violet-200">
          <span className="text-3xl">🧠</span>
        </div>
        <div className="w-6 h-6 border-2 border-violet-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
        <p className="text-sm font-medium text-gray-500">Autenticando...</p>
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
