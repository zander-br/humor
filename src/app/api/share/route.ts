import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

/** GET /api/share — retorna o token atual do usuário (ou null) */
export async function GET() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const admin = createAdminClient();
  const { data } = await admin
    .from("share_tokens")
    .select("token, created_at")
    .eq("user_id", user.id)
    .single();

  return NextResponse.json({ token: data?.token ?? null });
}

/** POST /api/share — cria um token (ou retorna o existente). Body: { regenerate?: boolean } */
export async function POST(req: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json().catch(() => ({})) as { regenerate?: boolean };
  const regenerate = body.regenerate === true;

  const admin = createAdminClient();
  const userName =
    (user.user_metadata?.full_name as string) ?? user.email ?? "Usuário";

  if (regenerate) {
    // Remove token existente para forçar geração de novo UUID
    await admin.from("share_tokens").delete().eq("user_id", user.id);
  }

  // Verifica se já existe token (sem regeneração)
  if (!regenerate) {
    const { data: existing } = await admin
      .from("share_tokens")
      .select("token")
      .eq("user_id", user.id)
      .single();

    if (existing) {
      return NextResponse.json({ token: existing.token });
    }
  }

  // Cria novo token
  const { data, error } = await admin
    .from("share_tokens")
    .insert({ user_id: user.id, user_name: userName })
    .select("token")
    .single();

  if (error) {
    console.error("Error creating share token:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ token: data.token });
}

/** DELETE /api/share — revoga o token do usuário */
export async function DELETE() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const admin = createAdminClient();
  await admin.from("share_tokens").delete().eq("user_id", user.id);

  return NextResponse.json({ success: true });
}
