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

type Club = {
  id: number;
  shortName: string;
  fullName: string;
  country: string;
  image: string;
};

const emptyForm = { shortName: "", fullName: "", country: "", image: "" };

export default function ClubsPage() {
  const { api, token } = useStore();
  const [clubs, setClubs] = useState<Club[]>([]);
  const [mode, setMode] = useState<"cards" | "json">("cards");
  const [loading, setLoading] = useState(false);
  const [searchName, setSearchName] = useState("");

  const [form, setForm] = useState({ ...emptyForm });
  const [creating, setCreating] = useState(false);
  const [createStatus, setCreateStatus] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const [editingId, setEditingId] = useState<number | null>(null);
  const [editForm, setEditForm] = useState({ ...emptyForm });
  const [editStatus, setEditStatus] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  async function loadClubs() {
    setLoading(true);
    const res = await api("GET", "/clubs");
    setClubs(res.ok ? res.data ?? [] : []);
    setLoading(false);
  }

  useEffect(() => {
    loadClubs();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleSearch() {
    if (!searchName.trim()) return loadClubs();
    setLoading(true);
    const res = await api("GET", `/clubs/search?name=${encodeURIComponent(searchName.trim())}`);
    setClubs(res.ok ? (Array.isArray(res.data) ? res.data : [res.data]) : []);
    setLoading(false);
  }

  async function handleCreate() {
    setCreating(true);
    setCreateStatus(null);
    const res = await api("POST", "/clubs/create", form);
    if (res.ok) {
      setCreateStatus({ type: "ok", text: "Club criado com sucesso." });
      setForm({ ...emptyForm });
      loadClubs();
    } else {
      setCreateStatus({ type: "err", text: JSON.stringify(res.data) });
    }
    setCreating(false);
  }

  function startEdit(c: Club) {
    setEditingId(c.id);
    setEditStatus(null);
    setEditForm({
      shortName: c.shortName || "",
      fullName: c.fullName || "",
      country: c.country || "",
      image: c.image || ""
    });
  }

  async function handleUpdate(id: number) {
    const res = await api("PUT", `/clubs/update/${id}`, editForm);
    if (res.ok) {
      setEditStatus({ type: "ok", text: "Atualizado." });
      loadClubs();
      setTimeout(() => setEditingId(null), 500);
    } else {
      setEditStatus({ type: "err", text: JSON.stringify(res.data) });
    }
  }

  async function handleDelete(id: number) {
    if (!confirm(`Excluir club #${id}? Essa ação não pode ser desfeita.`)) return;
    await api("DELETE", `/clubs/delete/${id}`);
    loadClubs();
  }

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl tracking-wide">Clubs</h1>
          <p className="mt-1 text-[13px] text-muted">Clubes cadastrados na API</p>
        </div>
        <ViewToggle mode={mode} onChange={setMode} />
      </div>

      {!token && (
        <StatusMessage
          status={{ type: "err", text: "Você não está logado — algumas ações vão retornar 401/403." }}
        />
      )}

      <SectionCard title="Criar novo club" subtitle="Preenche os campos e envia pro /clubs/create">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Field label="Nome curto">
            <input className={inputClass} value={form.shortName} onChange={(e) => setForm({ ...form, shortName: e.target.value })} placeholder="FCB" />
          </Field>
          <Field label="Nome completo">
            <input className={inputClass} value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} placeholder="FC Barcelona" />
          </Field>
          <Field label="País">
            <input className={inputClass} value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} placeholder="Spain" />
          </Field>
          <Field label="URL da imagem">
            <input className={inputClass} value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} placeholder="https://..." />
          </Field>
        </div>
        <div className="mt-4 flex items-center gap-3">
          <button disabled={creating} onClick={handleCreate} className={`${btnBase} bg-pitch text-chalk`}>
            {creating ? "Criando..." : "+ Criar club"}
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
        <button onClick={loadClubs} className={`${btnBase} bg-panel2 border border-border text-text`}>
          ↻ Recarregar tudo
        </button>
      </div>

      {loading ? (
        <EmptyState>Carregando...</EmptyState>
      ) : clubs.length === 0 ? (
        <EmptyState>Nenhum club encontrado.</EmptyState>
      ) : mode === "json" ? (
        <JsonView data={clubs} />
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {clubs.map((c) => (
            <div key={c.id} className="overflow-hidden rounded-xl border border-border bg-panel">
              <EntityPhoto src={c.image} alt={c.fullName || c.shortName} />
              <div className="flex flex-col gap-1.5 p-3">
                <div className="text-[13px] font-semibold">{c.fullName || c.shortName}</div>
                <div className="text-[11px] text-muted">{c.country}</div>
                <div className="flex flex-wrap gap-1.5">
                  {c.shortName && <Badge>{c.shortName}</Badge>}
                  <Badge tone="id">#{c.id}</Badge>
                </div>
              </div>

              {editingId === c.id ? (
                <div className="border-t border-border p-3">
                  <div className="grid gap-2">
                    <input className={inputClass} value={editForm.shortName} onChange={(e) => setEditForm({ ...editForm, shortName: e.target.value })} placeholder="Nome curto" />
                    <input className={inputClass} value={editForm.fullName} onChange={(e) => setEditForm({ ...editForm, fullName: e.target.value })} placeholder="Nome completo" />
                    <input className={inputClass} value={editForm.country} onChange={(e) => setEditForm({ ...editForm, country: e.target.value })} placeholder="País" />
                    <input className={inputClass} value={editForm.image} onChange={(e) => setEditForm({ ...editForm, image: e.target.value })} placeholder="URL da imagem" />
                  </div>
                  {editStatus && <div className="mt-2"><StatusMessage status={editStatus} /></div>}
                  <div className="mt-2 flex gap-2">
                    <button onClick={() => handleUpdate(c.id)} className={`${btnBase} bg-amber text-[#26241a]`}>Salvar</button>
                    <button onClick={() => setEditingId(null)} className={`${btnBase} bg-panel2 border border-border text-text`}>Cancelar</button>
                  </div>
                </div>
              ) : (
                <div className="flex gap-2 border-t border-border p-2.5">
                  <button onClick={() => startEdit(c)} className={`${btnBase} flex-1 justify-center bg-panel2 border border-border text-text`}>
                    Editar
                  </button>
                  <button onClick={() => handleDelete(c.id)} className={`${btnBase} flex-1 justify-center bg-danger text-white`}>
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
