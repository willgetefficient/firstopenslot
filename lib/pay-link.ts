import { CANONICAL_ORIGIN } from "@/lib/site";

const TOKEN_LENGTH = 24;
const encoder = new TextEncoder();

export const REQUEST_ID_PATTERN = /^FOS-[A-F0-9]{8}$/;

function signingSecret(): string {
  return (
    process.env.CONCIERGE_OPS_TOKEN?.trim() ||
    process.env.STRIPE_WEBHOOK_SECRET?.trim() ||
    process.env.STRIPE_SECRET_KEY?.trim() ||
    ""
  );
}

function base64Url(bytes: ArrayBuffer): string {
  const binary = String.fromCharCode(...new Uint8Array(bytes));
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

async function hmacToken(requestId: string, secret: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const signature = await crypto.subtle.sign("HMAC", key, encoder.encode(requestId));
  return base64Url(signature).slice(0, TOKEN_LENGTH);
}

function timingSafeEqual(left: string, right: string): boolean {
  const a = encoder.encode(left);
  const b = encoder.encode(right);
  if (a.length !== b.length) return false;
  let mismatch = 0;
  for (let i = 0; i < a.length; i += 1) mismatch |= a[i] ^ b[i];
  return mismatch === 0;
}

export async function signPayToken(requestId: string): Promise<string | null> {
  const secret = signingSecret();
  if (!secret || !REQUEST_ID_PATTERN.test(requestId)) return null;
  return hmacToken(requestId, secret);
}

export async function verifyPayToken(requestId: string, token: string): Promise<boolean> {
  const expected = await signPayToken(requestId);
  if (!expected || !token) return false;
  return timingSafeEqual(expected, token);
}

export function payLinkOrigin(request?: Request): string {
  const fromEnv = process.env.NEXT_PUBLIC_SITE_URL?.trim() || process.env.SITE_URL?.trim();
  if (fromEnv) return fromEnv.replace(/\/$/, "");
  if (request) {
    const url = new URL(request.url);
    if (url.hostname === "localhost" || url.hostname === "127.0.0.1") return url.origin;
  }
  return CANONICAL_ORIGIN;
}

export function originFromHeaders(headerStore: { get(name: string): string | null }): string {
  const fromEnv = process.env.NEXT_PUBLIC_SITE_URL?.trim() || process.env.SITE_URL?.trim();
  if (fromEnv) return fromEnv.replace(/\/$/, "");
  const host = headerStore.get("x-forwarded-host")?.split(",")[0]?.trim() || headerStore.get("host")?.trim();
  const proto = headerStore.get("x-forwarded-proto")?.split(",")[0]?.trim() || "https";
  if (host && (host.startsWith("localhost") || host.startsWith("127.0.0.1"))) {
    return `${proto}://${host}`;
  }
  return CANONICAL_ORIGIN;
}

export async function buildPayUrl(requestId: string, request?: Request): Promise<string | null> {
  const token = await signPayToken(requestId);
  if (!token) return null;
  return `${payLinkOrigin(request)}/pay/${requestId}?t=${token}`;
}

export async function canonicalPayUrl(requestId: string): Promise<string | null> {
  const token = await signPayToken(requestId);
  if (!token) return null;
  const origin = (
    process.env.NEXT_PUBLIC_SITE_URL?.trim() ||
    process.env.SITE_URL?.trim() ||
    CANONICAL_ORIGIN
  ).replace(/\/$/, "");
  return `${origin}/pay/${requestId}?t=${token}`;
}
