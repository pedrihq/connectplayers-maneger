"use client";

import { useEffect, useState } from "react";
import { useStore } from "@/lib/store";
import { ViewToggle } from "@/components/ViewToggle";
import { Badge, JsonView, EmptyState, StatusMessage, Initials } from "@/components/Shared";

type User = { id: number; name: string; email: string };

export default function UsersPage() {
  const { api, token } = useStore();
  const [users, setUsers] = useState<User[]>([]);
  const [mode, setMode] = useState<"cards" | "json">("cards");
  const [loading, setLoading] = useState(false);

  async function loadUsers() {
    setLoading(true);
    const res = await api("GET", "/users");
    setUsers(res.ok ? res.data ?? [] : []);
    setLoading(false);
  }

  useEffect(() => {
    loadUsers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl tracking-wide">Users</h1>
          <p className="mt-1 text-[13px] text-muted">
            Usuários registrados — esta seção da API só tem leitura (sem criar/editar/excluir pelo endpoint atual)
          </p>
        </div>
        <ViewToggle mode={mode} onChange={setMode} />
      </div>

      {!token && (
        <StatusMessage
          status={{ type: "err", text: "Você não está logado — a listagem pode retornar 401/403." }}
        />
      )}

      <button
        onClick={loadUsers}
        className="mb-4 rounded-md border border-border bg-panel2 px-3.5 py-2 text-[12px] font-semibold text-text hover:opacity-90"
      >
        ↻ Recarregar
      </button>

      {loading ? (
        <EmptyState>Carregando...</EmptyState>
      ) : users.length === 0 ? (
        <EmptyState>Nenhum usuário encontrado.</EmptyState>
      ) : mode === "json" ? (
        <JsonView data={users} />
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {users.map((u) => (
            <div key={u.id} className="flex items-center gap-3 rounded-xl border border-border bg-panel p-3">
              <div className="h-11 w-11 shrink-0 overflow-hidden rounded-full">
                <Initials name={u.name || u.email} />
              </div>
              <div className="min-w-0">
                <div className="truncate text-[13px] font-semibold">{u.name}</div>
                <div className="truncate text-[11px] text-muted">{u.email}</div>
                <Badge tone="id">#{u.id}</Badge>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
