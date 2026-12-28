"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

type Entry = {
  id: string;
  name: string;
  powerIds: string[];
  powerNames: string[];
  preview: boolean;
  createdAt: string;
  mailedAt: string | null;
  mailError: string | null;
};

function when(iso: string | null): string {
  if (!iso) return "—";
  try {
    return new Intl.DateTimeFormat("it-IT", {
      dateStyle: "short",
      timeStyle: "short",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

function csvCell(value: string): string {
  if (/[;"\n]/.test(value)) return `"${value.replaceAll('"', '""')}"`;
  return value;
}

function downloadCsv(entries: Entry[]) {
  const header = [
    "Quando",
    "Nome",
    "Superpoteri",
    "Tipo",
    "Mail",
    "Errore mail",
  ];
  const rows = entries.map((entry) =>
    [
      when(entry.createdAt),
      entry.name,
      entry.powerNames.join(", "),
      entry.preview ? "Anteprima" : "Pubblica",
      entry.mailedAt ? `Inviata ${when(entry.mailedAt)}` : "Non inviata",
      entry.mailError ?? "",
    ]
      .map(csvCell)
      .join(";")
  );
  const blob = new Blob(["\uFEFF" + [header.join(";"), ...rows].join("\n")], {
    type: "text/csv;charset=utf-8",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "future-cookie-partecipazioni.csv";
  link.click();
  URL.revokeObjectURL(url);
}

export function FutureCookieInbox() {
  const router = useRouter();
  const [entries, setEntries] = useState<Entry[]>([]);
  const [persistent, setPersistent] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | "live" | "preview">("all");

  useEffect(() => {
    void fetch("/api/future-cookie/admin")
      .then(async (response) => {
        if (response.status === 401) {
          router.replace("/lean-human/login?next=/lean-human/future-cookie");
          return null;
        }
        return (await response.json()) as {
          entries?: Entry[];
          persistent?: boolean;
          error?: string;
        };
      })
      .then((payload) => {
        if (!payload) return;
        if (payload.error) setError(payload.error);
        setEntries(payload.entries ?? []);
        setPersistent(payload.persistent !== false);
      })
      .catch(() => setError("Errore caricamento."))
      .finally(() => setLoading(false));
  }, [router]);

  const visible = useMemo(() => {
    if (filter === "live") return entries.filter((entry) => !entry.preview);
    if (filter === "preview") return entries.filter((entry) => entry.preview);
    return entries;
  }, [entries, filter]);

  const liveCount = entries.filter((entry) => !entry.preview).length;
  const previewCount = entries.filter((entry) => entry.preview).length;

  return (
    <div className="mx-auto max-w-[1100px] px-5 py-10 md:px-10">
      <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-leanme-fuchsia">
        Lean.Human
      </p>
      <h1 className="mt-1 text-2xl font-semibold text-white">
        The Future Cookie
      </h1>
      <p className="mt-2 text-sm text-white/60">
        Partecipazioni salvate: {entries.length} in totale, {liveCount} pubbliche
        e {previewCount} di anteprima.
      </p>
      <div className="mt-3 flex flex-wrap gap-3 text-[11px] font-semibold uppercase tracking-[0.08em]">
        <Link href="/lean-human" className="text-white/45 hover:text-white">
          Teresa pubblica
        </Link>
        <Link
          href="/lean-human/interesse"
          className="text-white/45 hover:text-white"
        >
          Interesse articoli
        </Link>
        <Link
          href="/lean-human/prompt-builder"
          className="text-white/45 hover:text-white"
        >
          Prompt Builder
        </Link>
      </div>

      {!persistent ? (
        <p className="mt-4 rounded-xl border border-amber-400/30 bg-amber-400/10 px-4 py-3 text-sm text-amber-100">
          Archivio non persistente: in produzione serve Vercel Blob, altrimenti
          le partecipazioni possono sparire tra una richiesta e l’altra.
        </p>
      ) : null}
      {error ? <p className="mt-4 text-sm text-red-300">{error}</p> : null}

      <div className="mt-6 flex flex-wrap items-center gap-2">
        {(
          [
            ["all", "Tutte"],
            ["live", "Pubbliche"],
            ["preview", "Anteprima"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setFilter(id)}
            aria-pressed={filter === id}
            className={`rounded-full px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] ${
              filter === id
                ? "bg-leanme-fuchsia text-white"
                : "border border-white/15 text-white/60 hover:text-white"
            }`}
          >
            {label}
          </button>
        ))}
        <button
          type="button"
          onClick={() => downloadCsv(visible)}
          disabled={visible.length === 0}
          className="ml-auto rounded-full border border-white/15 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-white/70 hover:text-white disabled:opacity-40"
        >
          Scarica CSV
        </button>
      </div>

      <div className="mt-4 space-y-3 md:hidden">
        {loading ? <p className="text-sm text-white/50">Caricamento…</p> : null}
        {!loading && visible.length === 0 ? (
          <p className="rounded-2xl border border-white/10 px-4 py-6 text-sm text-white/50">
            Nessuna partecipazione salvata.
          </p>
        ) : null}
        {visible.map((entry) => (
          <article
            key={entry.id}
            className="rounded-2xl border border-white/10 bg-[#111111] px-4 py-3"
          >
            <p className="text-sm font-medium text-white">{entry.name}</p>
            <p className="mt-1 text-sm text-white/80">
              {entry.powerNames.join(", ")}
            </p>
            <p className="mt-2 text-xs text-white/55">
              {when(entry.createdAt)} · {entry.preview ? "Anteprima" : "Pubblica"}
            </p>
            <p className="mt-1 text-xs text-white/55">
              {entry.mailedAt
                ? `Mail inviata ${when(entry.mailedAt)}`
                : entry.mailError
                  ? `Mail non inviata (${entry.mailError})`
                  : "Mail non inviata"}
            </p>
          </article>
        ))}
      </div>

      <div className="mt-4 hidden overflow-x-auto rounded-2xl border border-white/10 md:block">
        <table className="w-full min-w-[760px] text-left text-sm text-white">
          <thead className="bg-white/[0.04] text-[11px] uppercase tracking-[0.08em] text-white/45">
            <tr>
              <th className="px-4 py-3 font-semibold">Quando</th>
              <th className="px-3 py-3 font-semibold">Nome</th>
              <th className="px-3 py-3 font-semibold">Superpoteri</th>
              <th className="px-3 py-3 font-semibold">Tipo</th>
              <th className="px-3 py-3 font-semibold">Mail</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td className="px-4 py-6 text-white/50" colSpan={5}>
                  Caricamento…
                </td>
              </tr>
            ) : null}
            {!loading && visible.length === 0 ? (
              <tr>
                <td className="px-4 py-6 text-white/50" colSpan={5}>
                  Nessuna partecipazione salvata.
                </td>
              </tr>
            ) : null}
            {visible.map((entry) => (
              <tr key={entry.id} className="border-t border-white/10 align-top">
                <td className="px-4 py-3 text-white/70">{when(entry.createdAt)}</td>
                <td className="px-3 py-3 font-medium">{entry.name}</td>
                <td className="px-3 py-3 text-white/80">
                  {entry.powerNames.join(", ")}
                </td>
                <td className="px-3 py-3 text-white/70">
                  {entry.preview ? "Anteprima" : "Pubblica"}
                </td>
                <td className="px-3 py-3 text-white/70">
                  {entry.mailedAt
                    ? `Inviata ${when(entry.mailedAt)}`
                    : entry.mailError
                      ? `Non inviata (${entry.mailError})`
                      : "Non inviata"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
