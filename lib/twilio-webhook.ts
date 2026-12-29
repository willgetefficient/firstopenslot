const encoder = new TextEncoder();

function timingSafeEqual(left: string, right: string): boolean {
  const a = encoder.encode(left);
  const b = encoder.encode(right);
  if (a.length !== b.length) return false;
  let mismatch = 0;
  for (let i = 0; i < a.length; i += 1) mismatch |= a[i] ^ b[i];
  return mismatch === 0;
}

function localHost(request: Request): boolean {
  const host = new URL(request.url).hostname;
  return host === "localhost" || host === "127.0.0.1";
}

export function twilioSignatureRequired(request: Request): boolean {
  const token = process.env.TWILIO_AUTH_TOKEN?.trim() ?? "";
  if (!token) return false;
  const allowUnsigned = process.env.ALLOW_UNSIGNED_TWILIO_TEST?.trim() === "1";
  if (allowUnsigned && localHost(request)) return false;
  return true;
}

function signatureUrls(request: Request): string[] {
  const urls = new Set<string>([request.url]);
  const forwardedProto = request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim();
  const host = request.headers.get("x-forwarded-host")?.split(",")[0]?.trim() || request.headers.get("host")?.trim();
  if (host) {
    const current = new URL(request.url);
    const proto = forwardedProto || current.protocol.replace(":", "");
    urls.add(`${proto}://${host}${current.pathname}${current.search}`);
  }
  return [...urls];
}

async function hmacSha1Base64(secret: string, payload: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-1" },
    false,
    ["sign"],
  );
  const signature = await crypto.subtle.sign("HMAC", key, encoder.encode(payload));
  return btoa(String.fromCharCode(...new Uint8Array(signature)));
}

export async function signTwilioPayload(url: string, params: Record<string, string>, secret: string): Promise<string> {
  const data = Object.keys(params)
    .sort()
    .reduce((payload, key) => `${payload}${key}${params[key]}`, url);
  return hmacSha1Base64(secret, data);
}

export async function validTwilioSignature(
  request: Request,
  params: Record<string, string>,
  signature: string,
): Promise<boolean> {
  const secret = process.env.TWILIO_AUTH_TOKEN?.trim() ?? "";
  if (!secret || !signature) return false;
  for (const url of signatureUrls(request)) {
    const expected = await signTwilioPayload(url, params, secret);
    if (timingSafeEqual(expected, signature)) return true;
  }
  return false;
}

export function twimlEmpty(): string {
  return `<?xml version="1.0" encoding="UTF-8"?><Response></Response>`;
}

export function isTwilioDefaultKeyword(body: string): boolean {
  const command = body.trim().toUpperCase();
  return ["STOP", "STOPALL", "UNSUBSCRIBE", "CANCEL", "END", "QUIT", "HELP", "INFO"].includes(command);
}

export function twimlMessage(body: string): string {
  const escaped = body
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
  return `<?xml version="1.0" encoding="UTF-8"?><Response><Message>${escaped}</Message></Response>`;
}

export function formParams(body: string): Record<string, string> {
  const params: Record<string, string> = {};
  for (const [key, value] of new URLSearchParams(body)) params[key] = value;
  return params;
}
