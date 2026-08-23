"use client";

import Image from "next/image";
import { useState } from "react";

export function Initials({ name }: { name?: string | null }) {
  const source = name?.trim() || "?";
  const parts = source.split(/\s+/);
  const text = (parts[0]?.[0] || "") + (parts[1]?.[0] || "");
  return (
    <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-pitch to-pitch-deep font-display text-xl text-chalk">
      {text.toUpperCase() || "?"}
    </div>
  );
}

export function EntityPhoto({
  src,
  alt
}: {
  src?: string | null;
  alt: string;
}) {
  const [errored, setErrored] = useState(false);
  return (
    <div className="relative h-36 w-full overflow-hidden bg-panel2">
      {src && !errored ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt={alt}
          className="h-full w-full object-cover"
          onError={() => setErrored(true)}
        />
      ) : (
        <Initials name={alt} />
      )}
    </div>
  );
}

export function Badge({
  children,
  tone = "default"
}: {
  children: React.ReactNode;
  tone?: "default" | "id" | "active" | "expired" | "amber";
}) {
  const toneClass = {
    default: "border-border bg-panel2 text-text",
    id: "border-border bg-panel2 text-muted",
    active: "border-pitch/30 bg-pitch/10 text-pitch-bright",
    expired: "border-danger/30 bg-danger/10 text-danger",
    amber: "border-amber/30 bg-amber/10 text-amber"
  }[tone];
  return (
    <span
      className={`rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${toneClass}`}
    >
      {children}
    </span>
  );
}

export function JsonView({ data }: { data: unknown }) {
  return (
    <pre className="max-h-[560px] overflow-auto rounded-lg border border-border bg-[#080b09] p-4 font-mono text-[11.5px] leading-relaxed text-text">
      {JSON.stringify(data, null, 2)}
    </pre>
  );
}

export function EmptyState({ children }: { children: React.ReactNode }) {
  return (
    <div className="rounded-lg border border-dashed border-border py-12 text-center text-[12px] text-muted">
      {children}
    </div>
  );
}

export function StatusMessage({
  status
}: {
  status: { type: "ok" | "err"; text: string } | null;
}) {
  if (!status) return null;
  return (
    <div
      className={`mb-4 rounded-md border px-3 py-2 text-[12px] font-medium ${
        status.type === "ok"
          ? "border-pitch/30 bg-pitch/10 text-pitch-bright"
          : "border-danger/30 bg-danger/10 text-danger"
      }`}
    >
      {status.text}
    </div>
  );
}

export function SectionCard({
  title,
  subtitle,
  children,
  actions
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  actions?: React.ReactNode;
}) {
  return (
    <div className="mb-6 rounded-xl border border-border bg-panel p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-base tracking-wide text-text">{title}</h2>
          {subtitle && <p className="mt-0.5 text-[11.5px] text-muted">{subtitle}</p>}
        </div>
        {actions}
      </div>
      {children}
    </div>
  );
}

export function Field({
  label,
  children
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="flex flex-col gap-1">
      <span className="text-[10.5px] font-semibold uppercase tracking-wide text-muted">
        {label}
      </span>
      {children}
    </label>
  );
}

export const inputClass =
  "w-full rounded-md border border-border bg-panel2 px-3 py-2 text-[13px] text-text outline-none focus:border-pitch";

export const btnBase =
  "inline-flex items-center gap-1.5 rounded-md px-3.5 py-2 text-[12px] font-semibold transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40";
