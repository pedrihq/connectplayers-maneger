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
  Field,
  inputClass,
  btnBase
} from "@/components/Shared";

type PlayerSimple = {
  id: number;
  shortName: string;
  country: string;
  position: string;
  age: number;
  image: string;
};

type Squad = {
  club: { id: number; shortName: string; fullName: string; country: string; image: string };
  season: string;
  players: PlayerSimple[];
};

type Option = { id: number; label: string };

export default function SquadsPage() {
  const { api } = useStore();
  const [squads, setSquads] = useState<Squad[]>([]);
  const [mode, setMode] = useState<"cards" | "json">("cards");
  const [loading, setLoading] = useState(false);
  const [tab, setTab] = useState<"all" | "current" | "custom">("all");

  const [clubs, setClubs] = useState<Option[]>([]);
  const [customClubId, setCustomClubId] = useState("");
  const [customSeason, setCustomSeason] = useState("2024.1");
  const [customStatus, setCustomStatus] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  async function loadAll() {
    setLoading(true);
    const res = await api("GET", "/squad");
    setSquads(res.ok ? res.data ?? [] : []);
    setLoading(false);
  }

  async function loadCurrent() {
    setLoading(true);
    const res = await api("GET", "/squad/current");
    setSquads(res.ok ? res.data ?? [] : []);
    setLoading(false);
  }

  async function loadByClubSeason() {
    if (!customClubId || !customSeason.trim()) {
      setCustomStatus({ type: "err", text: "Escolhe o club e informa a temporada (ex: 2024.1)." });
      return;
    }
    setLoading(true);
    setCustomStatus(null);
    const res = await api("GET", `/squad/${customClubId}/season?year=${encodeURIComponent(customSeason.trim())}`);
    if (res.ok) {
      setSquads(res.data ? [res.data] : []);
    } else {
      setSquads([]);
      setCustomStatus({ type: "err", text: JSON.stringify(res.data) });
    }
    setLoading(false);
  }

  async function loadClubOptions() {
    const res = await api("GET", "/clubs");
    const list = res.ok ? res.data ?? [] : [];
    setClubs(list.map((c: any) => ({ id: c.id, label: c.fullName || c.shortName })));
  }

  useEffect(() => {
    loadAll();
    loadClubOptions();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function selectTab(t: "all" | "current" | "custom") {
    setTab(t);
    if (t === "all") loadAll();
    if (t === "current") loadCurrent();
  }

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl tracking-wide">Squads</h1>
          <p className="mt-1 text-[13px] text-muted">
            Elenco de cada club por temporada — endpoints <code className="font-mono text-pitch-bright">/squad</code>,{" "}
            <code className="font-mono text-pitch-bright">/squad/current</code> e{" "}
            <code className="font-mono text-pitch-bright">/squad/{"{id}"}/season</code>
          </p>
        </div>
        <ViewToggle mode={mode} onChange={setMode} />
      </div>

      <div className="mb-5 inline-flex rounded-md border border-border bg-panel2 p-0.5">
        {[
          { key: "all", label: "Todos" },
          { key: "current", label: "Atuais" },
          { key: "custom", label: "Por club + temporada" }
        ].map((t) => (
          <button
            key={t.key}
            onClick={() => selectTab(t.key as any)}
            className={`rounded px-3.5 py-1.5 text-[12px] font-semibold transition-colors ${
              tab === t.key ? "bg-pitch text-chalk" : "text-muted hover:text-text"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "custom" && (
        <div className="mb-6 rounded-xl border border-border bg-panel p-5">
          <div className="grid gap-3 sm:grid-cols-3">
            <Field label="Club">
              <select className={inputClass} value={customClubId} onChange={(e) => setCustomClubId(e.target.value)}>
                <option value="">Selecione...</option>
                {clubs.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label} (#{c.id})
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Temporada (ano.semestre)">
              <input className={inputClass} value={customSeason} onChange={(e) => setCustomSeason(e.target.value)} placeholder="2024.1" />
            </Field>
            <div className="flex items-end">
              <button onClick={loadByClubSeason} className={`${btnBase} bg-pitch text-chalk`}>
                Buscar elenco
              </button>
            </div>
          </div>
          {customStatus && <div className="mt-3"><StatusMessage status={customStatus} /></div>}
          <p className="mt-2 text-[11px] text-muted">
            Formato de temporada usado pela API: <span className="font-mono">ano.1</span> (1º semestre) ou{" "}
            <span className="font-mono">ano.2</span> (2º semestre) — ex: <span className="font-mono">2024.2</span>.
          </p>
        </div>
      )}

      {loading ? (
        <EmptyState>Carregando...</EmptyState>
      ) : squads.length === 0 ? (
        <EmptyState>Nenhum elenco encontrado.</EmptyState>
      ) : mode === "json" ? (
        <JsonView data={squads} />
      ) : (
        <div className="flex flex-col gap-5">
          {squads.map((s, i) => (
            <div key={i} className="overflow-hidden rounded-xl border border-border bg-panel">
              <div className="flex items-center gap-3 border-b border-border bg-panel2 p-4">
                <div className="h-12 w-12 overflow-hidden rounded-lg">
                  <EntityPhoto src={s.club?.image} alt={s.club?.fullName || s.club?.shortName} />
                </div>
                <div>
                  <div className="font-display text-base tracking-wide">
                    {s.club?.fullName || s.club?.shortName}
                  </div>
                  <div className="text-[11px] text-muted">{s.club?.country}</div>
                </div>
                <div className="ml-auto">
                  <Badge tone="amber">Temporada {s.season}</Badge>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3 p-4 sm:grid-cols-3 lg:grid-cols-5">
                {s.players?.map((p) => (
                  <div key={p.id} className="overflow-hidden rounded-lg border border-border bg-panel2">
                    <EntityPhoto src={p.image} alt={p.shortName} />
                    <div className="p-2">
                      <div className="truncate text-[11.5px] font-semibold">{p.shortName}</div>
                      <div className="text-[10px] text-muted">
                        {p.position}
                        {p.age ? ` · ${p.age}a` : ""}
                      </div>
                    </div>
                  </div>
                ))}
                {(!s.players || s.players.length === 0) && (
                  <div className="col-span-full text-[11px] text-muted">Sem jogadores nessa temporada.</div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
