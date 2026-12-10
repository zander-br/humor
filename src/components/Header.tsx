"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import type { User } from "@supabase/supabase-js";
import { LogOut, ChevronDown, Share2 } from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";
import { ShareModal } from "@/components/ShareModal";

interface HeaderProps {
  user: User;
}

export function Header({ user }: HeaderProps) {
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [showShare, setShowShare] = useState(false);

  const handleLogout = async () => {
    setLoggingOut(true);
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  };

  const avatarUrl = user.user_metadata?.avatar_url as string | undefined;
  const name = (user.user_metadata?.full_name as string) ?? user.email ?? "Usuário";
  const firstName = name.split(" ")[0];

  return (
    <>
    <header className="sticky top-0 z-30 bg-white/70 dark:bg-slate-900/80 backdrop-blur-xl border-b border-white/80 dark:border-slate-700/50 shadow-sm">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between">
        {/* Brand */}
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 bg-gradient-to-br from-violet-500 to-purple-600 rounded-xl flex items-center justify-center shadow-md shadow-violet-100 dark:shadow-violet-900/30">
            <span className="text-lg">🧠</span>
          </div>
          <span className="font-bold text-gray-900 dark:text-white text-lg tracking-tight">
            Humor
          </span>
        </div>

        {/* Right side: theme toggle + user menu */}
        <div className="flex items-center gap-1.5">
          <ThemeToggle />

          {/* User menu */}
          <div className="relative">
            <button
              onClick={() => setMenuOpen((v) => !v)}
              className="flex items-center gap-2.5 bg-white/80 dark:bg-slate-800/80 hover:bg-white dark:hover:bg-slate-700 border border-gray-200/80 dark:border-slate-600/60 rounded-2xl px-3 py-1.5 transition-all shadow-sm hover:shadow group"
            >
              {avatarUrl ? (
                <Image
                  src={avatarUrl}
                  alt={name}
                  width={28}
                  height={28}
                  className="rounded-full ring-2 ring-violet-200 dark:ring-violet-700"
                />
              ) : (
                <div className="w-7 h-7 bg-gradient-to-br from-violet-400 to-purple-500 rounded-full flex items-center justify-center text-white text-xs font-bold">
                  {firstName[0].toUpperCase()}
                </div>
              )}
              <span className="text-sm font-medium text-gray-700 dark:text-gray-200 hidden sm:block">
                {firstName}
              </span>
              <ChevronDown
                size={14}
                className={`text-gray-400 dark:text-gray-500 transition-transform ${menuOpen ? "rotate-180" : ""}`}
              />
            </button>

            {/* Dropdown */}
            {menuOpen && (
              <>
                <div
                  className="fixed inset-0 z-10"
                  onClick={() => setMenuOpen(false)}
                />
                <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-slate-800 rounded-2xl shadow-xl border border-gray-100 dark:border-slate-700 z-20 overflow-hidden animate-slide-up">
                  <div className="p-3 border-b border-gray-100 dark:border-slate-700">
                    <p className="text-sm font-semibold text-gray-800 dark:text-gray-100 truncate">
                      {name}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{user.email}</p>
                  </div>
                  <button
                    onClick={() => {
                      setMenuOpen(false);
                      setShowShare(true);
                    }}
                    className="w-full flex items-center gap-2.5 px-4 py-3 text-sm text-violet-600 dark:text-violet-400 hover:bg-violet-50 dark:hover:bg-violet-900/20 transition-colors"
                  >
                    <Share2 size={15} />
                    Compartilhar com profissional
                  </button>
                  <div className="border-t border-gray-100 dark:border-slate-700 mx-3" />
                  <button
                    onClick={handleLogout}
                    disabled={loggingOut}
                    className="w-full flex items-center gap-2.5 px-4 py-3 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors disabled:opacity-60"
                  >
                    {loggingOut ? (
                      <div className="w-4 h-4 border-2 border-red-300 border-t-red-500 rounded-full animate-spin" />
                    ) : (
                      <LogOut size={15} />
                    )}
                    {loggingOut ? "Saindo..." : "Sair"}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </header>

    {/* Modal de compartilhamento */}
    {showShare && <ShareModal onClose={() => setShowShare(false)} />}
    </>
  );
}
