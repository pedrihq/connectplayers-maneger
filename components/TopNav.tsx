"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { useStore } from "@/lib/store";

const LINKS = [
  { href: "/", label: "Dashboard" },
  { href: "/players", label: "Players" },
  { href: "/clubs", label: "Clubs" },
  { href: "/squads", label: "Squads" },
  { href: "/contracts", label: "Contracts" },
  { href: "/users", label: "Users" }
];

export function TopNav() {
  const pathname = usePathname();
  const { token, userEmail, baseUrl, setBaseUrl, logout } = useStore();
  const [showSettings, setShowSettings] = useState(false);
  const [urlDraft, setUrlDraft] = useState(baseUrl);

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-panel/95 backdrop-blur">
      <div className="mx-auto flex max-w-[1400px] items-center gap-6 px-6 py-3">
        <Link href="/" className="flex items-center gap-2 shrink-0">
          <span className="flex h-8 w-8 items-center justify-center rounded-md bg-gradient-to-br from-pitch to-pitch-deep font-display text-sm font-bold text-chalk">
            CP
          </span>
          <span className="font-display text-lg tracking-wide text-chalk">
            CONNECT<span className="text-pitch-bright">PLAYERS</span>
          </span>
          <span className="hidden font-mono text-[10px] uppercase tracking-widest text-muted sm:inline">
            manager
          </span>
        </Link>

        <nav className="flex flex-1 items-center gap-1 overflow-x-auto">
          {LINKS.map((link) => {
            const active = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`whitespace-nowrap rounded-md px-3 py-1.5 text-[13px] font-semibold transition-colors ${
                  active
                    ? "bg-pitch text-chalk"
                    : "text-muted hover:bg-panel2 hover:text-text"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="relative flex shrink-0 items-center gap-2">
          {token ? (
            <div className="flex items-center gap-2 rounded-md border border-pitch/40 bg-pitch/10 px-3 py-1.5 text-[11px]">
              <span className="h-1.5 w-1.5 rounded-full bg-pitch-bright" />
              <span className="text-muted">{userEmail}</span>
              <button
                onClick={logout}
                className="ml-1 text-danger hover:underline"
              >
                sair
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              className="rounded-md bg-pitch px-3 py-1.5 text-[12px] font-semibold text-chalk hover:opacity-90"
            >
              Entrar
            </Link>
          )}

          <button
            onClick={() => {
              setUrlDraft(baseUrl);
              setShowSettings((s) => !s);
            }}
            className="rounded-md border border-border bg-panel2 px-2.5 py-1.5 text-[12px] text-muted hover:text-text"
            title="Configurar Base URL da API"
          >
            ⚙
          </button>

          {showSettings && (
            <div className="absolute right-0 top-11 w-80 rounded-lg border border-border bg-panel p-3 shadow-xl">
              <label className="mb-1 block text-[10px] uppercase tracking-wide text-muted">
                Base URL da API
              </label>
              <input
                value={urlDraft}
                onChange={(e) => setUrlDraft(e.target.value)}
                className="w-full rounded-md border border-border bg-panel2 px-2 py-1.5 font-mono text-[11px] text-text outline-none"
              />
              <div className="mt-2 flex justify-end gap-2">
                <button
                  onClick={() => setShowSettings(false)}
                  className="rounded-md px-2.5 py-1 text-[11px] text-muted hover:text-text"
                >
                  Cancelar
                </button>
                <button
                  onClick={() => {
                    setBaseUrl(urlDraft);
                    setShowSettings(false);
                  }}
                  className="rounded-md bg-pitch px-2.5 py-1 text-[11px] font-semibold text-chalk"
                >
                  Salvar
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
