export function opsConfigured(): boolean {
  return Boolean(process.env.CONCIERGE_OPS_TOKEN?.trim());
}

export function opsAuthorized(request: Request): boolean {
  const expected = process.env.CONCIERGE_OPS_TOKEN?.trim() ?? "";
  const header = request.headers.get("authorization") ?? "";
  const token = header.startsWith("Bearer ") ? header.slice(7).trim() : "";
  if (!expected || !token) return false;
  const encoder = new TextEncoder();
  const a = encoder.encode(token);
  const b = encoder.encode(expected);
  if (a.length !== b.length) return false;
  let mismatch = 0;
  for (let i = 0; i < a.length; i += 1) mismatch |= a[i] ^ b[i];
  return mismatch === 0;
}
