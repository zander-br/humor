import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Expõe SUPABASE_URL e SUPABASE_ANON_KEY para o bundle do navegador e middleware
  // sem exigir prefixo NEXT_PUBLIC_, mantendo fallback caso NEXT_PUBLIC_* exista.
  env: {
    SUPABASE_URL: (
      process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL
    )?.trim(),
    SUPABASE_ANON_KEY: (
      process.env.SUPABASE_ANON_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    )?.trim(),
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "lh3.googleusercontent.com",
      },
    ],
  },
};

export default nextConfig;
