import { notFound } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/admin";
import { ShareView } from "@/components/ShareView";
import type { MoodEntry } from "@/types";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ token: string }>;
}

export default async function SharePage({ params }: PageProps) {
  const { token } = await params;

  const admin = createAdminClient();

  // Valida o token e obtém user_id + nome
  const { data: shareToken } = await admin
    .from("share_tokens")
    .select("user_id, user_name")
    .eq("token", token)
    .single();

  if (!shareToken) {
    notFound();
  }

  // Busca entradas dos últimos 90 dias para o dono do token
  const ninetyDaysAgo = new Date();
  ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90);
  const sinceDate = ninetyDaysAgo.toLocaleDateString("sv-SE");

  const { data: entries } = await admin
    .from("mood_entries")
    .select("*")
    .eq("user_id", shareToken.user_id)
    .gte("date", sinceDate)
    .order("date", { ascending: false });

  return (
    <ShareView
      userName={shareToken.user_name as string | null}
      entries={(entries ?? []) as MoodEntry[]}
    />
  );
}
