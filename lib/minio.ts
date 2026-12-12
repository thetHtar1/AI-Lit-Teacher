import "server-only";

import fs from "node:fs";
import path from "node:path";
import { Client } from "minio";
import { contentTypeFor, isSafeMediaKey } from "@/lib/media-key";

const SEED_DIR = path.join(process.cwd(), "seed", "media");
const MAX_BYTES = 20 * 1024 * 1024;
const RETRY_MS = 15_000;

export class MediaNotFoundError extends Error {
  constructor(key: string) {
    super(`No media for "${key}".`);
    this.name = "MediaNotFoundError";
  }
}

export interface MediaObject {
  bytes: Uint8Array;
  contentType: string;
  source: "minio" | "seed";
}

type Mode = "unknown" | "minio" | "fallback";

let mode: Mode = "unknown";
let failureAt = 0;
let warned = false;

/**
 * Read a MinIO setting at runtime.
 *
 * Next.js inlines `process.env.NEXT_PUBLIC_*` at build time. These names are
 * the ones the project plan requires, but the browser never reads them: media
 * is proxied through `/api/media`. Dynamic lookup keeps Docker Compose's
 * runtime values (endpoint host `minio`) intact.
 */
function readEnv(suffix: string, fallback: string): string {
  const prefix = "NEXT_PUBLIC_";
  const value = process.env[`${prefix}${suffix}`];
  if (typeof value === "string" && value.trim() !== "") return value.trim();
  return fallback;
}

function endpointParts(raw: string, portRaw: string, sslRaw: string): {
  endPoint: string;
  port: number;
  useSSL: boolean;
} {
  let host = raw.trim();
  let useSSL = sslRaw === "true";
  if (host.startsWith("https://")) {
    host = host.slice("https://".length);
    useSSL = true;
  } else if (host.startsWith("http://")) {
    host = host.slice("http://".length);
    useSSL = false;
  }
  host = host.replace(/\/.*$/, "");
  let port = Number(portRaw);
  if (host.includes(":")) {
    const [name, inlinePort] = host.split(":");
    host = name;
    if (!Number.isFinite(port) || portRaw === "") port = Number(inlinePort);
  }
  if (!Number.isFinite(port) || port <= 0) port = useSSL ? 443 : 9000;
  return { endPoint: host, port, useSSL };
}

function createClient(): { client: Client; bucket: string } {
  const { endPoint, port, useSSL } = endpointParts(
    readEnv("MINIO_ENDPOINT", "localhost"),
    readEnv("MINIO_PORT", "9000"),
    readEnv("MINIO_USE_SSL", "false"),
  );
  const client = new Client({
    endPoint,
    port,
    useSSL,
    accessKey: readEnv("MINIO_ACCESS_KEY", "minioadmin"),
    secretKey: readEnv("MINIO_SECRET_KEY", "minioadmin"),
  });
  return { client, bucket: readEnv("MINIO_BUCKET", "teacher-toolkit-media") };
}

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`MinIO timed out after ${ms}ms`)), ms);
    promise.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (error: unknown) => {
        clearTimeout(timer);
        reject(error);
      },
    );
  });
}

function walk(dir: string): string[] {
  if (!fs.existsSync(dir)) return [];
  const files: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) files.push(...walk(full));
    else if (entry.isFile() && !entry.name.startsWith(".")) files.push(full);
  }
  return files;
}

function isMissing(error: unknown): boolean {
  if (!error || typeof error !== "object") return false;
  const code = "code" in error ? String(error.code) : "";
  return code === "NotFound" || code === "NoSuchKey" || code === "NoSuchBucket";
}

async function ensureBucket(client: Client, bucket: string) {
  const exists = await client.bucketExists(bucket);
  if (!exists) await client.makeBucket(bucket, "us-east-1");
}

async function seedMissing(client: Client, bucket: string) {
  for (const file of walk(SEED_DIR)) {
    const key = path.relative(SEED_DIR, file).split(path.sep).join("/");
    if (!isSafeMediaKey(key)) continue;
    try {
      await client.statObject(bucket, key);
    } catch (error) {
      if (!isMissing(error)) throw error;
      const bytes = fs.readFileSync(file);
      await client.putObject(bucket, key, bytes, bytes.length, {
        "Content-Type": contentTypeFor(key),
      });
    }
  }
}

async function connectAndSeed() {
  const { client, bucket } = createClient();
  await withTimeout(ensureBucket(client, bucket), 4000);
  await withTimeout(seedMissing(client, bucket), 8000);
}

/** Create the bucket and upload any seed images that are not there yet. */
export async function ensureMediaReady(): Promise<"minio" | "fallback"> {
  if (mode === "minio") return "minio";
  if (mode === "fallback" && Date.now() - failureAt < RETRY_MS) return "fallback";
  try {
    await connectAndSeed();
    mode = "minio";
    return "minio";
  } catch (error) {
    mode = "fallback";
    failureAt = Date.now();
    if (!warned) {
      warned = true;
      const message =
        error instanceof Error && error.message
          ? error.message
          : error instanceof Error
            ? error.name
            : "unknown error";
      console.warn(`[media] MinIO is not available (${message}). Serving images from seed/media.`);
    }
    return "fallback";
  }
}

export async function warmMedia(): Promise<void> {
  await ensureMediaReady();
}

function readSeed(key: string): MediaObject | null {
  if (!isSafeMediaKey(key)) return null;
  const full = path.resolve(SEED_DIR, key);
  const root = path.resolve(SEED_DIR);
  if (!full.startsWith(`${root}${path.sep}`)) return null;
  if (!fs.existsSync(full) || !fs.statSync(full).isFile()) return null;
  const stat = fs.statSync(full);
  if (stat.size > MAX_BYTES) return null;
  return {
    bytes: new Uint8Array(fs.readFileSync(full)),
    contentType: contentTypeFor(key),
    source: "seed",
  };
}

async function readMinio(key: string): Promise<MediaObject> {
  const { client, bucket } = createClient();
  const stat = await client.statObject(bucket, key);
  if (stat.size > MAX_BYTES) {
    throw new Error(`Object ${key} is larger than ${MAX_BYTES} bytes.`);
  }
  const stream = await client.getObject(bucket, key);
  const chunks: Buffer[] = [];
  for await (const chunk of stream) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }
  const buffer = Buffer.concat(chunks);
  const contentType =
    (typeof stat.metaData?.["content-type"] === "string" && stat.metaData["content-type"]) ||
    contentTypeFor(key);
  return { bytes: new Uint8Array(buffer), contentType, source: "minio" };
}

/**
 * Load an image from the bucket. If MinIO is down, or the object was never
 * uploaded, fall back to the matching file in `seed/media`.
 */
export async function readMedia(key: string): Promise<MediaObject> {
  if (!isSafeMediaKey(key)) throw new MediaNotFoundError(key);
  const status = await ensureMediaReady();
  if (status === "minio") {
    try {
      return await readMinio(key);
    } catch (error) {
      const seeded = readSeed(key);
      if (seeded) return seeded;
      if (isMissing(error)) throw new MediaNotFoundError(key);
      throw error;
    }
  }
  const seeded = readSeed(key);
  if (seeded) return seeded;
  throw new MediaNotFoundError(key);
}
