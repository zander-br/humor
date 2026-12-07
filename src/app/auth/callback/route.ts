import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = searchParams.get("next") ?? "/dashboard";

  // Determine the public host for redirects (Vercel proxies the request,
  // so request.url can be the internal URL — use x-forwarded-host instead)
  const forwardedHost = request.headers.get("x-forwarded-host");
  const isLocalEnv = process.env.NODE_ENV === "development";
  const publicOrigin = isLocalEnv
    ? origin
    : forwardedHost
    ? `https://${forwardedHost}`
    : origin;

  if (!code) {
    console.error("[auth/callback] No code in URL:", request.url);
    return NextResponse.redirect(
      `${publicOrigin}/login?error=auth_callback_failed&reason=no_code`
    );
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.exchangeCodeForSession(code);

  if (error) {
    console.error(
      "[auth/callback] exchangeCodeForSession failed:",
      error.message,
      "| status:", error.status,
      "| name:", error.name
    );
    return NextResponse.redirect(
      `${publicOrigin}/login?error=auth_callback_failed&reason=${encodeURIComponent(error.message)}`
    );
  }

  return NextResponse.redirect(`${publicOrigin}${next}`);
}
