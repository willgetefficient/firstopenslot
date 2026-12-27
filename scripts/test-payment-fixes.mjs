#!/usr/bin/env node
/**
 * Payment-fix checks for statement descriptor, charge idempotency,
 * refund route/webhook handling, and confirmation SMS copy.
 *
 * Usage:
 *   node scripts/test-payment-fixes.mjs
 *   node scripts/test-payment-fixes.mjs --base-url http://127.0.0.1:8787
 */

import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { assert, baseUrl } from "./test-lib.mjs";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const results = [];

async function step(name, fn) {
  try {
    await fn();
    results.push({ name, ok: true });
    console.log(`PASS  ${name}`);
  } catch (error) {
    results.push({ name, ok: false, error: error instanceof Error ? error.message : String(error) });
    console.error(`FAIL  ${name}`);
    console.error(`      ${error instanceof Error ? error.message : error}`);
  }
}

async function read(rel) {
  return readFile(path.join(repoRoot, rel), "utf8");
}

await step("statement descriptor suffix fits Stripe's 22-character combined limit", async () => {
  const stripe = await read("lib/stripe.ts");
  const match = stripe.match(/STATEMENT_DESCRIPTOR_SUFFIX = "([^"]+)"/);
  assert(match, "STATEMENT_DESCRIPTOR_SUFFIX is missing.");
  const suffix = match[1];
  const combined = `FIRST OPEN* ${suffix}`;
  assert(suffix === "TX DPS", `Expected suffix TX DPS, got ${suffix}`);
  assert(!stripe.includes("FIRSTOPENSLOT"), "Old truncated suffix FIRSTOPENSLOT is still present.");
  assert(combined.length <= 22, `Combined descriptor ${combined} is ${combined.length} characters.`);
  assert(combined === "FIRST OPEN* TX DPS", `Unexpected combined descriptor: ${combined}`);
  for (const suffix of ["GLOBAL ENT", "FL DHSMV", "NJ MVC"]) {
    assert(stripe.includes(`"${suffix}"`), `Missing statement suffix ${suffix}.`);
    assert(`FIRST OPEN* ${suffix}`.length <= 22, `Combined descriptor for ${suffix} exceeds 22 characters.`);
  }
});

