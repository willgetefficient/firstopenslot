#!/usr/bin/env node
/**
 * Global Entry / NEXUS $29 alert-fee checks: source wiring, intake, and SMS commands.
 *
 * Usage:
 *   node scripts/test-alerts.mjs
 *   node scripts/test-alerts.mjs --base-url http://127.0.0.1:8787
 */

import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { assert, baseUrl, postTwilio, uniquePhone } from "./test-lib.mjs";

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

async function postRequest(base, body) {
  const response = await fetch(`${base}/api/requests`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await response.json().catch(() => ({}));
  return { response, data };
}

function gePayload(phone, overrides = {}) {
  return {
    vertical: "global-entry",
    appointmentType: "global-entry-interview",
    metroSlug: "newark-ewr",
    officeSlugs: ["newark-ewr", "jfk-new-york"],
    dateStart: "2027-02-01",
    dateEnd: "2027-03-15",
    timeOfDay: "any",
    email: `alerts.${phone}@example.com`,
    phone,
    smsOptIn: true,
    conditionalApproved: true,
    company: "",
    ...overrides,
  };
}

await step("Stripe alert checkout uses payment mode, $29, and Global Entry metadata", async () => {
  const stripe = await read("lib/stripe.ts");
  assert(stripe.includes("createAlertCheckoutSession"), "createAlertCheckoutSession is missing.");
  assert(stripe.includes('mode: "payment"'), "Alert checkout is not in payment mode.");
  assert(stripe.includes("ALERT_FEE_CENTS"), "Alert checkout does not use the $29 fee.");
  assert(stripe.includes('metadataFor("global-entry")'), "Alert checkout is missing Global Entry metadata.");
  assert(stripe.includes('checkoutIntegrationIdentifier("fos_alert")'), "Alert checkout is missing an integration identifier.");
  const alertCheckout = stripe.slice(stripe.indexOf("createAlertCheckoutSession"));
  assert(!alertCheckout.includes("payment_method_types:"), "Alert checkout must omit payment_method_types.");
  assert(stripe.includes('mode: "setup"'), "Texas/FL/NJ setup checkout must remain.");
});

await step("Stripe webhook activates on paid checkout and deactivates on refund", async () => {
  const webhook = await read("app/api/webhooks/stripe/route.ts");
  assert(webhook.includes('event.type === "checkout.session.completed"'), "Webhook does not handle checkout.session.completed.");
  assert(webhook.includes("checkout.session.async_payment_succeeded"), "Webhook does not handle async payment success.");
  assert(webhook.includes("activatePaidAlertCheckout"), "Webhook does not activate Global Entry alerts.");
  assert(webhook.includes('event.type === "charge.refunded"'), "Webhook does not handle charge.refunded.");
  const requests = await read("lib/requests.ts");
  assert(requests.includes("then 'refunded'") || requests.includes('status: deactivate ? "refunded"'), "Refund handling does not deactivate alert requests.");
});

await step("Twilio webhook validates signatures and leaves STOP/HELP to Twilio", async () => {
  const route = await read("app/api/webhooks/twilio/route.ts");
  const helpers = await read("lib/twilio-webhook.ts");
  assert(route.includes("validTwilioSignature"), "Twilio route does not validate X-Twilio-Signature.");
  assert(route.includes("twimlEmpty"), "Twilio route does not return empty TwiML for default keywords.");
  assert(helpers.includes("TWILIO_AUTH_TOKEN"), "Signature helper does not use TWILIO_AUTH_TOKEN.");
  assert(helpers.includes("STOP"), "STOP is not treated as a Twilio default keyword.");
  assert(helpers.includes("HELP"), "HELP is not treated as a Twilio default keyword.");
});

await step("D1 alert migration adds the new request columns", async () => {
  const migration = await read("migrations/005_global_entry_alerts.sql");
  const d1 = await read("migrations/d1/005_global_entry_alerts.sql");
  const db = await read("lib/db.ts");
  for (const column of [
    "vertical",
    "conditional_approved",
    "alerts_paused",
    "alert_expires_at",
    "matching_slot_found",
    "stripe_checkout_session_id",
    "booked_at",
  ]) {
    assert(migration.includes(column), `Postgres migration is missing ${column}.`);
    assert(d1.includes(column), `D1 migration is missing ${column}.`);
    assert(db.includes(column), `D1 bootstrap is missing ${column}.`);
  }
  assert(migration.includes("if not exists"), "Postgres migration is not idempotent.");
  assert(!/if not exists/i.test(d1), "D1 migration must use SQLite-compatible ADD COLUMN syntax.");
});

await step("intake and copy never collect Login.gov credentials", async () => {
  const form = await read("components/GlobalEntryIntakeForm.tsx");
  const validation = await read("lib/validation.ts");
  assert(!/type=["']password["']/.test(form), "Global Entry form includes a password field.");
  assert(!/name=["']password["']/.test(form), "Global Entry form includes a password field.");
  assert(!/login\.gov/i.test(validation), "Validation should not collect Login.gov credentials.");
  assert(form.includes("conditionalApproved"), "Form is missing conditional approval.");
  assert(form.includes("officeSlugs"), "Form is missing enrollment-center multi-select.");
  assert(form.includes("smsOptIn"), "Form is missing SMS consent.");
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
  const phone = uniquePhone();
  let requestId = "";

  await step("approved Global Entry intake returns the $29 alert fee", async () => {
    const { response, data } = await postRequest(base, gePayload(phone));
    assert(response.ok, `Global Entry request failed: ${response.status} ${JSON.stringify(data)}`);
    requestId = data.requestId || data.reference;
    assert(/^FOS-[A-F0-9]{8}$/.test(requestId || ""), "Response is missing a FOS requestId.");
    assert(data.fee === 29, `Expected fee 29, got ${JSON.stringify(data)}`);
    assert(data.payOnConfirmation === false, "Global Entry should not be pay-on-confirmation.");
    if (data.checkoutUrl) {
      assert(String(data.checkoutUrl).includes("checkout.stripe.com") || String(data.checkoutUrl).startsWith("https://"), "Checkout URL is missing.");
    }
  });

  await step("NEXUS intake accepts multiple enrollment centers", async () => {
    const { response, data } = await postRequest(
      base,
      gePayload(uniquePhone(), {
        appointmentType: "nexus-interview",
        officeSlugs: ["dallas-dfw", "houston-iah", "chicago-ord"],
      }),
    );
    assert(response.ok, `NEXUS request failed: ${response.status} ${JSON.stringify(data)}`);
    assert(data.fee === 29, "NEXUS should use the $29 alert fee.");
  });

  await step("PAUSE, RESUME, and BOOKED update a Global Entry request", async () => {
    const pause = await postTwilio(base, { from: phone, body: "PAUSE" });
    assert(/paused/i.test(pause), `PAUSE reply missing paused status: ${pause}`);
    const resume = await postTwilio(base, { from: phone, body: "RESUME" });
    assert(/on again|alerts/i.test(resume), `RESUME reply missing confirmation: ${resume}`);
    const booked = await postTwilio(base, { from: phone, body: "BOOKED" });
    assert(/booked/i.test(booked), `BOOKED reply missing fulfillment: ${booked}`);
    const status = await postTwilio(base, { from: phone, body: "STATUS" });
    assert(status.includes(requestId) || /booked/i.test(status), `STATUS after BOOKED unexpected: ${status}`);
  });

  await step("STOP returns empty TwiML so Twilio defaults can run", async () => {
    const crypto = await import("node:crypto");
    const url = `${base}/api/webhooks/twilio`;
    const raw = {
      From: `+1${phone}`,
      To: "+15555550100",
      Body: "STOP",
      MessageSid: `SM${Date.now()}`,
    };
    const headers = { "Content-Type": "application/x-www-form-urlencoded" };
    const token = process.env.TWILIO_AUTH_TOKEN?.trim();
    if (token) {
      const payload = Object.keys(raw)
        .sort()
        .reduce((value, key) => `${value}${key}${raw[key]}`, url);
      headers["X-Twilio-Signature"] = crypto.createHmac("sha1", token).update(payload).digest("base64");
    }
    const response = await fetch(url, { method: "POST", headers, body: new URLSearchParams(raw) });
    const xml = await response.text();
    assert(response.ok, `STOP webhook failed: ${response.status} ${xml}`);
    assert(xml.includes("<Response>"), `STOP did not return TwiML: ${xml}`);
    assert(!xml.includes("<Message>"), `STOP should not send an app Message: ${xml}`);
  });

  await step("Florida intake still uses the $39 setup flow", async () => {
    const { response, data } = await postRequest(base, {
      vertical: "florida-dhsmv",
      appointmentType: "fl-real-id",
      metroSlug: "miami-dade",
      officeSlugs: ["miami-dade-downtown"],
      dateStart: "2027-02-01",
      dateEnd: "2027-02-12",
      timeOfDay: "any",
      fullName: "Alex Rivera",
      email: `fl.${uniquePhone()}@example.com`,
      phone: uniquePhone(),
      smsOptIn: true,
    });
    assert(response.ok, `Florida request failed: ${response.status} ${JSON.stringify(data)}`);
    assert(data.fee === 39, "Florida should keep the $39 fee.");
    assert(data.payOnConfirmation === true, "Florida should keep pay-on-confirmation.");
    assert(typeof data.payUrl === "string" && data.payUrl.includes("/pay/"), "Florida should still return a setup pay link.");
  });
} else {
  console.log(`SKIP  live HTTP checks; no server at ${base}`);
}

const failed = results.filter((row) => !row.ok);
console.log(`\n${results.length - failed.length}/${results.length} alert checks passed`);
if (failed.length) process.exit(1);
