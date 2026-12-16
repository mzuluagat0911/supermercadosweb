import "dotenv/config";
import fs from "fs";
import path from "path";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient } from "@/generated/prisma/client";

const BLOB_PATH = "cms/database.sqlite";
const RUNTIME_DB = "/tmp/supermercados.db";
const WRITE_OPS = new Set([
  "create",
  "createMany",
  "update",
  "updateMany",
  "upsert",
  "delete",
  "deleteMany",
]);

type PersistClient = PrismaClient;

let persistSuspended = 0;
let blobUnavailable = false;

const globalForPrisma = globalThis as unknown as {
  prisma?: PersistClient;
  dbEtag?: string;
  opening?: Promise<PersistClient>;
};

function configuredDbFile() {
  const url = process.env.DATABASE_URL ?? "file:./prisma/dev.db";
  const raw = url.replace(/^file:/, "");
  return path.resolve(process.cwd(), raw);
}

function remoteEnabled() {
  return Boolean(process.env.VERCEL && process.env.BLOB_READ_WRITE_TOKEN);
}

function activeDbFile() {
  return remoteEnabled() && !blobUnavailable ? RUNTIME_DB : configuredDbFile();
}

function createClient() {
  const adapter = new PrismaBetterSqlite3({
    url: `file:${activeDbFile()}`,
  });
  const base = new PrismaClient({ adapter });

  return base.$extends({
    query: {
      $allModels: {
        async $allOperations({ operation, args, query }) {
          const result = await query(args);
          if (WRITE_OPS.has(operation) && persistSuspended === 0) {
            await persistDatabase();
          }
          return result;
        },
      },
    },
  }) as unknown as PersistClient;
}

async function persistDatabase() {
  if (!remoteEnabled() || blobUnavailable || !fs.existsSync(activeDbFile())) return;

  const { put } = await import("@vercel/blob");
  const Database = (await import("better-sqlite3")).default;
  const snapshot = "/tmp/supermercados-snapshot.db";
  const source = new Database(activeDbFile(), { readonly: true, fileMustExist: true });

  try {
    await source.backup(snapshot);
  } finally {
    source.close();
  }

  const stored = await put(BLOB_PATH, fs.readFileSync(snapshot), {
    access: "public",
    addRandomSuffix: false,
    allowOverwrite: true,
    contentType: "application/x-sqlite3",
  });

  globalForPrisma.dbEtag = stored.etag;
}

async function syncRemoteDatabase() {
  const { get } = await import("@vercel/blob");
  let result: Awaited<ReturnType<typeof get>> | undefined;

  try {
    result = await get(BLOB_PATH, {
      access: "public",
      ...(globalForPrisma.dbEtag ? { ifNoneMatch: globalForPrisma.dbEtag } : {}),
    });
  } catch (error) {
    console.error("No se pudo leer la base publicada. Se usa la copia del despliegue.", error);
    blobUnavailable = true;
    return;
  }

  if (result?.statusCode === 304 && fs.existsSync(RUNTIME_DB)) {
    return;
  }

  if (globalForPrisma.prisma) {
    await globalForPrisma.prisma.$disconnect();
    globalForPrisma.prisma = undefined;
  }

  if (result?.statusCode === 200 && result.stream) {
    const bytes = Buffer.from(await new Response(result.stream).arrayBuffer());
    fs.writeFileSync(RUNTIME_DB, bytes);
    globalForPrisma.dbEtag = result.blob.etag;
    return;
  }

  if (result) {
    throw new Error("No se pudo sincronizar la base de datos publicada.");
  }

  const bundled = configuredDbFile();
  if (!fs.existsSync(bundled)) {
    throw new Error("No hay base de datos inicial para publicar.");
  }

  fs.copyFileSync(bundled, RUNTIME_DB);
  try {
    await persistDatabase();
  } catch (error) {
    console.error("No se pudo publicar la base. El sitio sigue con la copia del despliegue.", error);
    blobUnavailable = true;
  }
}

async function openPrisma() {
  if (remoteEnabled()) {
    await syncRemoteDatabase();
  }

  if (!globalForPrisma.prisma) {
    globalForPrisma.prisma = createClient();
  }

  return globalForPrisma.prisma;
}

export async function batchWrites<T>(fn: () => Promise<T>) {
  persistSuspended += 1;
  try {
    return await fn();
  } finally {
    persistSuspended -= 1;
    if (persistSuspended === 0) {
      await persistDatabase();
    }
  }
}

export function getPrisma() {
  if (!globalForPrisma.opening) {
    globalForPrisma.opening = openPrisma().finally(() => {
      globalForPrisma.opening = undefined;
    });
  }

  return globalForPrisma.opening;
}
