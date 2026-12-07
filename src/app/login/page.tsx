"use client";

import { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { clearOAuthStorage, getAuthClient } from "@/lib/supabase/auth-client";
import { Suspense } from "react";

function getErrorMessage(error: string | null, reason: string | null): string | null {
  if (!error) return null;

  if (reason === "no_code") {
    return "O link de autenticação é inválido ou expirou. Tente fazer login novamente.";
  }

  if (reason?.toLowerCase().includes("access_denied")) {
    return "Login com Google cancelado. Tente novamente quando quiser entrar.";
  }

  if (reason?.toLowerCase().includes("api key")) {
    return "Chave do Supabase inválida. Verifique as variáveis SUPABASE_URL e SUPABASE_ANON_KEY na configuração do ambiente.";
  }

  if (reason?.toLowerCase().includes("pkce") || reason?.toLowerCase().includes("code verifier")) {
    return "Erro de autenticação segura (PKCE). Verifique se os cookies e o armazenamento local estão habilitados no navegador e tente novamente.";
  }

  if (reason?.toLowerCase().includes("invalid") || reason?.toLowerCase().includes("expired")) {
    return "O código de autenticação expirou. Por favor, tente fazer login novamente.";
  }

  if (reason?.toLowerCase().includes("redirect")) {
    return "URL de callback não autorizada. Verifique a configuração do Supabase (Redirect URLs).";
  }

  // Generic fallback with a hint to check Vercel logs
  return "Ocorreu um erro ao finalizar o login. Se o problema persistir, verifique os logs da Vercel para mais detalhes.";
}

function LoginContent() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [errorReason, setErrorReason] = useState<string | null>(null);
  const searchParams = useSearchParams();

  useEffect(() => {
    const errorParam = searchParams.get("error");
    const reason = searchParams.get("reason");
    const message = getErrorMessage(errorParam, reason);
    if (message) {
      setError(message);
      setErrorReason(reason);
    }
  }, [searchParams]);

  const handleGoogleLogin = async () => {
    setLoading(true);
    setError(null);
    setErrorReason(null);

    // Limpa eventual sessão OAuth temporária anterior antes de iniciar novo fluxo
    clearOAuthStorage();

    // Usa o auth client (localStorage) em vez do @supabase/ssr (cookies).
    // O code_verifier fica em localStorage — não é apagado por cross-site
    // tracking prevention (Safari ITP, Brave, Firefox ETP) durante o redirect.
    const authClient = getAuthClient();

    // skipBrowserRedirect: true → retorna { url, flowId } antes de navegar,
    // permitindo salvar o flowId no sessionStorage da aba para o callback.
    const { data, error } = await authClient.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
        skipBrowserRedirect: true,
      },
    });

    if (error || !data?.url) {
      setError("Erro ao conectar com Google. Tente novamente.");
      setLoading(false);
      return;
    }

    // Salva o flowId em sessionStorage: o callback o usa para localizar o
    // slot exato do code_verifier sem precisar anexar ?sb_flow_id= na URL
    // de redirectTo (o que quebraria URLs exatas no allowlist do Supabase).
    if (data.flowId) {
      try {
        sessionStorage.setItem("sb_oauth_flow_id", data.flowId);
      } catch {
        // Ignore storage errors
      }
    }

    // Remove skip_http_redirect=true adicionado por skipBrowserRedirect: true
    // para que o endpoint /authorize do Supabase faça o redirect HTTP normal ao Google.
    const authorizeUrl = new URL(data.url);
    authorizeUrl.searchParams.delete("skip_http_redirect");

    window.location.href = authorizeUrl.toString();
  };

  return (
    <main className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-violet-50 via-purple-50 to-indigo-100 dark:from-slate-950 dark:via-violet-950 dark:to-slate-950 transition-colors duration-300">
      {/* Background decorations */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-purple-300 dark:bg-purple-800 rounded-full mix-blend-multiply dark:mix-blend-screen filter blur-3xl opacity-30 dark:opacity-10 animate-pulse" />
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-indigo-300 dark:bg-indigo-800 rounded-full mix-blend-multiply dark:mix-blend-screen filter blur-3xl opacity-30 dark:opacity-10 animate-pulse" style={{ animationDelay: "1s" }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-violet-200 dark:bg-violet-900 rounded-full mix-blend-multiply dark:mix-blend-screen filter blur-3xl opacity-20 dark:opacity-10 animate-pulse" style={{ animationDelay: "2s" }} />
      </div>

      <div className="relative w-full max-w-md">
        {/* Card */}
        <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/60 dark:border-slate-700/50 p-10">
          {/* Logo / Icon */}
          <div className="flex flex-col items-center mb-8">
            <div className="w-20 h-20 bg-gradient-to-br from-violet-500 to-purple-600 rounded-2xl flex items-center justify-center mb-5 shadow-lg shadow-violet-200 dark:shadow-violet-900/40">
              <span className="text-4xl">🧠</span>
            </div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white tracking-tight">
              Humor
            </h1>
            <p className="text-gray-500 dark:text-gray-400 text-sm mt-1 text-center">
              Rastreador de bem-estar mental
            </p>
          </div>

          {/* Copy */}
          <div className="mb-8 text-center">
            <h2 className="text-xl font-semibold text-gray-800 dark:text-gray-100 mb-2">
              Bem-vindo(a) de volta
            </h2>
            <p className="text-gray-500 dark:text-gray-400 text-sm leading-relaxed">
              Faça login para acompanhar sua jornada de bem-estar e visualizar sua evolução ao longo do tempo.
            </p>
          </div>

          {/* Error message */}
          {error && (
            <div className="mb-5 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl text-red-600 dark:text-red-400 text-sm">
              <p className="font-semibold mb-1">Falha na autenticação</p>
              <p>{error}</p>
              {errorReason && (
                <p className="mt-2 text-xs text-red-500 dark:text-red-500 font-mono break-all">
                  Detalhe: {errorReason}
                </p>
              )}
            </div>
          )}

          {/* Google Login Button */}
          <button
            onClick={handleGoogleLogin}
            disabled={loading}
            className="w-full flex items-center justify-center gap-3 bg-white dark:bg-slate-800 hover:bg-gray-50 dark:hover:bg-slate-700 active:bg-gray-100 dark:active:bg-slate-600 border-2 border-gray-200 dark:border-slate-600 hover:border-gray-300 dark:hover:border-slate-500 text-gray-700 dark:text-gray-200 font-semibold py-4 px-6 rounded-2xl transition-all duration-200 shadow-sm hover:shadow-md disabled:opacity-60 disabled:cursor-not-allowed group"
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-gray-300 border-t-violet-600 rounded-full animate-spin" />
            ) : (
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  fill="#4285F4"
                />
                <path
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  fill="#34A853"
                />
                <path
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                  fill="#FBBC05"
                />
                <path
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  fill="#EA4335"
                />
              </svg>
            )}
            <span className="group-hover:text-gray-900 dark:group-hover:text-white transition-colors">
              {loading ? "Entrando..." : "Continuar com Google"}
            </span>
          </button>

          {/* Disclaimer */}
          <p className="mt-6 text-xs text-gray-400 dark:text-slate-500 text-center leading-relaxed">
            Este app não é um serviço médico. As informações registradas são
            apenas para acompanhamento pessoal. Se precisar de ajuda,{" "}
            <a
              href="https://cvv.org.br"
              target="_blank"
              rel="noopener noreferrer"
              className="text-violet-600 dark:text-violet-400 hover:underline font-medium"
            >
              acesse o CVV
            </a>
            .
          </p>
        </div>

        {/* Features */}
        <div className="mt-6 grid grid-cols-3 gap-3">
          {[
            { icon: "📊", label: "Gráfico de evolução" },
            { icon: "🔒", label: "Privado e seguro" },
            { icon: "⚡", label: "Check-in rápido" },
          ].map((f) => (
            <div
              key={f.label}
              className="bg-white/60 dark:bg-slate-900/60 backdrop-blur-sm rounded-2xl p-3 text-center border border-white/80 dark:border-slate-700/50"
            >
              <div className="text-2xl mb-1">{f.icon}</div>
              <div className="text-xs text-gray-600 dark:text-gray-400 font-medium">{f.label}</div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={null}>
      <LoginContent />
    </Suspense>
  );
}