await step("off-session $39 charge sends a deterministic Idempotency-Key", async () => {
  const stripe = await read("lib/stripe.ts");
  assert(stripe.includes("chargeIdempotencyKey"), "chargeIdempotencyKey helper is missing.");
  assert(stripe.includes("fos-charge-${requestId}") || stripe.includes("`fos-charge-${requestId}`") || stripe.includes("fos-charge-"), "Charge idempotency key is not scoped to the booking request.");
  assert(
    /paymentIntents\.create\([\s\S]*idempotencyKey:\s*chargeIdempotencyKey\(input\.requestId\)/.test(stripe),
    "paymentIntents.create is missing the request-scoped idempotency key.",
  );
});

await step("ops refund route, webhook refund events, and D1 migration exist", async () => {
  const refundRoute = await read("app/api/ops/refund/route.ts");
  const webhook = await read("app/api/webhooks/stripe/route.ts");
  const migration = await read("migrations/004_stripe_refund.sql");
  const d1Migration = await read("migrations/d1/004_stripe_refund.sql");
  const stripe = await read("lib/stripe.ts");
  const db = await read("lib/db.ts");

  assert(refundRoute.includes("opsAuthorized"), "Refund route is missing ops Bearer auth.");
  assert(refundRoute.includes("refundConfirmedAppointment"), "Refund route does not call Stripe.");
  assert(stripe.includes("fos-refund-"), "Refund idempotency key is not scoped to the booking request.");
  assert(stripe.includes("refundIdempotencyKey(input.requestId)"), "refunds.create is missing the deterministic idempotency key.");
  assert(webhook.includes('event.type === "charge.refunded"'), "Webhook does not handle charge.refunded.");
  assert(webhook.includes('event.type === "refund.updated"'), "Webhook does not handle refund.updated.");
  assert(webhook.includes('event.type === "charge.refund.updated"'), "Webhook does not handle charge.refund.updated.");
  assert(migration.includes("stripe_refund_id"), "Migration is missing stripe_refund_id.");
  assert(migration.includes("refunded_at"), "Migration is missing refunded_at.");
  assert(migration.includes("if not exists"), "Postgres/PGlite migration is not idempotent.");
  assert(d1Migration.includes("stripe_refund_id"), "D1 migration is missing stripe_refund_id.");
  assert(d1Migration.includes("refunded_at"), "D1 migration is missing refunded_at.");
  assert(!/if not exists/i.test(d1Migration), "D1 migration must use SQLite-compatible ADD COLUMN syntax.");
  assert(db.includes("stripe_refund_id"), "D1 bootstrap is missing stripe_refund_id.");
  assert(db.includes("refunded_at"), "D1 bootstrap is missing refunded_at.");
});

await step("confirmation SMS says the $39 fee was charged after a successful charge", async () => {
  const sms = await read("lib/sms.ts");
  const confirm = await read("app/api/ops/confirm/route.ts");
  assert(sms.includes("The $39 concierge fee has been charged."), "Charged SMS copy is missing.");
  assert(sms.includes("The $39 concierge fee has not been charged yet."), "Uncharged SMS copy is missing.");
  assert(!sms.includes("The $39 concierge fee is due now."), "Old due-now SMS copy is still present.");
  assert(!confirm.includes("The $39 concierge fee is due now."), "Confirm route still uses due-now SMS copy.");
  assert(confirm.includes("appointmentConfirmedMessage("), "Confirm route does not choose SMS copy from charge result.");
  assert(confirm.includes("Boolean(paymentIntentId)"), "Confirm route does not choose SMS copy from charge result.");
});

const base = baseUrl();
let serverUp = false;
try {
  const health = await fetch(base, { method: "GET" });
  serverUp = health.ok || health.status < 500;
} catch {
  serverUp = false;
}

if (serverUp) {
  await step("POST /api/ops/refund rejects missing Bearer auth", async () => {
    const response = await fetch(`${base}/api/ops/refund`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ requestId: "FOS-ABCDEF12" }),
    });
    const data = await response.json().catch(() => ({}));
    assert(
      response.status === 401 || response.status === 503,
      `Expected 401 or 503, got ${response.status} ${JSON.stringify(data)}`,
    );
    assert(typeof data.error === "string", "Refund auth failure should return { error }.");
  });

  await step("POST /api/webhooks/stripe rejects unsigned refund events", async () => {
    const response = await fetch(`${base}/api/webhooks/stripe`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "charge.refunded" }),
    });
    assert(
      response.status === 400 || response.status === 503,
      `Expected 400 or 503 for unsigned Stripe webhook, got ${response.status}`,
    );
  });

  const opsToken = process.env.CONCIERGE_OPS_TOKEN?.trim();
  if (opsToken) {
    const { createRequest, uniquePhone } = await import("./test-lib.mjs");
    let requestId = "";
    await step("demo confirm SMS says the $39 fee has not been charged yet", async () => {
      const created = await createRequest(base, uniquePhone());
      requestId = created.requestId;
      const confirm = await fetch(`${base}/api/ops/confirm`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${opsToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ requestId }),
      });
      const confirmData = await confirm.json();
      assert(confirm.ok, `Confirm failed: ${confirm.status} ${JSON.stringify(confirmData)}`);
      assert(confirmData.charged === false, `Demo confirm should not charge: ${JSON.stringify(confirmData)}`);

      const thread = await fetch(`${base}/api/ops/sms?requestId=${encodeURIComponent(requestId)}`, {
        headers: { Authorization: `Bearer ${opsToken}` },
      });
      const threadData = await thread.json();
      assert(thread.ok, `GET /api/ops/sms failed: ${thread.status} ${JSON.stringify(threadData)}`);
      const bodies = (threadData.messages || []).map((message) => message.body).join("\n");
      assert(
        bodies.includes("The $39 concierge fee has not been charged yet."),
        `Uncharged confirm SMS missing: ${bodies}`,
      );
      assert(
        !bodies.includes("The $39 concierge fee is due now."),
        `Old due-now SMS copy is still present: ${bodies}`,
      );
    });

    await step("refunding an uncharged booking returns 409", async () => {
      const response = await fetch(`${base}/api/ops/refund`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${opsToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ requestId }),
      });
      const data = await response.json().catch(() => ({}));
      assert(response.status === 409, `Expected 409 for uncharged refund, got ${response.status} ${JSON.stringify(data)}`);
    });
  }
} else {
  console.log(`SKIP  live HTTP checks; no server at ${base}`);
}

const failed = results.filter((row) => !row.ok);
console.log(`\n${results.length - failed.length}/${results.length} payment-fix checks passed`);
if (failed.length) process.exit(1);
