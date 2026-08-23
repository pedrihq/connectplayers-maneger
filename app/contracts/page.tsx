"use client";

import { useEffect, useState } from "react";
import { useStore } from "@/lib/store";
import { ViewToggle } from "@/components/ViewToggle";
import {
  Badge,
  JsonView,
  EmptyState,
  StatusMessage,
  SectionCard,
  Field,
  inputClass,
  btnBase
} from "@/components/Shared";

type Contract = {
  id: number;
  startDate: string;
  endDate: string;
  player: { id: number; fullName: string; shortName: string };
  club: { id: number; fullName: string; shortName: string };
};

type Option = { id: number; label: string };

export default function ContractsPage() {
  const { api, token } = useStore();
  const [contracts, setContracts] = useState<Contract[]>([]);
  const [mode, setMode] = useState<"cards" | "json">("cards");
  const [loading, setLoading] = useState(false);

  const [players, setPlayers] = useState<Option[]>([]);
  const [clubs, setClubs] = useState<Option[]>([]);

  const [form, setForm] = useState({ playerId: "", clubId: "", startDate: "", endDate: "" });
  const [creating, setCreating] = useState(false);
  const [createStatus, setCreateStatus] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const [searchPlayerId, setSearchPlayerId] = useState("");

  async function loadContracts() {
    setLoading(true);
    const res = await api("GET", "/contract");
    setContracts(res.ok ? res.data ?? [] : []);
    setLoading(false);
  }

  async function loadOptions() {
    const [p, c] = await Promise.all([
      api("GET", "/players?page=0&size=200"),
      api("GET", "/clubs")
    ]);
    const playerList = p.ok ? p.data?.content ?? p.data ?? [] : [];
    const clubList = c.ok ? c.data ?? [] : [];
    setPlayers(playerList.map((pl: any) => ({ id: pl.id, label: pl.fullName || pl.shortName })));
    setClubs(clubList.map((cl: any) => ({ id: cl.id, label: cl.fullName || cl.shortName })));
  }

  useEffect(() => {
    loadContracts();
    loadOptions();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleCreate() {
    if (!form.playerId || !form.clubId || !form.startDate || !form.endDate) {
      setCreateStatus({ type: "err", text: "Preenche todos os campos." });
      return;
    }
    setCreating(true);
    setCreateStatus(null);
    const res = await api("POST", "/contract/create", {
      playerId: Number(form.playerId),
      clubId: Number(form.clubId),
      startDate: form.startDate,
      endDate: form.endDate
    });
    if (res.ok) {
      setCreateStatus({ type: "ok", text: "Contrato criado com sucesso." });
      setForm({ playerId: "", clubId: "", startDate: "", endDate: "" });
      loadContracts();
    } else {
      setCreateStatus({ type: "err", text: JSON.stringify(res.data) });
    }
    setCreating(false);
  }

  async function handleSearchByPlayer() {
    if (!searchPlayerId.trim()) return loadContracts();
    setLoading(true);
    const res = await api("GET", `/contract/player/${searchPlayerId.trim()}`);
    setContracts(res.ok ? res.data ?? [] : []);
    setLoading(false);
  }

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl tracking-wide">Contracts</h1>
          <p className="mt-1 text-[13px] text-muted">Vínculos entre players e clubs</p>
        </div>
        <ViewToggle mode={mode} onChange={setMode} />
      </div>

      {!token && (
        <StatusMessage
          status={{ type: "err", text: "Você não está logado — algumas ações vão retornar 401/403." }}
        />
      )}

      <SectionCard title="Criar novo contrato" subtitle="Escolhe player, club e o período">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Field label="Player">
            <select
              className={inputClass}
              value={form.playerId}
              onChange={(e) => setForm({ ...form, playerId: e.target.value })}
            >
              <option value="">Selecione...</option>
              {players.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label} (#{p.id})
                </option>
              ))}
            </select>
          </Field>
          <Field label="Club">
            <select
              className={inputClass}
              value={form.clubId}
              onChange={(e) => setForm({ ...form, clubId: e.target.value })}
            >
              <option value="">Selecione...</option>
              {clubs.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label} (#{c.id})
                </option>
              ))}
            </select>
          </Field>
          <Field label="Início">
            <input type="date" className={inputClass} value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} />
          </Field>
          <Field label="Fim">
            <input type="date" className={inputClass} value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} />
          </Field>
        </div>
        <div className="mt-4 flex items-center gap-3">
          <button disabled={creating} onClick={handleCreate} className={`${btnBase} bg-pitch text-chalk`}>
            {creating ? "Criando..." : "+ Criar contrato"}
          </button>
          <button onClick={loadOptions} className={`${btnBase} bg-panel2 border border-border text-text`}>
            ↻ Recarregar players/clubs
          </button>
        </div>
        {createStatus && <div className="mt-3"><StatusMessage status={createStatus} /></div>}
      </SectionCard>

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <input
          className={inputClass + " max-w-xs"}
          placeholder="Buscar por playerId..."
          value={searchPlayerId}
          onChange={(e) => setSearchPlayerId(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSearchByPlayer()}
        />
        <button onClick={handleSearchByPlayer} className={`${btnBase} bg-panel2 border border-border text-text`}>
          Buscar
        </button>
        <button onClick={loadContracts} className={`${btnBase} bg-panel2 border border-border text-text`}>
          ↻ Recarregar tudo
        </button>
      </div>

      {loading ? (
        <EmptyState>Carregando...</EmptyState>
      ) : contracts.length === 0 ? (
        <EmptyState>Nenhum contrato encontrado.</EmptyState>
      ) : mode === "json" ? (
        <JsonView data={contracts} />
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {contracts.map((c) => {
            const active = c.endDate ? new Date(c.endDate) > new Date() : true;
            return (
              <div key={c.id} className="rounded-xl border border-border bg-panel p-4">
                <div className="mb-2 flex items-center justify-between">
                  <Badge tone={active ? "active" : "expired"}>{active ? "Ativo" : "Expirado"}</Badge>
                  <Badge tone="id">#{c.id}</Badge>
                </div>
                <div className="text-[13px] font-semibold">
                  {c.player?.fullName || c.player?.shortName || `Player #${(c as any).playerId}`}
                </div>
                <div className="mt-0.5 text-[12px] text-pitch-bright">
                  → {c.club?.fullName || c.club?.shortName || `Club #${(c as any).clubId}`}
                </div>
                <div className="mt-2 text-[11px] text-muted">
                  {c.startDate} até {c.endDate}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
