import type { Metadata } from "next";
import "./globals.css";
import { StoreProvider } from "@/lib/store";
import { TopNav } from "@/components/TopNav";

export const metadata: Metadata = {
  title: "ConnectPlayers Manager",
  description: "Painel de administração e testes da API ConnectPlayers"
};

export default function RootLayout({
  children
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR">
      <body className="min-h-screen bg-bg font-body text-text bg-pitch-lines">
        <StoreProvider>
          <TopNav />
          <main className="mx-auto max-w-[1400px] px-6 py-8">{children}</main>
        </StoreProvider>
      </body>
    </html>
  );
}
