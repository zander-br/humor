"use client";

import { useState, useEffect, useCallback } from "react";
import { X, Copy, Check, RefreshCw, Trash2, Share2, ExternalLink } from "lucide-react";

interface ShareModalProps {
  onClose: () => void;
}

type Status = "idle" | "loading" | "copying" | "copied" | "revoking" | "regenerating";

export function ShareModal({ onClose }: ShareModalProps) {
  const [token, setToken] = useState<string | null>(null);
  const [status, setStatus] = useState<Status>("loading");
  const [error, setError] = useState<string | null>(null);

  // Monta a URL do link compartilhável
  const shareUrl = token
    ? `${window.location.origin}/share/${token}`
    : null;

  // Carrega o token atual ao abrir o modal
  useEffect(() => {
    async function fetchToken() {
      try {
        const res = await fetch("/api/share");
        const data = await res.json() as { token?: string | null };
        setToken(data.token ?? null);
        setStatus("idle");
      } catch {
        setError("Não foi possível carregar o status do compartilhamento.");
        setStatus("idle");
      }
    }
    fetchToken();
  }, []);

  // Gera um novo token (ou retorna existente se não for regeneração)
  const handleGenerate = useCallback(async (regenerate = false) => {
    setStatus(regenerate ? "regenerating" : "loading");
    setError(null);
    try {
      const res = await fetch("/api/share", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ regenerate }),
      });
      const data = await res.json() as { token?: string; error?: string };
      if (!res.ok) throw new Error(data.error ?? "Erro ao gerar link");
      setToken(data.token ?? null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro desconhecido");
    } finally {
      setStatus("idle");
    }
  }, []);

  // Copia a URL para a área de transferência
  const handleCopy = useCallback(async () => {
    if (!shareUrl) return;
    setStatus("copying");
    try {
      await navigator.clipboard.writeText(shareUrl);
      setStatus("copied");
      setTimeout(() => setStatus("idle"), 2000);
    } catch {
      setStatus("idle");
    }
  }, [shareUrl]);

  // Revoga o token
  const handleRevoke = useCallback(async () => {
    if (!confirm("Revogar o link? Profissionais com o link atual não poderão mais acessar seus dados.")) return;
    setStatus("revoking");
    setError(null);
    try {
      await fetch("/api/share", { method: "DELETE" });
      setToken(null);
    } catch {
      setError("Erro ao revogar o link.");
    } finally {
      setStatus("idle");
    }
  }, []);

  const busy = status === "loading" || status === "revoking" || status === "regenerating";

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />

      <div className="relative bg-white dark:bg-slate-900 w-full sm:max-w-md sm:rounded-3xl rounded-t-3xl shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="relative p-6 pb-4 bg-gradient-to-br from-violet-50 to-purple-50 dark:from-violet-900/20 dark:to-purple-900/10 border-b border-violet-100 dark:border-violet-800/30">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 rounded-xl hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
          >
            <X size={18} className="text-gray-500 dark:text-gray-400" />
          </button>

          <div className="flex items-center gap-3 mb-1">
            <div className="w-10 h-10 bg-violet-100 dark:bg-violet-900/40 rounded-2xl flex items-center justify-center">
              <Share2 size={20} className="text-violet-600 dark:text-violet-400" />
            </div>
            <div>
              <h2 className="text-base font-bold text-gray-900 dark:text-white">
                Compartilhar com profissional
              </h2>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Psicólogos e psiquiatras
              </p>
            </div>
          </div>
        </div>

        {/* Body */}
        <div className="p-6 space-y-4">
          {/* Carregando... */}
          {status === "loading" && !token && (
            <div className="flex items-center justify-center py-8">
              <div className="w-6 h-6 border-2 border-violet-300 border-t-violet-600 rounded-full animate-spin" />
            </div>
          )}

          {/* Erro */}
          {error && (
            <div className="flex gap-2 p-3.5 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-2xl">
              <span className="text-red-500 text-sm flex-shrink-0">⚠️</span>
              <p className="text-sm text-red-700 dark:text-red-400">{error}</p>
            </div>
          )}

          {/* Sem token: estado inicial */}
          {!token && status !== "loading" && (
            <div className="text-center space-y-4 py-4">
              <div className="text-5xl">🔗</div>
              <div>
                <p className="font-semibold text-gray-800 dark:text-gray-100 text-sm">
                  Gere um link de visualização
                </p>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 leading-relaxed">
                  Profissionais de saúde poderão ver seu histórico de humor,
                  gráfico e detalhes de cada dia — sem poder editar nada.
                </p>
              </div>
              <button
                onClick={() => handleGenerate(false)}
                disabled={busy}
                className="w-full py-3 rounded-2xl bg-gradient-to-r from-violet-600 to-purple-600 text-white font-semibold text-sm hover:opacity-90 transition-opacity shadow-lg shadow-violet-200 dark:shadow-violet-900/30 disabled:opacity-50"
              >
                {busy ? (
                  <span className="flex items-center justify-center gap-2">
                    <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                    Gerando…
                  </span>
                ) : (
                  "Gerar link de compartilhamento"
                )}
              </button>
            </div>
          )}

          {/* Com token: mostra o link */}
          {token && (
            <div className="space-y-4">
              <div>
                <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">
                  Link para o profissional
                </p>
                <div className="flex gap-2">
                  <div className="flex-1 min-w-0 flex items-center gap-2 px-3.5 py-2.5 bg-gray-50 dark:bg-slate-800 rounded-2xl border border-gray-200 dark:border-slate-700">
                    <span className="text-xs text-gray-600 dark:text-gray-300 truncate font-mono select-all">
                      {shareUrl}
                    </span>
                  </div>
                  <button
                    onClick={handleCopy}
                    disabled={busy}
                    className="flex-shrink-0 w-11 h-11 flex items-center justify-center rounded-2xl bg-violet-100 dark:bg-violet-900/40 hover:bg-violet-200 dark:hover:bg-violet-900/60 transition-colors disabled:opacity-50"
                    title="Copiar link"
                  >
                    {status === "copied" ? (
                      <Check size={16} className="text-green-600 dark:text-green-400" />
                    ) : (
                      <Copy size={16} className="text-violet-600 dark:text-violet-400" />
                    )}
                  </button>
                  <a
                    href={shareUrl ?? "#"}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-shrink-0 w-11 h-11 flex items-center justify-center rounded-2xl bg-gray-100 dark:bg-slate-800 hover:bg-gray-200 dark:hover:bg-slate-700 transition-colors"
                    title="Abrir link"
                  >
                    <ExternalLink size={15} className="text-gray-500 dark:text-gray-400" />
                  </a>
                </div>
                {status === "copied" && (
                  <p className="text-xs text-green-600 dark:text-green-400 mt-1.5 ml-1">
                    ✓ Link copiado!
                  </p>
                )}
              </div>

              {/* Instruções */}
              <div className="p-3.5 bg-blue-50 dark:bg-blue-900/20 rounded-2xl border border-blue-100 dark:border-blue-800/40">
                <p className="text-xs text-blue-700 dark:text-blue-300 leading-relaxed">
                  <strong>Como usar:</strong> Envie este link para seu psicólogo ou psiquiatra por e-mail ou mensagem.
                  Ele pode ser acessado sem login e permite apenas visualização.
                </p>
              </div>

              {/* Ações de gerenciamento */}
              <div className="flex gap-2 pt-1">
                <button
                  onClick={() => handleGenerate(true)}
                  disabled={busy}
                  className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-2xl border border-gray-200 dark:border-slate-700 text-gray-600 dark:text-gray-300 text-xs font-semibold hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors disabled:opacity-50"
                  title="Gera um novo link, invalidando o anterior"
                >
                  {status === "regenerating" ? (
                    <span className="w-3.5 h-3.5 border-2 border-gray-300 border-t-gray-500 rounded-full animate-spin" />
                  ) : (
                    <RefreshCw size={13} />
                  )}
                  Novo link
                </button>

                <button
                  onClick={handleRevoke}
                  disabled={busy}
                  className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-2xl border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 text-xs font-semibold hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors disabled:opacity-50 ml-auto"
                  title="Desativa o acesso via este link"
                >
                  {status === "revoking" ? (
                    <span className="w-3.5 h-3.5 border-2 border-red-300 border-t-red-500 rounded-full animate-spin" />
                  ) : (
                    <Trash2 size={13} />
                  )}
                  Revogar acesso
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
