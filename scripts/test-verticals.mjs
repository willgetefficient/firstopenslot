#!/usr/bin/env node
/**
 * Route and intake checks for the four live booking verticals.
 *
 * Usage:
 *   node scripts/test-verticals.mjs
 *   node scripts/test-verticals.mjs --base-url http://127.0.0.1:8787
 */

import { assert, baseUrl, uniquePhone } from "./test-lib.mjs";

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

async function getHtml(base, path) {
  const response = await fetch(`${base}${path}`);
  const html = await response.text();
  assert(response.ok, `GET ${path} failed: ${response.status}`);
  return html;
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

function basePayload(phone, overrides = {}) {
  return {
    appointmentType: "road-test",
    metroSlug: "austin",
    officeSlugs: ["austin-north-lamar"],
    dateStart: "2027-02-01",
    dateEnd: "2027-02-12",
    timeOfDay: "any",
    fullName: "Alex Rivera",
    email: `alex.${phone}@example.com`,
    phone,
    smsOptIn: true,
    notes: "",
    company: "",
    ...overrides,
  };
}

const base = baseUrl();

await step("homepage links all four live verticals", async () => {
  const html = await getHtml(base, "/");
  for (const path of ["/texas-dps", "/global-entry", "/florida-dhsmv", "/new-jersey-mvc"]) {
    assert(html.includes(path), `Homepage is missing ${path}`);
  }
});

await step("vertical hub and booking pages render", async () => {
  const pages = [
    ["/global-entry", "Customs and Border Protection"],
    ["/global-entry/book", "Start interview alerts"],
    ["/florida-dhsmv", "FLHSMV"],
    ["/florida-dhsmv/book", "Florida road test"],
    ["/new-jersey-mvc", "New Jersey Motor Vehicle Commission"],
    ["/new-jersey-mvc/book", "New Jersey REAL ID"],
  ];
  for (const [path, needle] of pages) {
    const html = await getHtml(base, path);
    assert(html.includes(needle), `${path} is missing expected copy: ${needle}`);
  }
});

await step("SEO location pages render with a preselected booking CTA", async () => {
  const pages = [
    ["/global-entry/newark-ewr", "/global-entry/book?metro=newark-ewr"],
    ["/global-entry/jfk-new-york", "/global-entry/book?metro=jfk-new-york"],
    ["/florida-dhsmv/miami-dade", "/florida-dhsmv/book?metro=miami-dade"],
    ["/florida-dhsmv/tampa-hillsborough", "/florida-dhsmv/book?metro=tampa-hillsborough"],
    ["/new-jersey-mvc/lodi", "/new-jersey-mvc/book?metro=lodi"],
    ["/new-jersey-mvc/bakers-basin", "/new-jersey-mvc/book?metro=bakers-basin"],
  ];
  for (const [path, cta] of pages) {
    const html = await getHtml(base, path);
    assert(html.includes(cta), `${path} is missing booking CTA ${cta}`);
  }
});

await step("sitemap includes the new vertical URLs", async () => {
  const xml = await getHtml(base, "/sitemap.xml");
  const required = [
    "/global-entry",
    "/global-entry/book",
    "/global-entry/newark-ewr",
    "/global-entry/washington-iad",
    "/florida-dhsmv",
    "/florida-dhsmv/book",
    "/florida-dhsmv/miami-dade",
    "/new-jersey-mvc",
    "/new-jersey-mvc/book",
    "/new-jersey-mvc/lodi",
    "/new-jersey-mvc/bakers-basin",
  ];
  for (const path of required) {
    assert(xml.includes(path), `Sitemap is missing ${path}`);
  }
});

await step("llms.txt lists all four verticals", async () => {
  const text = await getHtml(base, "/llms.txt");
  for (const needle of ["Texas DPS", "Global Entry", "Florida DHSMV", "New Jersey MVC"]) {
    assert(text.includes(needle), `/llms.txt is missing ${needle}`);
  }
});

await step("Texas DPS intake still works without a vertical field", async () => {
  const { response, data } = await postRequest(base, basePayload(uniquePhone()));
  assert(response.ok, `Texas request failed: ${response.status} ${JSON.stringify(data)}`);
  assert(/^FOS-[A-F0-9]{8}$/.test(data.requestId || data.reference || ""), "Texas request is missing a FOS id.");
});

await step("new vertical intakes accept valid payloads", async () => {
  const payloads = [
    {
      vertical: "global-entry",
      appointmentType: "global-entry-interview",
      metroSlug: "newark-ewr",
      officeSlugs: ["newark-ewr"],
      conditionalApproved: true,
    },
    {
      vertical: "florida-dhsmv",
      appointmentType: "fl-real-id",
      metroSlug: "miami-dade",
      officeSlugs: ["miami-dade-downtown"],
    },
    {
      vertical: "new-jersey-mvc",
      appointmentType: "nj-road-test",
      metroSlug: "lodi",
      officeSlugs: ["lodi"],
    },
  ];
  for (const payload of payloads) {
    const { response, data } = await postRequest(base, basePayload(uniquePhone(), payload));
    assert(response.ok, `${payload.vertical} request failed: ${response.status} ${JSON.stringify(data)}`);
    assert(/^FOS-[A-F0-9]{8}$/.test(data.requestId || data.reference || ""), `${payload.vertical} request is missing a FOS id.`);
    if (payload.vertical === "global-entry") {
      assert(data.fee === 29, `Global Entry fee should be 29, got ${JSON.stringify(data)}`);
      assert(data.payOnConfirmation === false, "Global Entry should not use pay-on-confirmation.");
    } else {
      assert(data.fee === 39, `${payload.vertical} fee should stay 39.`);
    }
  }
});

await step("Global Entry pages describe self-booking alerts and the $29 fee", async () => {
  const pages = ["/global-entry", "/global-entry/book", "/global-entry/newark-ewr", "/global-entry/chicago-ord"];
  for (const path of pages) {
    const html = await getHtml(base, path);
    assert(html.includes("$29") || html.includes("29.00"), `${path} is missing the $29 alert fee.`);
    assert(/book (it|the interview) yourself/i.test(html), `${path} is missing self-booking copy.`);
    assert(!/book the official interview in your name/i.test(html), `${path} still says we book the interview.`);
    assert(!/\$39 only after/i.test(html), `${path} still uses $39 pay-after-confirmation copy.`);
    assert(!/in your name after you confirm/i.test(html), `${path} still says we book after confirmation.`);
  }
});

await step("Global Entry intake without conditional approval does not take payment", async () => {
  const { response, data } = await postRequest(
    base,
    basePayload(uniquePhone(), {
      vertical: "global-entry",
      appointmentType: "nexus-interview",
      metroSlug: "newark-ewr",
      officeSlugs: ["newark-ewr", "jfk-new-york"],
      conditionalApproved: false,
    }),
  );
  assert(response.ok, `Unapproved Global Entry request failed: ${response.status} ${JSON.stringify(data)}`);
  assert(data.needsConditionalApproval === true, "Expected needsConditionalApproval.");
  assert(!data.checkoutUrl, "Unapproved requests must not start Checkout.");
  assert(!data.requestId, "Unapproved requests must not create a paid request.");
});

await step("intake rejects mismatched vertical appointment types and offices", async () => {
  const mismatches = [
    basePayload(uniquePhone(), {
      vertical: "texas-dps",
      appointmentType: "global-entry-interview",
    }),
    basePayload(uniquePhone(), {
      vertical: "global-entry",
      appointmentType: "global-entry-interview",
      metroSlug: "austin",
      officeSlugs: ["austin-north-lamar"],
    }),
    basePayload(uniquePhone(), {
      vertical: "florida-dhsmv",
      appointmentType: "fl-road-test",
      metroSlug: "miami-dade",
      officeSlugs: ["lodi"],
    }),
    basePayload(uniquePhone(), {
      vertical: "new-jersey-mvc",
      appointmentType: "nj-real-id",
      metroSlug: "newark",
      officeSlugs: ["wayne"],
    }),
  ];
  for (const payload of mismatches) {
    const { response, data } = await postRequest(base, payload);
    assert(response.status === 400, `Expected 400 for mismatched payload, got ${response.status} ${JSON.stringify(data)}`);
  }
});

const failed = results.filter((row) => !row.ok);
console.log(`\n${results.length - failed.length}/${results.length} vertical checks passed`);
if (failed.length) process.exit(1);
