#!/usr/bin/env node
/**
 * End-to-end SMS conversation test.
 *
 * Usage:
 *   npm run test:sms
 *   npm run test:sms -- --base-url https://firstopenslot.com
 *
 * Environment:
 *   BASE_URL                 Target origin. Defaults to http://127.0.0.1:8787
 *   TWILIO_AUTH_TOKEN        When set, signs X-Twilio-Signature
 *   CONCIERGE_OPS_TOKEN      When set, also checks GET /api/ops/sms thread logging
 */

import { assert, baseUrl, createRequest, postTwilio, uniquePhone } from "./test-lib.mjs";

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

const base = baseUrl();
const phone = uniquePhone();
let requestId = "";

await step("create booking request with signed payment link", async () => {
  const created = await createRequest(base, phone);
  requestId = created.requestId;
});

await step("STATUS reply includes reference and pending card status", async () => {
  const xml = await postTwilio(base, { from: phone, body: "STATUS" });
  assert(xml.includes(requestId), `STATUS reply missing ${requestId}: ${xml}`);
  assert(/pending/i.test(xml), `STATUS reply missing pending status: ${xml}`);
});

await step("PAY reply includes signed firstopenslot.com card link", async () => {
  const xml = await postTwilio(base, { from: phone, body: "pay" });
  assert(
    xml.includes(`https://firstopenslot.com/pay/${requestId}?t=`),
    `PAY reply missing signed link: ${xml}`,
  );
});

await step("OTP reply acknowledges the verification code", async () => {
  const xml = await postTwilio(base, { from: phone, body: "482910" });
  assert(/verification code/i.test(xml), `OTP reply missing acknowledgement: ${xml}`);
});

await step("freeform text gets a concierge receipt", async () => {
  const xml = await postTwilio(base, { from: phone, body: "Can you do Tuesday morning?" });
  assert(/received your text/i.test(xml), `Freeform reply missing receipt: ${xml}`);
  assert(/PAY/.test(xml) && /STATUS/.test(xml), `Freeform reply missing PAY/STATUS hint: ${xml}`);
});

await step("unknown number is directed to the booking page", async () => {
  const xml = await postTwilio(base, { from: "5125550199", body: "Hello" });
  assert(xml.includes("/texas-dps/book"), `Unknown-number reply missing booking URL: ${xml}`);
});

if (process.env.CONCIERGE_OPS_TOKEN?.trim()) {
  await step("ops SMS thread contains the back-and-forth messages", async () => {
    const response = await fetch(`${base}/api/ops/sms?requestId=${encodeURIComponent(requestId)}`, {
      headers: { Authorization: `Bearer ${process.env.CONCIERGE_OPS_TOKEN.trim()}` },
    });
    const data = await response.json();
    assert(response.ok, `GET /api/ops/sms failed: ${response.status} ${JSON.stringify(data)}`);
    const bodies = (data.messages || []).map((message) => message.body).join("\n");
    assert(bodies.includes("STATUS"), "Thread is missing the STATUS inbound text.");
    assert(bodies.includes("482910"), "Thread is missing the OTP inbound text.");
    assert(bodies.includes(requestId), "Thread is missing the request reference.");
  });
} else {
  console.log("SKIP  ops SMS thread check (CONCIERGE_OPS_TOKEN is unset)");
}

const failed = results.filter((result) => !result.ok);
console.log(`\nSMS flow: ${results.length - failed.length}/${results.length} passed`);
if (failed.length > 0) process.exit(1);
