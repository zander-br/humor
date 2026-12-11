import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Dashboard } from "@/components/Dashboard";
import type { MoodEntry } from "@/types";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  // Fetch all mood entries for this user (last 90 days)
  const ninetyDaysAgo = new Date();
  ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90);
  const sinceDate = ninetyDaysAgo.toLocaleDateString("sv-SE");

  const { data: entries, error } = await supabase
    .from("mood_entries")
    .select("*")
    .eq("user_id", user.id)
    .gte("date", sinceDate)
    .order("date", { ascending: false });

  if (error) {
    console.error("Error fetching mood entries:", error);
  }

  const allEntries: MoodEntry[] = (entries ?? []) as MoodEntry[];

  // Check if there's an entry for today
  const today = new Date().toLocaleDateString("sv-SE");
  const todayEntry = allEntries.find((e) => e.date === today) ?? null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-50 via-purple-50 to-indigo-50 dark:from-slate-950 dark:via-violet-950 dark:to-slate-950 transition-colors duration-300">
      <Dashboard user={user} entries={allEntries} todayEntry={todayEntry} />
    </div>
  );
}
