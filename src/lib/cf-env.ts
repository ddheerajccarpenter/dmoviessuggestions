import { NextResponse } from "next/server";
import * as cloudflareWorkers from "cloudflare:workers";

function getCfEnv(): Record<string, unknown> | undefined {
  try {
    return (cloudflareWorkers as unknown as { env?: Record<string, unknown> })
      .env;
  } catch {
    return undefined;
  }
}

export function readRuntimeEnv(key: string, fallback = ""): string {
  const fromProcess =
    typeof process !== "undefined" ? process.env?.[key] : undefined;
  if (fromProcess) return fromProcess;
  const fromCf = getCfEnv()?.[key];
  if (typeof fromCf === "string" && fromCf.length > 0) return fromCf;
  return fallback;
}

export { NextResponse };
