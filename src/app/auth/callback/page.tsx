"use client";

import { useEffect, Suspense } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

function CallbackContent() {
  const router = useRouter();

  useEffect(() => {
    const supabase = createClient();

    // createBrowserClient já tem detectSessionInUrl: true no browser.
    // Isso significa que, ao ser instanciado aqui com ?code=...&sb_flow_id=...
    // na URL, ele faz o exchangeCodeForSession *automaticamente* e internamente.
    // Não chamamos exchangeCodeForSession de forma manual — isso consumiria o
    // code uma segunda vez e geraria erro. Apenas escutamos o resultado.
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        if (event === "SIGNED_IN" && session) {
          router.replace("/dashboard");
        }

        // INITIAL_SESSION dispara ao final do _initialize().
        // Se chegar aqui sem sessão, o exchange automático falhou.
        if (event === "INITIAL_SESSION" && !session) {
          const params = new URLSearchParams(window.location.search);
          const errorParam = params.get("error");
          const reason = errorParam ?? "pkce_exchange_failed";
          router.replace(
            `/login?error=auth_callback_failed&reason=${encodeURIComponent(reason)}`
          );
        }
      }
    );

    return () => subscription.unsubscribe();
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
