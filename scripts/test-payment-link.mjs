#!/usr/bin/env node
/**
 * End-to-end payment-link-from-text test for the branded Checkout setup flow.
 *
 * Usage:
 *   npm run test:payment-link
 *   npm run test:payment-link -- --base-url https://firstopenslot.com
 *
 * Environment:
 *   BASE_URL              Target origin. Defaults to http://127.0.0.1:8787
 *   TWILIO_AUTH_TOKEN     When set, signs the PAY webhook used to extract the link
 */

import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import path from "node:path";
import {
  assert,
  baseUrl,
  createRequest,
  extractPayUrl,
  localPayPath,
  postTwilio,
  uniquePhone,
} from "./test-lib.mjs";

const results = [];
const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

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

function markSavedLocally(requestId) {
  assert(/^FOS-[A-F0-9]{8}$/.test(requestId), "Refusing to update an invalid request id.");
  const result = spawnSync(
    "npx",
    [
      "wrangler",
      "d1",
      "execute",
      "firstopenslot-db",
      "--local",
      "--config",
      "dist/server/wrangler.json",
      "--command",
      `update booking_requests set card_status='saved', stripe_payment_method_id='pm_test_saved' where id='${requestId}'`,
    ],
    { cwd: repoRoot, encoding: "utf8" },
  );
  assert(result.status === 0, `Could not mark the local card saved: ${result.stderr || result.stdout}`);
}

const base = baseUrl();
const local = /127\.0\.0\.1|localhost/.test(base);
const phone = uniquePhone();
let requestId = "";
let payUrl = "";
let token = "";

await step("extract signed payment link from PAY SMS reply", async () => {
  const created = await createRequest(base, phone);
  requestId = created.requestId;
  const xml = await postTwilio(base, { from: phone, body: "PAY" });
  payUrl = extractPayUrl(xml);
  token = new URL(payUrl).searchParams.get("t") || "";
  assert(token.length >= 16, "Signed payment token is missing.");
  assert(!payUrl.includes("checkout.stripe.com"), "SMS must keep the branded firstopenslot.com pay URL.");
});

await step("tampered token is rejected by the pay API and page", async () => {
  const api = await fetch(`${base}/api/pay/${requestId}?t=badtoken`);
  assert(api.status === 404, `Expected API 404 for bad token, got ${api.status}`);
  const page = await fetch(`${base}/pay/${requestId}?t=badtoken`);
  const html = await page.text();
  assert(page.status === 200, `Expected pay page 200 for bad token, got ${page.status}`);
  assert(/invalid/i.test(html), "Pay page did not render the invalid-link state.");
});

await step("valid SMS payment link returns request metadata", async () => {
  const page = await fetch(localPayPath(payUrl, base), { redirect: "manual" });
  const api = await fetch(`${base}/api/pay/${requestId}?t=${encodeURIComponent(token)}`);
  const data = await api.json();
  assert(api.status === 200, `Expected pay API 200, got ${api.status} ${JSON.stringify(data)}`);
  assert(data.requestId === requestId, "Pay API requestId mismatch.");
  assert(data.firstName === "Alex", `Unexpected firstName: ${data.firstName}`);
  assert(data.serviceLabel === "Road test", `Unexpected serviceLabel: ${data.serviceLabel}`);
  assert(data.cardStatus === "pending", `Unexpected cardStatus: ${data.cardStatus}`);
  assert(!("clientSecret" in data), "Pay API should not return an embedded Payment Element client secret.");

  if (data.checkout) {
    assert(
      page.status === 302 || page.status === 303 || page.status === 307,
      `Expected Checkout redirect, got ${page.status}`,
    );
    const location = page.headers.get("location") || "";
    assert(location.includes("checkout.stripe.com"), `Checkout redirect missing Stripe URL: ${location}`);
  } else {
    const html = await page.text();
    assert(page.status === 200, `Expected demo pay page 200, got ${page.status}`);
    assert(/demo mode/i.test(html), "Demo pay page did not render the demo state.");
    assert(!/PaymentElement|Save your card/.test(html), "Pay page still rendered the embedded card form.");
  }
});

await step("canceled Checkout return does not loop and offers a fresh setup", async () => {
  const page = await fetch(`${base}/pay/${requestId}?t=${encodeURIComponent(token)}&status=canceled`, {
    redirect: "manual",
  });
  const html = await page.text();
  assert(page.status === 200, `Expected canceled pay page 200, got ${page.status}`);
  assert(/nothing was charged/i.test(html), "Canceled page did not say nothing was charged.");
  assert(
    html.includes("Continue with Apple Pay, Link, or Card"),
    "Canceled page is missing the continue button.",
  );
});

await step("checkout endpoint rejects a bad token and handles demo setup", async () => {
  const bad = await fetch(`${base}/api/pay/${requestId}/checkout?t=badtoken`, {
    headers: { Accept: "application/json" },
  });
  assert(bad.status === 404, `Expected checkout 404 for bad token, got ${bad.status}`);

  const checkout = await fetch(`${base}/api/pay/${requestId}/checkout?t=${encodeURIComponent(token)}`, {
    headers: { Accept: "application/json" },
    redirect: "manual",
  });
  const body = await checkout.json().catch(() => ({}));
  if (checkout.status === 200) {
    assert(typeof body.url === "string" && body.url.includes("checkout.stripe.com"), `Checkout URL missing: ${JSON.stringify(body)}`);
  } else {
    assert(
      checkout.status === 503 && body.demo === true,
      `Expected demo checkout 503, got ${checkout.status} ${JSON.stringify(body)}`,
    );
  }
});

await step("already-saved confirmation state", async () => {
  if (!local) {
    console.log("      remote already-saved fixture skipped; checking current card status only");
  } else {
    markSavedLocally(requestId);
  }

  const api = await fetch(`${base}/api/pay/${requestId}?t=${encodeURIComponent(token)}`);
  const data = await api.json();
  if (!local && data.cardStatus !== "saved") {
    throw new Error("Remote already-saved check needs a request whose card is already saved.");
  }
  assert(api.status === 200, `Expected saved pay API 200, got ${api.status}`);
  assert(data.saved === true && data.cardStatus === "saved", `Expected saved card state, got ${JSON.stringify(data)}`);

  const page = await fetch(localPayPath(payUrl, base), { redirect: "manual" });
  const html = await page.text();
  assert(page.status === 200, `Expected saved pay page 200, got ${page.status}`);
  assert(html.includes("Card already saved"), "Pay page did not render the already-saved confirmation.");
  assert(html.includes(requestId), "Saved pay page is missing the FOS reference.");
});

const failed = results.filter((result) => !result.ok);
console.log(`\nPayment link flow: ${results.length - failed.length}/${results.length} passed`);
if (failed.length > 0) process.exit(1);
