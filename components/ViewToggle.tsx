"use client";

export function ViewToggle({
  mode,
  onChange
}: {
  mode: "cards" | "json";
  onChange: (m: "cards" | "json") => void;
}) {
  return (
    <div className="inline-flex rounded-md border border-border bg-panel2 p-0.5">
      <button
        onClick={() => onChange("cards")}
        className={`rounded px-3 py-1 text-[11px] font-semibold transition-colors ${
          mode === "cards" ? "bg-pitch text-chalk" : "text-muted hover:text-text"
        }`}
      >
        Visual
      </button>
      <button
        onClick={() => onChange("json")}
        className={`rounded px-3 py-1 text-[11px] font-semibold transition-colors ${
          mode === "json" ? "bg-pitch text-chalk" : "text-muted hover:text-text"
        }`}
      >
        JSON
      </button>
    </div>
  );
}
