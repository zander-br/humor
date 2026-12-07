import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Humor – Rastreador de Bem-Estar",
  description:
    "Acompanhe seu humor e bem-estar mental dia a dia com check-ins rápidos e visualizações intuitivas.",
  icons: {
    icon: "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>🧠</text></svg>",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <body className="antialiased min-h-screen bg-gradient-to-br from-violet-50 via-purple-50 to-indigo-50">
        {children}
      </body>
    </html>
  );
}
