import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";

import { get, list, put } from "@vercel/blob";

export interface FutureCookieEntry {
  id: string;
  name: string;
  powerIds: string[];
  powerNames: string[];
  preview: boolean;
  createdAt: string;
  mailedAt: string | null;
  mailError: string | null;
}

const DATA_DIR =
  process.env.FUTURE_COOKIE_DATA_DIR ??
  (process.env.VERCEL === "1" ? "/tmp/.future-cookie-data" : ".future-cookie-data");

const BLOB_PREFIX = "future-cookie/entries/";

let warnedEphemeral = false;

export function isFutureCookieStorePersistent(): boolean {
  if (blobStoreEnabled()) return true;
  return process.env.VERCEL !== "1";
}

function blobStoreEnabled(): boolean {
  return Boolean(
    process.env.BLOB_READ_WRITE_TOKEN?.trim() ||
      process.env.BLOB_STORE_ID?.trim()
  );
}

function warnIfEphemeralProduction() {
  if (warnedEphemeral) return;
  if (process.env.VERCEL === "1" && !blobStoreEnabled()) {
    warnedEphemeral = true;
    console.warn(
      "[future-cookie] Nessun Vercel Blob configurato: le partecipazioni restano in /tmp e non sono visibili in Lean.Human tra una funzione e l'altra."
    );
  }
}

function rootDir(): string {
  return path.isAbsolute(DATA_DIR)
    ? DATA_DIR
    : path.join(process.cwd(), DATA_DIR);
}

function safeId(id: string): string {
  return id.replace(/[^a-zA-Z0-9_-]/g, "_");
}

function filePath(id: string): string {
  return path.join(rootDir(), `${safeId(id)}.json`);
}

function blobPath(id: string): string {
  return `${BLOB_PREFIX}${safeId(id)}.json`;
}

function parseEntry(raw: unknown): FutureCookieEntry | null {
  if (!raw || typeof raw !== "object") return null;
  const item = raw as Partial<FutureCookieEntry>;
  if (
    typeof item.id !== "string" ||
    typeof item.name !== "string" ||
    !Array.isArray(item.powerIds) ||
    !Array.isArray(item.powerNames) ||
    typeof item.preview !== "boolean" ||
    typeof item.createdAt !== "string"
  ) {
    return null;
  }
  return {
    id: item.id,
    name: item.name,
    powerIds: item.powerIds.filter((id): id is string => typeof id === "string"),
    powerNames: item.powerNames.filter(
      (name): name is string => typeof name === "string"
    ),
    preview: item.preview,
    createdAt: item.createdAt,
    mailedAt: typeof item.mailedAt === "string" ? item.mailedAt : null,
    mailError: typeof item.mailError === "string" ? item.mailError : null,
  };
}

function sortEntries(entries: FutureCookieEntry[]): FutureCookieEntry[] {
  return entries.sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

async function readJsonBlob(pathname: string): Promise<FutureCookieEntry | null> {
  try {
    const result = await get(pathname, {
      access: "private",
      useCache: false,
    });
    if (!result?.stream) return null;
    return parseEntry(await new Response(result.stream).json());
  } catch {
    return null;
  }
}

async function listEntriesFromBlob(): Promise<FutureCookieEntry[]> {
  const entries: FutureCookieEntry[] = [];
  let cursor: string | undefined;
  do {
    const page = await list({ prefix: BLOB_PREFIX, cursor, limit: 1000 });
    const batch = await Promise.all(
      page.blobs
        .filter((blob) => blob.pathname.endsWith(".json"))
        .map((blob) => readJsonBlob(blob.pathname))
    );
    for (const entry of batch) {
      if (entry) entries.push(entry);
    }
    cursor = page.hasMore ? page.cursor : undefined;
  } while (cursor);
  return sortEntries(entries);
}

async function saveEntryToBlob(entry: FutureCookieEntry): Promise<void> {
  await put(blobPath(entry.id), JSON.stringify(entry), {
    access: "private",
    addRandomSuffix: false,
    allowOverwrite: true,
    contentType: "application/json",
    cacheControlMaxAge: 60,
  });
}

async function listEntriesFromFs(): Promise<FutureCookieEntry[]> {
  await mkdir(rootDir(), { recursive: true });
  const files = await readdir(rootDir()).catch(() => [] as string[]);
  const entries = await Promise.all(
    files
      .filter((file) => file.endsWith(".json"))
      .map(async (file) => {
        try {
          const raw = await readFile(path.join(rootDir(), file), "utf8");
          return parseEntry(JSON.parse(raw));
        } catch {
          return null;
        }
      })
  );
  return sortEntries(
    entries.filter((entry): entry is FutureCookieEntry => Boolean(entry))
  );
}

async function saveEntryToFs(entry: FutureCookieEntry): Promise<void> {
  await mkdir(rootDir(), { recursive: true });
  await writeFile(filePath(entry.id), JSON.stringify(entry, null, 2), "utf8");
}

export async function saveFutureCookieEntry(
  entry: FutureCookieEntry
): Promise<void> {
  warnIfEphemeralProduction();
  if (blobStoreEnabled()) {
    await saveEntryToBlob(entry);
    return;
  }
  await saveEntryToFs(entry);
}

export async function listFutureCookieEntries(): Promise<FutureCookieEntry[]> {
  warnIfEphemeralProduction();
  if (blobStoreEnabled()) {
    return listEntriesFromBlob();
  }
  return listEntriesFromFs();
}

export function createFutureCookieEntry(input: {
  name: string;
  powerIds: string[];
  powerNames: string[];
  preview: boolean;
}): FutureCookieEntry {
  return {
    id: `fc_${randomUUID()}`,
    name: input.name,
    powerIds: input.powerIds,
    powerNames: input.powerNames,
    preview: input.preview,
    createdAt: new Date().toISOString(),
    mailedAt: null,
    mailError: null,
  };
}
