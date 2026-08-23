"use client";

import { useEffect, useState } from "react";
import { useStore } from "@/lib/store";
import { ViewToggle } from "@/components/ViewToggle";
import {
  EntityPhoto,
  Badge,
  JsonView,
  EmptyState,
  StatusMessage,
  SectionCard,
  Field,
  inputClass,
  btnBase
} from "@/components/Shared";

type Player = {
  id: number;
  fullName: string;
  shortName: string;
  country: string;
  position: string;
  dateOfBirth: string;
  age: number;
  image: string;
};

const emptyForm = {
  fullName: "",
  shortName: "",
  country: "",
  position: "",
  dateOfBirth: "",
  image: ""
};

export default function PlayersPage() {
  const { api, token } = useStore();
  const [players, setPlayers] = useState<Player[]>([]);
  const [mode, setMode] = useState<"cards" | "json">("cards");
  const [loading, setLoading] = useState(false);
  const [searchName, setSearchName] = useState("");

  const [form, setForm] = useState({ ...emptyForm });
  const [creating, setCreating] = useState(false);
  const [createStatus, setCreateStatus] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const [editingId, setEditingId] = useState<number | null>(null);
  const [editForm, setEditForm] = useState({ ...emptyForm });
  const [editStatus, setEditStatus] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  async function loadPlayers() {
    setLoading(true);
    const res = await api("GET", "/players?page=0&size=10000");
    const list = res.ok ? res.data?.content ?? res.data ?? [] : [];
    setPlayers(list);
    setLoading(false);
  }

  useEffect(() => {
    loadPlayers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleSearch() {
    if (!searchName.trim()) return loadPlayers();
    setLoading(true);
    const res = await api("GET", `/players/search?name=${encodeURIComponent(searchName.trim())}`);
    setPlayers(res.ok ? res.data ?? [] : []);
    setLoading(false);
  }

  async function handleCreate() {
    setCreating(true);
    setCreateStatus(null);
    const res = await api("POST", "/players/create", form);
    if (res.ok) {
      setCreateStatus({ type: "ok", text: "Player criado com sucesso." });
      setForm({ ...emptyForm });
      loadPlayers();
    } else {
      setCreateStatus({ type: "err", text: JSON.stringify(res.data) });
    }
    setCreating(false);
  }

  function startEdit(p: Player) {
    setEditingId(p.id);
    setEditStatus(null);
    setEditForm({
      fullName: p.fullName || "",
      shortName: p.shortName || "",
      country: p.country || "",
      position: p.position || "",
      dateOfBirth: p.dateOfBirth || "",
      image: p.image || ""
    });
  }

  async function handleUpdate(id: number) {
    const res = await api("PUT", `/players/update/${id}`, editForm);
    if (res.ok) {
      setEditStatus({ type: "ok", text: "Atualizado." });
      loadPlayers();
      setTimeout(() => setEditingId(null), 500);
    } else {
      setEditStatus({ type: "err", text: JSON.stringify(res.data) });
    }
  }

  async function handleDelete(id: number) {
    if (!confirm(`Excluir player #${id}? Essa ação não pode ser desfeita.`)) return;
    await api("DELETE", `/players/delete/${id}`);
    loadPlayers();
  }

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl tracking-wide">Players</h1>
          <p className="mt-1 text-[13px] text-muted">Elenco geral cadastrado na API</p>
        </div>
        <ViewToggle mode={mode} onChange={setMode} />
      </div>

      {!token && (
        <StatusMessage
          status={{ type: "err", text: "Você não está logado — algumas ações vão retornar 401/403." }}
        />
      )}

      <SectionCard title="Criar novo player" subtitle="Preenche os campos e envia pro /players/create">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <Field label="Nome completo">
            <input className={inputClass} value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} placeholder="Kylian Mbappé" />
          </Field>
          <Field label="Nome curto">
            <input className={inputClass} value={form.shortName} onChange={(e) => setForm({ ...form, shortName: e.target.value })} placeholder="Mbappé" />
          </Field>
          <Field label="País">
            <input className={inputClass} value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} placeholder="France" />
          </Field>
          <Field label="Posição">
            <input className={inputClass} value={form.position} onChange={(e) => setForm({ ...form, position: e.target.value })} placeholder="Forward" />
          </Field>
          <Field label="Data de nascimento">
            <input type="date" className={inputClass} value={form.dateOfBirth} onChange={(e) => setForm({ ...form, dateOfBirth: e.target.value })} />
          </Field>
          <Field label="URL da imagem">
            <input className={inputClass} value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} placeholder="https://..." />
          </Field>
        </div>
        <div className="mt-4 flex items-center gap-3">
          <button disabled={creating} onClick={handleCreate} className={`${btnBase} bg-pitch text-chalk`}>
            {creating ? "Criando..." : "+ Criar player"}
          </button>
        </div>
        {createStatus && <div className="mt-3"><StatusMessage status={createStatus} /></div>}
      </SectionCard>

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <input
          className={inputClass + " max-w-xs"}
          placeholder="Buscar por nome..."
          value={searchName}
          onChange={(e) => setSearchName(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSearch()}
        />
        <button onClick={handleSearch} className={`${btnBase} bg-panel2 border border-border text-text`}>
          Buscar
        </button>
        <button onClick={loadPlayers} className={`${btnBase} bg-panel2 border border-border text-text`}>
          ↻ Recarregar tudo
        </button>
      </div>

      {loading ? (
        <EmptyState>Carregando...</EmptyState>
      ) : players.length === 0 ? (
        <EmptyState>Nenhum player encontrado.</EmptyState>
      ) : mode === "json" ? (
        <JsonView data={players} />
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {players.map((p) => (
            <div key={p.id} className="overflow-hidden rounded-xl border border-border bg-panel">
              <EntityPhoto src={p.image} alt={p.fullName || p.shortName} />
              <div className="flex flex-col gap-1.5 p-3">
                <div className="text-[13px] font-semibold">{p.fullName || p.shortName}</div>
                <div className="text-[11px] text-muted">
                  {p.country}
                  {p.age ? ` · ${p.age} anos` : ""}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {p.position && <Badge>{p.position}</Badge>}
                  <Badge tone="id">#{p.id}</Badge>
                </div>
              </div>

              {editingId === p.id ? (
                <div className="border-t border-border p-3">
                  <div className="grid gap-2">
                    <input className={inputClass} value={editForm.fullName} onChange={(e) => setEditForm({ ...editForm, fullName: e.target.value })} placeholder="Nome completo" />
                    <input className={inputClass} value={editForm.shortName} onChange={(e) => setEditForm({ ...editForm, shortName: e.target.value })} placeholder="Nome curto" />
                    <input className={inputClass} value={editForm.country} onChange={(e) => setEditForm({ ...editForm, country: e.target.value })} placeholder="País" />
                    <input className={inputClass} value={editForm.position} onChange={(e) => setEditForm({ ...editForm, position: e.target.value })} placeholder="Posição" />
                    <input type="date" className={inputClass} value={editForm.dateOfBirth} onChange={(e) => setEditForm({ ...editForm, dateOfBirth: e.target.value })} />
                    <input className={inputClass} value={editForm.image} onChange={(e) => setEditForm({ ...editForm, image: e.target.value })} placeholder="URL da imagem" />
                  </div>
                  {editStatus && <div className="mt-2"><StatusMessage status={editStatus} /></div>}
                  <div className="mt-2 flex gap-2">
                    <button onClick={() => handleUpdate(p.id)} className={`${btnBase} bg-amber text-[#26241a]`}>Salvar</button>
                    <button onClick={() => setEditingId(null)} className={`${btnBase} bg-panel2 border border-border text-text`}>Cancelar</button>
                  </div>
                </div>
              ) : (
                <div className="flex gap-2 border-t border-border p-2.5">
                  <button onClick={() => startEdit(p)} className={`${btnBase} flex-1 justify-center bg-panel2 border border-border text-text`}>
                    Editar
                  </button>
                  <button onClick={() => handleDelete(p.id)} className={`${btnBase} flex-1 justify-center bg-danger text-white`}>
                    Excluir
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
