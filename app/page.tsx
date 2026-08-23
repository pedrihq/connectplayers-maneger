"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useStore } from "@/lib/store";

const SECTIONS = [
  { href: "/players", label: "Players", desc: "Elenco geral", icon: "◉" },
  { href: "/clubs", label: "Clubs", desc: "Clubes cadastrados", icon: "◆" },
  { href: "/squads", label: "Squads", desc: "Elenco por temporada", icon: "▦" },
  { href: "/contracts", label: "Contracts", desc: "Vínculos player ↔ club", icon: "▤" },
  { href: "/users", label: "Users", desc: "Usuários registrados", icon: "☺" }
];

export default function DashboardPage() {
  const { api, token, baseUrl } = useStore();
  const [counts, setCounts] = useState<Record<string, number | null>>({
    players: null,
    clubs: null,
    contracts: null,
    users: null,
    squads: null
  });
  const [loading, setLoading] = useState(false);

  async function refresh() {
    setLoading(true);
    const [p, c, ct, u, sq] = await Promise.all([
      api("GET", "/players?page=0&size=1"),
      api("GET", "/clubs"),
      api("GET", "/contract"),
      api("GET", "/users"),
      api("GET", "/squad")
    ]);
    setCounts({
      players: p.ok ? p.data?.totalElements ?? (p.data?.content ?? p.data ?? []).length : null,
      clubs: c.ok ? (c.data ?? []).length : null,
      contracts: ct.ok ? (ct.data ?? []).length : null,
      users: u.ok ? (u.data ?? []).length : null,
      squads: sq.ok ? (sq.data ?? []).length : null
    });
    setLoading(false);
  }

  useEffect(() => {
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-widest text-pitch-bright">
            painel de administração
          </p>
          <h1 className="mt-1 font-display text-3xl tracking-wide">Dashboard</h1>
          <p className="mt-1 text-[13px] text-muted">
            {token ? "Autenticado" : "Não autenticado"} · API em{" "}
            <span className="font-mono text-text">{baseUrl}</span>
          </p>
        </div>
        <button
          onClick={refresh}
          className="rounded-md border border-border bg-panel2 px-3.5 py-2 text-[12px] font-semibold text-text hover:opacity-90"
        >
          {loading ? "Atualizando..." : "↻ Atualizar contagens"}
        </button>
      </div>

      <div className="mb-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {[
          { key: "players", label: "Players" },
          { key: "clubs", label: "Clubs" },
          { key: "squads", label: "Squads" },
          { key: "contracts", label: "Contracts" },
          { key: "users", label: "Users" }
        ].map((s) => (
          <div key={s.key} className="rounded-xl border border-border bg-panel p-4">
            <div className="font-display text-3xl tracking-wide text-pitch-bright">
              {counts[s.key] ?? "—"}
            </div>
            <div className="mt-1 text-[11px] uppercase tracking-wide text-muted">{s.label}</div>
          </div>
        ))}
      </div>

      {!token && (
        <div className="mb-8 rounded-xl border border-amber/30 bg-amber/10 p-4 text-[13px]">
          Você ainda não fez login —{" "}
          <Link href="/login" className="font-semibold text-amber underline">
            entra aqui
          </Link>{" "}
          antes de criar ou editar registros nas seções abaixo.
        </div>
      )}

      <h2 className="mb-3 font-display text-lg tracking-wide">Seções</h2>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {SECTIONS.map((s) => (
          <Link
            key={s.href}
            href={s.href}
            className="group rounded-xl border border-border bg-panel p-5 transition-colors hover:border-pitch"
          >
            <div className="mb-2 flex h-9 w-9 items-center justify-center rounded-lg bg-panel2 text-lg text-pitch-bright group-hover:bg-pitch group-hover:text-chalk">
              {s.icon}
            </div>
            <div className="font-display text-base tracking-wide">{s.label}</div>
            <div className="mt-0.5 text-[12px] text-muted">{s.desc}</div>
          </Link>
        ))}
      </div>
    </div>
  );
}
